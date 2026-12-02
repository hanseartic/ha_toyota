const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Element {
  constructor(tag = "") {
    this.tagName = tag;
    this.children = [];
    this.listeners = {};
    this.textContent = "";
    this.value = "";
    this.checked = false;
    this.disabled = false;
    this.attributes = {};
  }
  append(...children) {
    for (const child of children) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
    }
  }
  replaceChildren(...children) {
    for (const child of [...this.children]) this.removeChild(child);
    this.append(...children);
  }
  removeChild(child) {
    let active = document.activeElement;
    while (active) {
      if (active === child) {
        document.activeElement = null;
        break;
      }
      active = active.parentNode;
    }
    this.children.splice(this.children.indexOf(child), 1);
    child.parentNode = null;
  }
  focus() {
    document.activeElement = this;
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
  }
  closest() {
    return null;
  }
  getRootNode() {
    return {};
  }
  addEventListener(name, callback) {
    this.listeners[name] = callback;
  }
  dispatch(name, detail) {
    return this.listeners[name]?.({
      preventDefault() {},
      stopPropagation() {},
      detail,
    });
  }
  dispatchEvent(event) {
    this.events = this.events || [];
    this.events.push(event);
    this.listeners[event.type]?.(event);
    return true;
  }
  attachShadow() {
    this.shadowRoot = new Element("shadow");
    return this.shadowRoot;
  }
  set innerHTML(_) {
    throw new Error("Unsafe HTML");
  }
}
const registry = new Map();
global.HTMLElement = Element;
global.document = {
  createElement: (tag) =>
    registry.has(tag) ? new (registry.get(tag))() : new Element(tag),
  createTextNode: (text) => ({ textContent: text }),
  querySelector: () => null,
};
global.customElements = {
  get: (name) => registry.get(name),
  define: (name, value) => registry.set(name, value),
};
global.window = { confirm: () => true };
global.CustomEvent = class {
  constructor(type, options) {
    this.type = type;
    Object.assign(this, options);
  }
};
require("../../custom_components/toyota/frontend/toyota-charging-schedules-card.js");
const Card = registry.get("toyota-charging-schedules-card");
const entity = "sensor.car_charging_schedules";
const schedule = () => ({
  id: 7,
  enabled: true,
  type: "startEnd",
  start_time: "22:15",
  end_time: "06:00",
  days: ["mon", "wed"],
});
function setup(schedules = [schedule()], callService = async () => {}) {
  const card = new Card();
  card.setConfig({ entity, device_id: "device-1" });
  card.hass = {
    states: {
      [entity]: { state: String(schedules.length), attributes: { schedules } },
    },
    locale: { language: "en" },
    callWS: async () => ({ device_id: "device-1" }),
    callService,
  };
  return card;
}
function flatten(element) {
  return [element.textContent || "", ...element.children.flatMap(flatten)].join(
    " ",
  );
}
function flattenText(element) {
  return [
    element.textContent || "",
    ...(element.children || []).map((child) =>
      child.children ? flattenText(child) : child.textContent || "",
    ),
  ].join(" ");
}
function edit(card) {
  card._openForm(card._schedules()[0]);
  return card._form;
}

test("configuration, registration, empty and unavailable states", () => {
  assert.throws(
    () => new Card().setConfig({ entity, device_id: "" }),
    /device_id/,
  );
  assert.throws(
    () => new Card().setConfig({ entity: "light.foo", device_id: "x" }),
    /entity/,
  );
  assert.equal(window.customCards[0].type, "toyota-charging-schedules-card");
  const card = setup([]);
  assert.equal(card.getCardSize(), 4);
  assert.match(flatten(card._card), /No charging schedules reported/);
  card.hass = {
    states: {
      [entity]: { state: "unavailable", attributes: { schedules: [] } },
    },
    locale: { language: "de" },
  };
  assert.match(flatten(card._card), /nicht verfügbar oder unbekannt/);
  assert.equal(card._create.disabled, true);
  card.hass = { states: { [entity]: { state: "0", attributes: {} } } };
  assert.match(flatten(card._card), /attribute is unavailable/);
  assert.equal(card._create.disabled, true);
});

test("the create action is separated from schedules without persistent explanatory text", async () => {
  const card = setup([schedule()]);
  await Promise.resolve();
  assert.equal(card._createRow.className, "create-action with-divider");
  assert.equal(card._createRow.children[0], card._create);
  assert.equal(card._verificationNode.textContent, "");
  assert.doesNotMatch(
    flatten(card._card),
    /Sensor device verified|Toyota acknowledgement/,
  );
  card._openForm(card._schedules()[0]);
  assert.equal(card._createRow.className, "create-action with-divider");
  card._form.cancel.dispatch("click");
  card.hass = {
    ...card._hass,
    states: { [entity]: { state: "0", attributes: { schedules: [] } } },
  };
  assert.equal(card._createRow.className, "create-action");
});

test("create validates and sends complete start-only data without an end time", async () => {
  const calls = [];
  const card = setup([], async (...args) => calls.push(args));
  card._openForm();
  const f = card._form;
  await card._submit();
  assert.match(f.error.textContent, /weekday/);
  assert.equal(calls.length, 0);
  f.days[0].checked = true;
  f.start.value = "25:70";
  await card._submit();
  assert.equal(calls.length, 0);
  f.start.value = "22:30";
  f.end.value = "06:00";
  await card._submit();
  assert.deepEqual(calls, [
    [
      "toyota",
      "create_charging_schedule",
      {
        device_id: "device-1",
        enabled: true,
        charge_type: "startOnly",
        days: ["mon"],
        start_time: "22:30",
      },
    ],
  ]);
  assert.equal(card._form, null);
  assert.equal(card._schedules().length, 0);
  assert.match(card._message, /does not guarantee/);
});

test("success hint clears only on a fresh schedule poll", async () => {
  const card = setup([schedule()]);
  const update = (timestamp, state = "1") => {
    card.hass = {
      ...card._hass,
      states: {
        ...card._hass.states,
        [entity]: {
          state,
          attributes: {
            schedules: [schedule()],
            last_successful_fetch: timestamp,
          },
        },
      },
    };
  };
  update("2026-12-02T22:00:00Z");
  await card._delete(7);
  assert.match(card._messageNode.textContent, /does not guarantee/);
  update("2026-12-02T22:00:00Z");
  assert.match(card._messageNode.textContent, /does not guarantee/);
  update(undefined, "unavailable");
  assert.match(card._messageNode.textContent, /does not guarantee/);
  update("2026-12-02T22:00:00Z");
  assert.match(card._messageNode.textContent, /does not guarantee/);
  update("2026-12-02T22:01:00Z");
  assert.equal(card._messageNode.textContent, "");
});

test("a poll that completes before the service response does not revive the hint", async () => {
  let resolve;
  let started;
  const serviceStarted = new Promise((r) => {
    started = r;
  });
  const card = setup([schedule()], () => {
    started();
    return new Promise((r) => {
      resolve = r;
    });
  });
  const withPoll = (timestamp) => ({
    ...card._hass,
    states: {
      [entity]: {
        state: "1",
        attributes: {
          schedules: [schedule()],
          last_successful_fetch: timestamp,
        },
      },
    },
  });
  card.hass = withPoll("first");
  const pending = card._delete(7);
  await serviceStarted;
  card.hass = withPoll("second");
  resolve();
  await pending;
  assert.equal(card._messageNode.textContent, "");
});

test("failed action messages survive fresh schedule polls", async () => {
  const card = setup([schedule()], async () => {
    throw new Error("failed");
  });
  await card._delete(7);
  const error = card._messageNode.textContent;
  assert.match(error, /failed/);
  card.hass = {
    ...card._hass,
    states: {
      [entity]: {
        state: "1",
        attributes: { schedules: [schedule()], last_successful_fetch: "fresh" },
      },
    },
  };
  assert.equal(card._messageNode.textContent, error);
});

test("edit prefill, toggle and complete update with conditional end time", async () => {
  const calls = [];
  const card = setup([schedule()], async (...args) => calls.push(args));
  const f = edit(card);
  assert.equal(f.type.value, "startEnd");
  assert.equal(f.enabled.checked, true);
  assert.equal(f.start.value, "22:15");
  assert.equal(f.end.value, "06:00");
  assert.deepEqual(
    f.days.map((d) => d.checked),
    [true, false, true, false, false, false, false],
  );
  f.enabled.checked = false;
  f.end.value = "";
  await card._submit();
  assert.equal(calls.length, 0);
  f.end.value = "07:30";
  await card._submit();
  assert.deepEqual(calls[0], [
    "toyota",
    "update_charging_schedule",
    {
      device_id: "device-1",
      schedule_id: 7,
      enabled: false,
      charge_type: "startEnd",
      days: ["mon", "wed"],
      start_time: "22:15",
      end_time: "07:30",
    },
  ]);
  const f2 = edit(card);
  f2.type.value = "startOnly";
  f2.type.dispatch("change");
  const endLabel = f2.form.children.find((child) =>
    child.children.includes(f2.end),
  );
  assert.equal(endLabel.hidden, true);
  f2.type.value = "startEnd";
  f2.type.dispatch("change");
  assert.equal(endLabel.hidden, false);
  f2.type.value = "startOnly";
  f2.type.dispatch("change");
  await card._submit();
  assert.equal(calls[1][2].charge_type, "startOnly");
  assert.equal("end_time" in calls[1][2], false);
});

test("native controls identify their schedule and preserve the form across hass updates", () => {
  const card = setup([schedule()]);
  const buttons = card._list.children[0].children.at(-1).children;
  assert.equal(buttons[0].attributes["aria-label"], "Edit — Schedule 7");
  assert.equal(buttons[1].attributes["aria-label"], "Delete — Schedule 7");
  buttons[0].dispatch("click");
  const form = card._form;
  form.start.value = "12:00";
  card.hass = {
    ...card._hass,
    states: { ...card._hass.states, "sensor.other": { state: "1" } },
  };
  assert.equal(card._form, form);
  assert.equal(form.start.value, "12:00");
  form.cancel.dispatch("click");
  assert.equal(card._form, null);
});

test("editing replaces the selected schedule in place and preserves its form", () => {
  const first = schedule();
  const second = { ...schedule(), id: 8, start_time: "09:00" };
  const card = setup([first, second]);
  card._openForm(first);
  const form = card._form;
  assert.equal(card._list.children[1], form.inline);
  assert.equal(form.before.children.length, 0);
  assert.equal(form.after.children.length, 1);
  assert.match(flattenText(form.inline), /Edit schedule — Schedule 7/);
  assert.match(flatten(form.after), /Schedule 8/);
  form.start.value = "12:00";
  form.start.focus();
  card.hass = {
    ...card._hass,
    states: {
      [entity]: {
        state: "2",
        attributes: { schedules: [first, { ...second, start_time: "10:00" }] },
      },
    },
  };
  assert.equal(card._list.children[1], form.inline);
  assert.equal(form.inline.children[0], form.form);
  assert.equal(form.start.value, "12:00");
  assert.equal(document.activeElement, form.start);
  assert.match(flatten(form.after), /10:00/);
  form.cancel.dispatch("click");
  assert.equal(card._list.children.length, 2);
  assert.match(flatten(card._list.children[0]), /Schedule 7/);

  card._openForm(second);
  assert.equal(card._form.before.children.length, 1);
  assert.match(flatten(card._form.before), /Schedule 7/);
  assert.equal(card._form.after.children.length, 0);
  assert.match(flattenText(card._form.inline), /Edit schedule — Schedule 8/);
});

test("an edited schedule disappearing retains the form and prevents stale saves", async () => {
  const calls = [];
  const first = schedule();
  const second = { ...schedule(), id: 8 };
  const card = setup([first, second], async (...args) => calls.push(args));
  card._openForm(first);
  const form = card._form;
  form.start.value = "12:00";
  card.hass = {
    ...card._hass,
    states: { [entity]: { state: "1", attributes: { schedules: [second] } } },
  };
  assert.equal(card._list.children[1], form.inline);
  assert.equal(form.start.value, "12:00");
  assert.match(flatten(form.after), /Schedule 8/);
  assert.match(form.stale.textContent, /changed or is no longer available/);
  assert.equal(form.save.disabled, true);
  await card._submit();
  assert.match(form.error.textContent, /changed or is no longer available/);
  assert.deepEqual(calls, []);
  form.cancel.dispatch("click");
  assert.match(flatten(card._list), /Schedule 8/);
});

test("editing follows reordered schedules without moving the form or losing focus", () => {
  const first = schedule();
  const middle = { ...schedule(), id: 8 };
  const last = { ...schedule(), id: 9 };
  const card = setup([first, middle, last]);
  card._openForm(middle);
  const form = card._form;
  assert.match(flatten(form.before), /Schedule 7/);
  assert.match(flatten(form.after), /Schedule 9/);
  form.start.value = "13:45";
  form.start.focus();
  card.hass = {
    ...card._hass,
    states: {
      [entity]: {
        state: "3",
        attributes: { schedules: [middle, last, first] },
      },
    },
  };
  assert.equal(card._list.children[1], form.inline);
  assert.equal(form.before.children.length, 0);
  assert.match(flatten(form.after), /Schedule 9.*Schedule 7/);
  assert.equal(form.start.value, "13:45");
  assert.equal(document.activeElement, form.start);
  card.hass = {
    ...card._hass,
    states: { [entity]: { state: "unavailable", attributes: {} } },
  };
  assert.equal(card._list.children[1], form.inline);
  assert.equal(form.start.value, "13:45");
  assert.equal(form.save.disabled, true);
  assert.equal(form.cancel.disabled, false);
  assert.match(card._status.textContent, /unavailable/);
  form.cancel.dispatch("click");
  assert.equal(card._form, null);
});

test("creation stays below the list and successful inline edits restore the list", async () => {
  const card = setup([schedule(), { ...schedule(), id: 8 }]);
  card._openForm();
  assert.equal(card._list.children.length, 2);
  assert.equal(card._formContainer.children[0], card._form.form);
  card._form.cancel.dispatch("click");
  card._openForm(card._schedules()[0]);
  assert.equal(card._formContainer.children.length, 0);
  await card._submit();
  assert.equal(card._form, null);
  assert.equal(card._list.children.length, 2);
  assert.match(flatten(card._list.children[0]), /Schedule 7/);
});

test("delete requires confirmation and has exact service payload", async () => {
  const calls = [];
  const card = setup([schedule()], async (...args) => calls.push(args));
  window.confirm = () => false;
  await card._delete(7);
  assert.equal(calls.length, 0);
  window.confirm = () => true;
  await card._delete(7);
  assert.deepEqual(calls, [
    [
      "toyota",
      "delete_charging_schedule",
      { device_id: "device-1", schedule_id: 7 },
    ],
  ]);
  assert.equal(card._schedules().length, 1);
});

test("errors remain visible, preserve input, and prevent duplicate submissions", async () => {
  let reject;
  let calls = 0;
  const card = setup([schedule()], () => {
    calls++;
    return new Promise((_, r) => {
      reject = r;
    });
  });
  const f = edit(card);
  const pending = card._submit();
  await Promise.resolve();
  assert.equal(card._busy, true);
  assert.equal(f.cancel.disabled, true);
  assert.equal(f.start.disabled, true);
  assert.match(card._messageNode.textContent, /Sending/);
  await card._submit();
  await card._delete(7);
  assert.equal(calls, 1);
  reject(new Error("<img src=x onerror=alert(1)>"));
  await pending;
  assert.equal(card._busy, false);
  assert.equal(card._form, f);
  assert.equal(f.start.value, "22:15");
  assert.equal(f.start.disabled, false);
  assert.match(card._messageNode.textContent, /<img src=x/);
  assert.match(card._messageNode.textContent, /before retrying/);
});

test("unsafe or incomplete sensor data is displayed as text but cannot be edited", () => {
  const bad = { ...schedule(), type: "<img src=x>", days: ["<script>"] };
  const card = setup([bad]);
  assert.match(flatten(card._list), /<script>/);
  assert.match(flatten(card._list), /unsupported or incomplete/);
  assert.equal(
    card._list.children[0].children.at(-1).children[0].disabled,
    true,
  );
  card._openForm(bad);
  assert.equal(card._form, null);
});

test("changed or missing sensor prevents stale updates and unavailable blocks submissions", async () => {
  let calls = 0;
  const card = setup([schedule()], async () => {
    calls++;
  });
  const f = edit(card);
  card.hass = {
    ...card._hass,
    states: {
      [entity]: {
        state: "1",
        attributes: { schedules: [{ ...schedule(), enabled: false }] },
      },
    },
  };
  await card._submit();
  assert.match(f.error.textContent, /changed/);
  assert.equal(calls, 0);
  card.hass = {
    ...card._hass,
    states: { [entity]: { state: "unknown", attributes: {} } },
  };
  assert.equal(f.start.disabled, true);
  await card._submit();
  assert.equal(calls, 0);
});

test("registry lookup runs before every create, update and delete", async () => {
  const operations = [];
  const card = setup([schedule()], async (_, service) =>
    operations.push(service),
  );
  card._hass.callWS = async (request) => {
    operations.push(request);
    return { device_id: "device-1" };
  };
  card._openForm();
  card._form.days[0].checked = true;
  card._form.start.value = "12:00";
  await card._submit();
  edit(card);
  await card._submit();
  await card._delete(7);
  assert.deepEqual(operations, [
    { type: "config/entity_registry/get", entity_id: entity },
    "create_charging_schedule",
    { type: "config/entity_registry/get", entity_id: entity },
    "update_charging_schedule",
    { type: "config/entity_registry/get", entity_id: entity },
    "delete_charging_schedule",
  ]);
});

test("missing, mismatched and failing registry lookups block all writes", async () => {
  const cases = [
    [async () => null, /missing from the entity registry/],
    [async () => ({ device_id: null }), /has no device/],
    [async () => ({ device_id: "other-vehicle" }), /different device/],
    [
      async () => {
        throw new Error("registry offline");
      },
      /could not verify/,
    ],
  ];
  for (const [lookup, message] of cases) {
    let writes = 0;
    const card = setup([schedule()], async () => {
      writes++;
    });
    card._hass.callWS = lookup;
    card._openForm();
    card._form.days[0].checked = true;
    card._form.start.value = "12:00";
    await card._submit();
    assert.match(card._verificationNode.textContent, message);
    assert.ok(card._form);
    card._form.cancel.dispatch("click");
    edit(card);
    await card._submit();
    assert.match(card._verificationNode.textContent, message);
    card._form.cancel.dispatch("click");
    await card._delete(7);
    assert.match(card._verificationNode.textContent, message);
    assert.equal(writes, 0);
    assert.equal(card._busy, false);
  }
});

test("configuration change rechecks association and invalidates in-flight verification", async () => {
  const requests = [];
  const resolvers = [];
  let writes = 0;
  const card = setup([schedule()], async () => {
    writes++;
  });
  card._hass.callWS = (request) => {
    requests.push(request);
    return new Promise((resolve) => resolvers.push(resolve));
  };
  card._openForm();
  card._form.days[0].checked = true;
  card._form.start.value = "12:00";
  const pending = card._submit();
  const other = "sensor.other_schedules";
  card.setConfig({ entity: other, device_id: "device-2" });
  assert.deepEqual(requests, [
    { type: "config/entity_registry/get", entity_id: entity },
    { type: "config/entity_registry/get", entity_id: other },
  ]);
  resolvers[1]({ device_id: "wrong" });
  await Promise.resolve();
  resolvers[0]({ device_id: "device-1" });
  await pending;
  assert.equal(writes, 0);
  assert.match(card._verificationNode.textContent, /different device/);
});

test("sensor changes during registry verification block stale update and delete", async () => {
  for (const action of ["update", "delete"]) {
    let resolve;
    let writes = 0;
    const card = setup([schedule()], async () => {
      writes++;
    });
    card._hass.callWS = () =>
      new Promise((r) => {
        resolve = r;
      });
    if (action === "update") edit(card);
    const pending = action === "update" ? card._submit() : card._delete(7);
    card.hass = {
      ...card._hass,
      states: {
        [entity]: {
          state: "1",
          attributes: { schedules: [{ ...schedule(), enabled: false }] },
        },
      },
    };
    resolve({ device_id: "device-1" });
    await pending;
    assert.equal(writes, 0);
    assert.match(card._messageNode.textContent, /changed/);
  }
});

const Editor = registry.get("toyota-charging-schedules-card-editor");
const otherEntity = "sensor.other_charging_schedules";
function registryEntry(entity_id = entity, device_id = "device-1", extra = {}) {
  return {
    entity_id,
    device_id,
    platform: "toyota",
    translation_key: "charging_schedules",
    config_entry_id: "toyota-entry",
    ...extra,
  };
}
const devices = [
  { id: "device-1", config_entries: ["toyota-entry"] },
  { id: "device-2", config_entries: ["toyota-entry"] },
];
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
async function flush() {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}
function editorSetup(config = {}, entries = [registryEntry()], getEntry) {
  const editor = new Editor();
  const reads = [];
  editor.setConfig({
    type: "custom:toyota-charging-schedules-card",
    ...config,
  });
  editor.hass = {
    connection: {},
    states: {},
    callService: () => assert.fail("The editor must not call services"),
    callWS: async (request) => {
      reads.push(request);
      if (request.type === "config/entity_registry/list") return entries;
      if (request.type === "config/device_registry/list") return devices;
      assert.equal(request.type, "config/entity_registry/get");
      return getEntry
        ? getEntry(request.entity_id)
        : entries.find((e) => e.entity_id === request.entity_id);
    },
  };
  return { editor, reads };
}
function configs(editor) {
  return (editor.events || []).map((event) => {
    assert.equal(event.type, "config-changed");
    assert.equal(event.bubbles, true);
    assert.equal(event.composed, true);
    return event.detail.config;
  });
}

test("picker hooks return a registered editor and a safe empty preview", () => {
  assert.ok(Card.getConfigElement() instanceof Editor);
  assert.deepEqual(Card.getStubConfig(), {
    type: "custom:toyota-charging-schedules-card",
  });

  const card = new Card();
  card.setConfig(Card.getStubConfig());
  card.hass = {
    states: {},
    callWS: () => assert.fail("Empty previews must not look up a vehicle"),
    callService: () => assert.fail("Empty previews must not write"),
  };
  assert.match(flatten(card._card), /Choose a Toyota/);
  assert.equal(card._create.disabled, true);
  assert.equal(window.customCards[0].preview, true);
  assert.throws(() => card.setConfig({ entity: "" }), /sensor/);
  assert.throws(() => card.setConfig({ entity, device_id: 42 }), /device_id/);
});

test("picker preview displays a localized sample without instructions or actions", () => {
  const card = new Card();
  card.setConfig(Card.getStubConfig());
  const host = new Element("picker-child");
  host.closest = (selector) => (selector === "hui-card-picker" ? {} : null);
  card.getRootNode = () => ({ host });
  card.hass = {
    states: {},
    locale: { language: "de" },
    callWS: () => assert.fail("Preview must not look up a vehicle"),
    callService: () => assert.fail("Preview must not write"),
  };
  card.connectedCallback();
  assert.match(flatten(card._list), /22:00 – 06:00/);
  assert.match(flatten(card._list), /Aktiviert/);
  assert.equal(card._status.textContent, "");
  assert.equal(card._createRow.hidden, true);
  card.getRootNode = () => ({});
  card._render();
  assert.match(card._status.textContent, /auswählen/);
  assert.equal(card._createRow.hidden, false);
});

test("sensor-only YAML infers the current registry device before every write", async () => {
  const writes = [];
  const card = setup([schedule()], async (...args) => writes.push(args));
  card._hass.callWS = async () => registryEntry();
  card.setConfig({ entity });
  await flush();
  assert.equal(card._config.device_id, undefined);
  assert.equal(card._resolvedDeviceId, "device-1");
  edit(card);
  await card._submit();
  await card._delete(7);
  card._openForm();
  card._form.days[0].checked = true;
  card._form.start.value = "12:00";
  await card._submit();
  assert.deepEqual(
    writes.map((call) => call[2].device_id),
    ["device-1", "device-1", "device-1"],
  );
  assert.deepEqual(
    writes.map((call) => call[1]),
    [
      "update_charging_schedule",
      "delete_charging_schedule",
      "create_charging_schedule",
    ],
  );
});

test("sensor-only YAML refuses unrelated and missing registry metadata", async () => {
  for (const entry of [
    null,
    registryEntry(entity, null),
    registryEntry(entity, "device-1", { platform: "other" }),
    registryEntry(entity, "device-1", { translation_key: "battery_level" }),
  ]) {
    const card = setup([schedule()], () =>
      assert.fail("Invalid sensors must not write"),
    );
    card._hass.callWS = async () => entry;
    card.setConfig({ entity });
    await flush();
    await card._delete(7);
    assert.match(card._verificationNode.textContent, /Cannot write/);
    assert.equal(card._resolvedDeviceId, undefined);
  }
});

test("editor loads read-only registries and filters sensors by integration, key and device", async () => {
  const entries = [
    registryEntry(),
    registryEntry(otherEntity, "device-2"),
    registryEntry("sensor.battery", "device-1", {
      translation_key: "battery_level",
    }),
    registryEntry("sensor.foreign", "device-1", { platform: "other" }),
    registryEntry("light.schedules"),
    registryEntry("sensor.no_device", null),
    registryEntry("sensor.orphan", "missing"),
    registryEntry("sensor.disabled", "device-1", { disabled_by: "user" }),
    registryEntry("sensor.wrong_entry", "device-1", {
      config_entry_id: "foreign-entry",
    }),
  ];
  const { editor, reads } = editorSetup({}, entries);
  assert.equal(editor._picker.disabled, true);
  assert.match(editor._status.textContent, /Loading/);
  await flush();
  assert.deepEqual(editor._picker.includeDomains, ["sensor"]);
  assert.equal(editor._picker.allowCustomEntity, false);
  assert.deepEqual(
    entries
      .filter((e) => editor._picker.entityFilter(e))
      .map((e) => e.entity_id),
    [entity, otherEntity],
  );
  assert.equal(
    editor._picker.entityFilter({ entity_id: "sensor.unknown" }),
    false,
  );
  assert.deepEqual(
    reads.map((r) => r.type),
    ["config/entity_registry/list", "config/device_registry/list"],
  );
  assert.deepEqual(configs(editor), []);
  assert.equal(editor._picker.disabled, false);
  editor._picker.dispatch("value-changed", { value: entity });
  await flush();
  assert.deepEqual(configs(editor).at(-1), {
    type: "custom:toyota-charging-schedules-card",
    entity,
    device_id: "device-1",
  });
  assert.match(editor._status.textContent, /Sensor device: device-1/);
  assert.equal(editor._picker.entityFilter(entries[1]), false);
  const count = reads.length;
  editor.hass = { ...editor._hass, states: { [entity]: {} } };
  await flush();
  assert.equal(reads.length, count);
});

test("editor preserves explicit YAML device IDs and reports mismatches without retargeting", async () => {
  const { editor } = editorSetup(
    { entity, device_id: "device-2", extra_option: "preserved" },
    [registryEntry(), registryEntry(otherEntity, "device-2")],
  );
  await flush();
  assert.match(editor._status.textContent, /does not belong/);
  assert.equal(editor._status.attributes.role, "alert");
  assert.deepEqual(configs(editor), []);
  await editor._select(entity);
  assert.equal(configs(editor).at(-1).device_id, "device-2");
  assert.equal(configs(editor).at(-1).extra_option, "preserved");
  editor._device.value = "device-1";
  editor._device.dispatch("change");
  await flush();
  assert.match(editor._status.textContent, /Sensor device: device-1/);
  editor._device.value = "";
  editor._device.dispatch("change");
  await flush();
  assert.equal(configs(editor).at(-1).device_id, "device-1");
});

test("editor clear and rapid selection invalidate pending lookups and errors", async () => {
  const pending = [];
  const { editor } = editorSetup(
    {},
    [registryEntry(), registryEntry(otherEntity, "device-2")],
    () => {
      const request = deferred();
      pending.push(request);
      return request.promise;
    },
  );
  await flush();
  const first = editor._select(entity);
  assert.match(editor._status.textContent, /Checking/);
  const second = editor._select(otherEntity);
  pending[1].resolve(registryEntry(otherEntity, "device-2"));
  await second;
  pending[0].resolve(registryEntry());
  await first;
  assert.equal(configs(editor).at(-1).device_id, "device-2");
  const third = editor._select(otherEntity);
  await editor._select("");
  pending[2].reject(new Error("late failure"));
  await third;
  assert.deepEqual(configs(editor).at(-1), {
    type: "custom:toyota-charging-schedules-card",
  });
  assert.equal(editor._picker.value, "");
  assert.equal(editor._device.value, "");
  assert.match(editor._status.textContent, /Choose a Toyota/);
});

test("external config changes invalidate pending inference, including clear", async () => {
  const lookup = deferred();
  const { editor } = editorSetup({}, [registryEntry()], () => lookup.promise);
  await flush();
  const pending = editor._select(entity);
  editor.setConfig({ type: "custom:toyota-charging-schedules-card" });
  lookup.resolve(registryEntry());
  await pending;
  assert.equal(editor._config.entity, undefined);
  assert.equal(editor._config.device_id, undefined);
  assert.equal(configs(editor).length, 1);
});

test("editor reports registry failures, invalid sensors, and empty results as text", async () => {
  for (const response of [
    () => {
      throw new Error("<img src=x>");
    },
    () => null,
    () => registryEntry(entity, "device-1", { translation_key: "battery" }),
  ]) {
    const { editor } = editorSetup({}, [registryEntry()], response);
    await flush();
    await editor._select(entity);
    assert.equal(editor._status.attributes.role, "alert");
    assert.equal(configs(editor).at(-1).device_id, undefined);
    assert.match(editor._status.textContent, /<img src=x>|registered Toyota/);
  }
  const { editor } = editorSetup({}, []);
  await flush();
  assert.match(editor._status.textContent, /No matching/);
  editor.hass = { ...editor._hass, locale: { language: "de" } };
  assert.match(editor._status.textContent, /Keine passenden/);
});

test("editor handles failed registry loading and reconnects without accepting stale responses", async () => {
  const editor = new Editor();
  editor.setConfig(Card.getStubConfig());
  const old = deferred();
  editor.hass = {
    connection: {},
    callWS: () => old.promise,
  };
  editor.hass = {
    connection: {},
    callWS: async () => {
      throw new Error("registry offline");
    },
  };
  await flush();
  assert.match(editor._status.textContent, /registry offline/);
  assert.equal(editor._picker.disabled, true);
  old.resolve([]);
  await flush();
  assert.match(editor._status.textContent, /registry offline/);
  editor.hass = {
    connection: {},
    callWS: async (r) =>
      r.type === "config/entity_registry/list" ? [registryEntry()] : devices,
  };
  await flush();
  assert.equal(editor._picker.disabled, false);
  assert.match(editor._status.textContent, /Choose a Toyota/);
});

test("inferred card devices are pinned and never silently retargeted", async () => {
  const card = setup([schedule()], () =>
    assert.fail("Reassigned sensors must not write"),
  );
  let entry = registryEntry();
  card._hass.callWS = async () => entry;
  card.setConfig({ entity });
  await flush();
  entry = registryEntry(entity, "device-2");
  await card._delete(7);
  assert.match(card._verificationNode.textContent, /different device/);
  assert.equal(card._inferredDeviceId, "device-1");
  assert.equal(card._resolvedDeviceId, undefined);
});

test("card clear invalidates pending inferred verification", async () => {
  const card = setup([schedule()], () =>
    assert.fail("Cleared cards must not write"),
  );
  const lookup = deferred();
  card._hass.callWS = () => lookup.promise;
  card.setConfig({ entity });
  const pending = card._delete(7);
  card.setConfig(Card.getStubConfig());
  lookup.resolve(registryEntry());
  await pending;
  assert.equal(card._resolvedDeviceId, undefined);
  assert.equal(card._inferredDeviceId, undefined);
  assert.match(flatten(card._card), /Choose a Toyota/);
});

test("editor explicitly retries loading errors without polling on hass updates", async () => {
  const editor = new Editor();
  let failing = true;
  let reads = 0;
  editor.setConfig(Card.getStubConfig());
  editor.hass = {
    connection: {},
    callWS: async (request) => {
      reads++;
      if (failing) throw new Error("Registry permission denied");
      return request.type === "config/entity_registry/list"
        ? [registryEntry()]
        : devices;
    },
  };
  await flush();
  assert.equal(editor._retry.hidden, false);
  editor.hass = { ...editor._hass };
  await flush();
  assert.equal(reads, 2);
  failing = false;
  editor._retry.dispatch("click");
  assert.match(editor._status.textContent, /Loading/);
  assert.equal(editor._picker.disabled, true);
  await flush();
  assert.equal(reads, 4);
  assert.equal(editor._retry.hidden, true);
  assert.equal(editor._picker.disabled, false);
  assert.deepEqual(configs(editor), []);
});

test("HA config echoes do not loop and unrelated options survive pending inference", async () => {
  const lookup = deferred();
  const { editor } = editorSetup({}, [registryEntry()], () => lookup.promise);
  await flush();
  editor.addEventListener("config-changed", (event) =>
    editor.setConfig(event.detail.config),
  );
  const pending = editor._select(entity);
  editor.setConfig({ ...editor._config, extra_option: "new" });
  lookup.resolve(registryEntry());
  await pending;
  assert.equal(configs(editor).length, 2);
  assert.equal(configs(editor).at(-1).extra_option, "new");
  assert.match(editor._status.textContent, /Sensor device: device-1/);
  editor._picker.dispatch("value-changed", { value: entity });
  await flush();
  assert.equal(configs(editor).length, 2);
});

test("editor preserves device input drafts across hass updates and refreshes filter identity", async () => {
  const { editor } = editorSetup({}, [
    registryEntry(),
    registryEntry(otherEntity, "device-2"),
  ]);
  await flush();
  editor._device.value = "device-2";
  const filter = editor._picker.entityFilter;
  editor.hass = { ...editor._hass, states: { [entity]: {} } };
  assert.equal(editor._device.value, "device-2");
  editor._device.dispatch("change");
  await flush();
  assert.notEqual(editor._picker.entityFilter, filter);
  assert.equal(editor._picker.entityFilter({ entity_id: entity }), false);
  assert.equal(editor._picker.entityFilter({ entity_id: otherEntity }), true);
});

test("malformed registry lists fail closed with a visible retryable error", async () => {
  for (const invalidType of [
    "config/entity_registry/list",
    "config/device_registry/list",
  ]) {
    const editor = new Editor();
    editor.setConfig(Card.getStubConfig());
    editor.hass = {
      connection: {},
      callWS: async (request) => {
        if (request.type === invalidType) return {};
        return request.type === "config/entity_registry/list"
          ? [registryEntry()]
          : devices;
      },
    };
    await flush();
    assert.match(editor._status.textContent, /Invalid registry response/);
    assert.equal(editor._status.attributes.role, "alert");
    assert.equal(editor._picker.disabled, true);
    assert.equal(editor._picker.entityFilter({ entity_id: entity }), false);
    assert.equal(editor._retry.hidden, false);
    assert.deepEqual(configs(editor), []);
  }
});

test("HA state-only picker callbacks use registry metadata, not entity names or attributes", async () => {
  const renamed = "sensor.garage_timer";
  const entries = [
    {
      entity_id: renamed,
      platform: "toyota",
      translation_key: "charging_schedules",
      device_id: "device-1",
      config_entry_id: "toyota-entry",
      disabled_by: null,
      hidden_by: null,
      name: "Garage timer",
      original_name: "Charging schedules",
      entity_category: null,
      unique_id: "test-vehicle_charging_schedules",
      options: {},
      labels: [],
    },
    registryEntry(entity, "device-1", { translation_key: "battery_level" }),
  ];
  const { editor } = editorSetup({}, entries);
  await flush();
  const states = {
    [renamed]: {
      entity_id: renamed,
      state: "unavailable",
      attributes: { friendly_name: "Garage timer" },
    },
    [entity]: {
      entity_id: entity,
      state: "1",
      attributes: { schedules: [schedule()] },
    },
    "sensor.unregistered_charging_schedules": {
      entity_id: "sensor.unregistered_charging_schedules",
      state: "0",
      attributes: { schedules: [] },
    },
  };
  editor.hass = { ...editor._hass, states };
  assert.deepEqual(
    Object.values(states)
      .filter(editor._picker.entityFilter)
      .map((state) => state.entity_id),
    [renamed],
  );
  editor._picker.dispatch("value-changed", { value: renamed });
  await flush();
  assert.equal(configs(editor).at(-1).entity, renamed);
  assert.equal(configs(editor).at(-1).device_id, "device-1");
  assert.match(editor._status.textContent, /Sensor device: device-1/);
});

test("card and editor text is localized for every integration locale", async () => {
  const localeDirectory = path.join(
    __dirname,
    "../../custom_components/toyota/translations",
  );
  const locales = fs
    .readdirSync(localeDirectory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => file.slice(0, -5))
    .sort();
  assert.equal(locales.length, 25);
  for (const language of locales) {
    const card = setup([]);
    card.hass = {
      ...card._hass,
      locale: { language },
    };
    assert.ok(card._heading.textContent);
    if (language !== "en")
      assert.notEqual(card._heading.textContent, "Charging schedules");
    if (language !== "en") {
      assert.notEqual(
        card._status.textContent,
        "No charging schedules reported.",
      );
    }
    card._openForm();
    const formText = flattenText(card._form.form);
    assert.ok(formText);
    if (language === "en") {
      assert.ok(formText.includes("Save"));
      assert.ok(formText.includes("Start time"));
    } else {
      assert.ok(
        !formText.includes("Save"),
        `${language} form used English Save`,
      );
      assert.ok(
        !formText.includes("Start time"),
        `${language} form used English Start time`,
      );
      await card._submit();
      assert.notEqual(
        card._form.error.textContent,
        "Choose at least one weekday and valid minute-precision times.",
      );
    }

    const editor = new Editor();
    editor.setConfig(Card.getStubConfig());
    editor.hass = {
      connection: {},
      locale: { language },
      callWS: () => new Promise(() => {}),
    };
    assert.ok(editor._picker.label);
    assert.ok(editor._deviceLabel.textContent);
    assert.ok(editor._status.textContent);
    if (language !== "en") {
      assert.notEqual(editor._picker.label, "Charging schedules sensor");
      assert.notEqual(
        editor._deviceLabel.textContent,
        "Device ID (optional YAML override)",
      );
      assert.notEqual(
        editor._status.textContent,
        "Loading Toyota charging schedules sensors...",
      );
      assert.notEqual(editor._retry.textContent, "Retry registry lookup");
    }
  }
});

test("regional locales use their base translation and unsupported locales use English", () => {
  const titleFor = (language) => {
    const card = setup([]);
    card.hass = { ...card._hass, locale: { language } };
    return card._heading.textContent;
  };
  assert.equal(titleFor("de-CH"), titleFor("de"));
  assert.equal(titleFor("pt_BR"), titleFor("pt"));
  assert.equal(titleFor("nb-NO"), titleFor("nb"));
  assert.equal(titleFor("en-GB"), titleFor("en"));
  assert.equal(titleFor("zh-Hans"), "Charging schedules");
  assert.equal(titleFor("unsupported"), "Charging schedules");
  assert.equal(titleFor("constructor"), "Charging schedules");

  const card = setup([]);
  card.hass = { ...card._hass, locale: { language: "zh-Hans" } };
  assert.deepEqual(card._weekdays(), [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
  ]);
});

test("custom card registration metadata safely defaults to English without an HA root", () => {
  assert.equal(window.customCards[0].name, "Toyota charging schedules");
  assert.equal(
    window.customCards[0].description,
    "Manage recurring Toyota charging schedules",
  );
});

function pickerFixture() {
  const context = {
    HTMLElement: class {
      constructor() {
        assert.fail(
          "Picker metadata must not require a card or editor instance",
        );
      }
    },
    document: {
      querySelector: (selector) => {
        assert.equal(selector, "home-assistant");
        return context.root;
      },
    },
    customElements: { get: () => undefined, define() {} },
    window: {},
    get navigator() {
      assert.fail("Picker metadata must use HA's locale, not browser language");
    },
    root: null,
  };
  vm.runInNewContext(
    fs.readFileSync(
      path.join(
        __dirname,
        "../../custom_components/toyota/frontend/toyota-charging-schedules-card.js",
      ),
      "utf8",
    ),
    context,
  );
  // Match the custom entry reads in HA hui-card-picker's _loadCards.
  return {
    setRoot(root) {
      context.root = root;
    },
    loadCards() {
      return context.window.customCards.map((card) => ({
        type: card.type,
        name: card.name,
        description: card.description,
      }));
    },
  };
}

test("picker reads German metadata immediately from HA without creating a card", () => {
  const picker = pickerFixture();
  picker.setRoot({
    hass: { locale: { language: "de" }, language: "en" },
  });
  const [german] = picker.loadCards();
  assert.deepEqual(german, {
    type: "toyota-charging-schedules-card",
    name: "Toyota Ladezeitpläne",
    description: "Wiederkehrende Toyota-Ladezeitpläne verwalten",
  });
  picker.setRoot({ hass: { locale: { language: "de-CH" } } });
  assert.deepEqual(picker.loadCards()[0], german);
  picker.setRoot({ hass: { language: "de" } });
  assert.deepEqual(picker.loadCards()[0], german);

  picker.setRoot({ hass: { locale: { language: "en" } } });
  assert.equal(picker.loadCards()[0].name, "Toyota charging schedules");
  assert.equal(german.name, "Toyota Ladezeitpläne");
});

test("picker metadata covers every integration locale and safely handles startup and unsupported languages", () => {
  const picker = pickerFixture();
  const englishName = "Toyota charging schedules";
  const englishDescription = "Manage recurring Toyota charging schedules";
  const locales = fs
    .readdirSync(
      path.join(__dirname, "../../custom_components/toyota/translations"),
    )
    .filter((file) => file.endsWith(".json"))
    .map((file) => file.slice(0, -5));
  assert.equal(locales.length, 25);
  for (const language of locales) {
    picker.setRoot({ hass: { locale: { language } } });
    const [base] = picker.loadCards();
    assert.ok(base.name);
    assert.ok(base.description);
    if (language !== "en") {
      assert.notEqual(base.name, englishName, language);
      assert.notEqual(base.description, englishDescription, language);
    }
    picker.setRoot({
      hass: { locale: { language: `${language.toUpperCase()}_XX` } },
    });
    assert.deepEqual(picker.loadCards()[0], base, language);
  }
  for (const root of [
    null,
    {},
    { hass: {} },
    { hass: { locale: { language: "zh-Hans" } } },
    { hass: { locale: { language: "constructor" } } },
    { hass: { locale: { language: 42 } } },
  ]) {
    picker.setRoot(root);
    const [card] = picker.loadCards();
    assert.equal(card.name, englishName);
    assert.equal(card.description, englishDescription);
  }
});
