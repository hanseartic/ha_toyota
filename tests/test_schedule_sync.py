"""Tests for synchronizing vehicle schedules to HA schedule helpers."""

import asyncio
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from homeassistant.components.schedule import (
    STORAGE_VERSION,
    STORAGE_VERSION_MINOR,
    ScheduleStorageCollection,
)
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.storage import Store

from custom_components.toyota.schedule_sync import ScheduleSync, _schedule_ranges


def _schedule(**overrides):
    return {
        "id": 1,
        "enabled": True,
        "type": "startEnd",
        "start_time": "22:15",
        "end_time": "06:30",
        "days": ["sun"],
    } | overrides


def _range(start, end, *, start_only=False, disabled=False):
    return {
        "from": start,
        "to": end,
        "data": {"start_only": start_only, "disabled": disabled},
    }


def test_overnight_schedule_wraps_to_next_week():
    result = _schedule_ranges(_schedule())
    assert result["sunday"] == [_range("22:15:00", "24:00:00")]
    assert result["monday"] == [_range("00:00:00", "06:30:00")]
    assert not result["tuesday"]


def test_start_only_is_24_hours_from_start_with_flags_on_both_parts():
    result = _schedule_ranges(
        _schedule(type="startOnly", end_time=None, enabled=False)
    )
    assert result["sunday"] == [
        _range("22:15:00", "24:00:00", start_only=True, disabled=True)
    ]
    assert result["monday"] == [
        _range("00:00:00", "22:15:00", start_only=True, disabled=True)
    ]


def test_start_only_midnight_and_consecutive_days():
    result = _schedule_ranges(
        _schedule(
            type="startOnly",
            start_time="00:00",
            end_time=None,
            days=["mon", "tue"],
        )
    )
    for day in ("monday", "tuesday"):
        assert result[day] == [_range("00:00:00", "24:00:00", start_only=True)]
    assert not result["wednesday"]


def test_consecutive_non_midnight_start_only_ranges_do_not_overlap():
    result = _schedule_ranges(
        _schedule(type="startOnly", end_time=None, days=["mon", "tue"])
    )
    assert result["tuesday"] == [
        _range("00:00:00", "22:15:00", start_only=True),
        _range("22:15:00", "24:00:00", start_only=True),
    ]


@pytest.mark.parametrize("end", [None, "22:15"])
def test_ambiguous_end_time_is_not_synced(end):
    with pytest.raises(ValueError):
        _schedule_ranges(_schedule(end_time=end))


@pytest.mark.parametrize("start", ["24:00", "1:00", "12:60", None])
def test_invalid_start_is_not_synced(start):
    with pytest.raises(ValueError):
        _schedule_ranges(_schedule(start_time=start))


def _car_schedule(id=1, **overrides):
    data = {
        "id": id,
        "enabled": True,
        "type": "startEnd",
        "start_time": SimpleNamespace(hour=22, minute=15),
        "end_time": SimpleNamespace(hour=6, minute=30),
        "days": SimpleNamespace(mon=1, tue=0, wed=0, thu=0, fri=0, sat=0, sun=0),
    }
    return SimpleNamespace(**(data | overrides))


_NOW = datetime(2026, 1, 1, tzinfo=UTC)


def _vehicle(vin="VIN123456", schedules=None, *, fetched=_NOW, cached=False, alias=None):
    return {
        "data": SimpleNamespace(
            vin=vin,
            alias=alias,
            electric_status=SimpleNamespace(charging_schedules=schedules),
        ),
        "is_cached": cached,
        "last_successful_fetch": fetched,
    }


@pytest.fixture
async def manager(hass):
    sync = ScheduleSync(hass, "test_entry")
    await sync.async_setup()
    await sync.async_sync([])
    yield sync
    for item in sync._collection.async_items():
        await sync._collection.async_delete_item(item["id"])
    await hass.async_block_till_done()


async def test_empty_setup_and_clear_do_not_start_schedule_component(hass):
    sync = ScheduleSync(hass, "disabled_entry")
    await sync._store.async_save(
        {"vehicles": {"VIN": {"fetched": _NOW.isoformat(), "schedules": {}}}}
    )
    await sync.async_setup()
    await sync.async_clear()
    assert "schedule" not in hass.config.components
    assert sync._collection is None


@pytest.mark.parametrize("pending", [False, True])
@pytest.mark.parametrize("setup_first", [False, True])
async def test_clear_loads_schedule_component_for_persisted_helpers(
    hass, pending, setup_first
):
    name = "Toyota test owned helper marker"
    helper = {"id": "test_owned_helper"} | ScheduleStorageCollection.SCHEMA(
        {"name": name}
    )
    await Store(
        hass, STORAGE_VERSION, "schedule", minor_version=STORAGE_VERSION_MINOR
    ).async_save({"items": [helper]})
    sync = ScheduleSync(hass, "disabled_entry")
    await sync._store.async_save(
        {
            "vehicles": {
                "VIN": {
                    "fetched": None,
                    "schedules": {
                        "1": {"name": name, "id": None if pending else helper["id"]}
                    },
                }
            }
        }
    )
    assert "schedule" not in hass.config.components
    if setup_first:
        await sync.async_setup()
        assert "schedule" in hass.config.components
    await sync.async_clear()
    assert "schedule" in hass.config.components
    assert sync._collection.async_items() == []
    assert sync._state["vehicles"]["VIN"]["schedules"] == {}
    await hass.async_block_till_done()


async def test_real_helpers_create_update_remove_and_preserve_unowned(hass, manager):
    collection = manager._collection
    unowned = await collection.async_create_item(
        collection.SCHEMA({"name": "My schedule"})
    )
    await manager.async_sync([
        _vehicle(schedules=[_car_schedule(), _car_schedule(2)]),
        _vehicle("OTHER654321", [_car_schedule()]),
    ])
    await hass.async_block_till_done()
    items = collection.async_items()
    assert len(items) == 4
    own = [item for item in items if item["id"] != unowned["id"]]
    assert len({item["name"] for item in own}) == 3
    assert all(item["monday"] == [_range("22:15:00", "24:00:00")] for item in own)
    registry = er.async_get(hass)
    assert all(
        hass.states.get(registry.async_get_entity_id("schedule", "schedule", item["id"]))
        for item in own
    )

    await manager.async_sync([
        _vehicle(schedules=[_car_schedule(2, enabled=False)], fetched=_NOW + timedelta(seconds=1))
    ])
    own = [item for item in collection.async_items() if item["id"] != unowned["id"]]
    assert len(own) == 2
    assert any(item["monday"][0]["data"]["disabled"] for item in own)
    await manager.async_clear()
    assert collection.async_items() == [unowned]


async def test_cached_missing_stale_and_invalid_snapshots_do_not_destroy(hass, manager):
    schedule = _car_schedule()
    await manager.async_sync([_vehicle(schedules=[schedule])])
    collection = manager._collection
    original = collection.async_items().copy()
    await manager.async_sync([
        _vehicle(schedules=[], cached=True, fetched=_NOW + timedelta(days=1)),
        _vehicle(schedules=None, fetched=_NOW + timedelta(days=1)),
        _vehicle(schedules=[], fetched=None),
        _vehicle(schedules=[], fetched=_NOW - timedelta(days=1)),
        _vehicle(schedules=[_car_schedule(1), _car_schedule(1)], fetched=_NOW + timedelta(days=1)),
    ])
    assert collection.async_items() == original
    await manager.async_sync([_vehicle(schedules=[], fetched=_NOW + timedelta(days=1))])
    assert collection.async_items() == []


async def test_restart_clear_and_user_deleted_helper(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    collection = manager._collection
    old = collection.async_items()[0]
    await collection.async_delete_item(old["id"])
    unrelated = await collection.async_create_item(
        collection.SCHEMA({"name": old["name"] + " unrelated"})
    )
    restarted = ScheduleSync(hass, "test_entry")
    await restarted.async_setup()
    await restarted.async_sync([_vehicle(schedules=[_car_schedule()])])
    assert len(collection.async_items()) == 2
    assert next(item for item in collection.async_items() if item != unrelated)["id"] != old["id"]
    await ScheduleSync(hass, "test_entry").async_clear()
    assert collection.async_items() == [unrelated]


async def test_pending_create_is_recovered_after_interruption(hass, manager):
    collection = manager._collection
    create = collection.async_create_item

    async def interrupted(data):
        await create(data)
        raise RuntimeError("interrupted after creation")

    with patch.object(collection, "async_create_item", side_effect=interrupted):
        await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    assert len(collection.async_items()) == 1
    restarted = ScheduleSync(hass, "test_entry")
    await restarted.async_sync([_vehicle(schedules=[_car_schedule()])])
    assert len(collection.async_items()) == 1
    await restarted.async_clear()
    assert collection.async_items() == []


async def test_concurrent_refreshes_do_not_duplicate_or_regress(hass, manager):
    await asyncio.gather(
        manager.async_sync([_vehicle(schedules=[_car_schedule()], fetched=_NOW)]),
        manager.async_sync([
            _vehicle(schedules=[_car_schedule(enabled=False)], fetched=_NOW + timedelta(seconds=1))
        ]),
        manager.async_sync([_vehicle(schedules=[], fetched=_NOW - timedelta(seconds=1))]),
    )
    items = manager._collection.async_items()
    assert len(items) == 1
    assert items[0]["monday"][0]["data"]["disabled"] is True


async def test_multiple_manager_instances_share_persisted_journal(hass, manager):
    other = ScheduleSync(hass, "test_entry")
    await other.async_setup()
    await asyncio.gather(
        manager.async_sync([_vehicle(schedules=[_car_schedule()])]),
        other.async_sync([_vehicle(schedules=[_car_schedule()])]),
    )
    assert len(manager._collection.async_items()) == 1
    await other.async_clear()
    assert manager._collection.async_items() == []


async def test_renamed_helper_is_updated_and_deleted(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    collection = manager._collection
    item = collection.async_items()[0]
    renamed = collection.SCHEMA({
        "name": "User renamed", "icon": "mdi:car", "monday": item["monday"]
    })
    await collection.async_update_item(item["id"], renamed)
    restarted = ScheduleSync(hass, "test_entry")
    await restarted.async_sync([
        _vehicle(schedules=[_car_schedule(enabled=False)], fetched=_NOW + timedelta(seconds=1))
    ])
    item = collection.async_items()[0]
    assert item["name"] == "User renamed"
    assert item["icon"] == "mdi:car"
    assert item["monday"][0]["data"]["disabled"] is True
    await manager.async_clear()
    assert collection.async_items() == []


async def test_newer_missing_snapshot_blocks_older_complete_snapshot(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    await manager.async_sync([_vehicle(schedules=None, fetched=_NOW + timedelta(days=2))])
    await manager.async_sync([_vehicle(schedules=[], fetched=_NOW + timedelta(days=1))])
    assert len(manager._collection.async_items()) == 1


async def test_delete_is_retried_if_collection_flush_fails(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    with patch.object(manager, "_save_collection", side_effect=RuntimeError("write failed")):
        await manager.async_clear()
    restarted = ScheduleSync(hass, "test_entry")
    await restarted.async_clear()
    assert manager._collection.async_items() == []
    assert restarted._state["vehicles"]["VIN123456"]["schedules"] == {}


async def test_existing_name_collision_is_not_adopted(hass, manager):
    collection = manager._collection
    collision = "Toyota 123456 charging schedule 1 " + "a" * 32
    unrelated = await collection.async_create_item(collection.SCHEMA({"name": collision}))
    tokens = [SimpleNamespace(hex="a" * 32), SimpleNamespace(hex="b" * 32)]
    with patch("custom_components.toyota.schedule_sync.uuid4", side_effect=tokens):
        await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    assert len(collection.async_items()) == 2
    await manager.async_clear()
    assert collection.async_items() == [unrelated]


async def test_friendly_alias_and_partial_update(hass, manager):
    await manager.async_sync([
        _vehicle(schedules=[_car_schedule()], alias="Our car")
    ])
    collection = manager._collection
    item = collection.async_items()[0]
    assert item["name"] == "Toyota Our car charging schedule 1"
    await hass.async_block_till_done()
    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("schedule", "schedule", item["id"])
    assert entity_id == "schedule.toyota_our_car_charging_schedule_1"
    saved = await manager._store.async_load()
    record = saved["vehicles"]["VIN123456"]["schedules"]["1"]
    assert record["id"] == item["id"]
    assert record["registry_id"] == registry.async_get(entity_id).id
    fresh = _vehicle(schedules=[], fetched=_NOW + timedelta(days=1))
    fresh["is_schedule_fresh"] = False
    await manager.async_sync([fresh])
    assert collection.async_items() == [item]
    fresh["data"].electric_status.charging_schedules = [_car_schedule(enabled=False)]
    await manager.async_sync([fresh])
    assert collection.async_items() == [item]


async def test_legacy_marker_helper_migrates_to_friendly_name(hass, manager):
    collection = manager._collection
    marker = "Toyota 123456 charging schedule 1 " + "c" * 32
    item = await collection.async_create_item(collection.SCHEMA({"name": marker}))
    await manager._store.async_save({
        "vehicles": {
            "VIN123456": {
                "fetched": None,
                "schedules": {"1": {"name": marker, "id": item["id"]}},
            }
        }
    })
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    assert len(collection.async_items()) == 1
    assert collection.async_items()[0]["name"] == "Toyota 123456 charging schedule 1"
    record = (await manager._store.async_load())["vehicles"]["VIN123456"]["schedules"]["1"]
    assert record["registry_id"]


async def test_recreated_collection_id_does_not_inherit_ownership(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    collection = manager._collection
    item = collection.async_items()[0]
    original_registry_id = manager._registry_entry(item["id"]).id
    await collection.async_delete_item(item["id"])
    # HA restores deleted entity-registry IDs for a reused unique_id.
    replacement = await collection.async_create_item(
        collection.SCHEMA({"name": item["id"]})
    )
    assert replacement["id"] == item["id"]
    assert manager._registry_entry(item["id"]).id == original_registry_id
    removed = await Store(hass, 1, "toyota.schedule_sync.removed").async_load()
    assert item["id"] in removed
    await ScheduleSync(hass, "test_entry").async_clear()
    assert collection.async_items() == [replacement]


async def test_removed_id_tombstone_is_restored_after_manager_restart(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    collection = manager._collection
    item = collection.async_items()[0]
    await collection.async_delete_item(item["id"])
    replacement = await collection.async_create_item(
        collection.SCHEMA({"name": item["id"]})
    )
    observer = next(listener for listener in collection.listeners if listener.__name__ == "observe")
    collection.listeners.remove(observer)
    hass.data.pop("toyota_schedule_sync_observing")
    hass.data.pop("toyota_schedule_sync_removed")
    restarted = ScheduleSync(hass, "test_entry")
    await restarted.async_clear()
    assert collection.async_items() == [replacement]


async def test_config_entry_removal_clear_uses_persisted_owned_identity(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    collection = manager._collection
    item = collection.async_items()[0]
    await collection.async_update_item(
        item["id"], collection.SCHEMA({"name": "Renamed"})
    )
    unrelated = await collection.async_create_item(collection.SCHEMA({"name": "Other"}))
    await ScheduleSync(hass, "test_entry").async_clear()
    assert collection.async_items() == [unrelated]


async def test_user_registry_customizations_survive_refresh(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    item = manager._collection.async_items()[0]
    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("schedule", "schedule", item["id"])
    entry = registry.async_update_entity(
        entity_id, new_entity_id="schedule.my_car", name="My car", icon="mdi:car"
    )
    await hass.async_block_till_done()
    await manager.async_sync([
        _vehicle(schedules=[_car_schedule(enabled=False)], fetched=_NOW + timedelta(seconds=1))
    ])
    after = registry.async_get("schedule.my_car")
    assert (after.id, after.name, after.icon) == (entry.id, "My car", "mdi:car")
    await manager.async_clear()
    assert registry.async_get("schedule.my_car") is None


async def test_restart_after_identity_saved_but_before_friendly_rename(hass, manager):
    collection = manager._collection
    with patch.object(collection, "async_update_item", side_effect=RuntimeError("crash")):
        await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    assert len(collection.async_items()) == 1
    await ScheduleSync(hass, "test_entry").async_sync([
        _vehicle(schedules=[_car_schedule()])
    ])
    assert len(collection.async_items()) == 1
    assert collection.async_items()[0]["name"] == "Toyota 123456 charging schedule 1"


@pytest.mark.parametrize("stage", ["journal", "create", "update", "delete", "flush"])
async def test_cancelled_sync_completes_transaction_before_clear(hass, manager, stage):
    collection = manager._collection
    if stage in ("update", "delete"):
        await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    entered = asyncio.Event()
    resume = asyncio.Event()

    if stage == "journal":
        owner, method = manager._store, "async_save"
    elif stage == "flush":
        owner, method = manager, "_save_collection"
    else:
        owner, method = collection, f"async_{stage}_item"
    original = getattr(owner, method)

    async def pause(*args, **kwargs):
        result = await original(*args, **kwargs)
        if stage != "journal" or any(
            v["schedules"] for v in args[0]["vehicles"].values()
        ):
            entered.set()
            await resume.wait()
        return result

    schedules = [] if stage == "delete" else [_car_schedule(enabled=stage != "update")]
    with patch.object(owner, method, side_effect=pause):
        sync_task = asyncio.create_task(
            manager.async_sync([
                _vehicle(schedules=schedules, fetched=_NOW + timedelta(seconds=1))
            ])
        )
        await asyncio.wait_for(entered.wait(), 5)
        sync_task.cancel()
        await asyncio.sleep(0)
        sync_task.cancel()
        clear_task = asyncio.create_task(ScheduleSync(hass, "test_entry").async_clear())
        await asyncio.sleep(0)
        assert not clear_task.done()
        resume.set()
        with pytest.raises(asyncio.CancelledError):
            await sync_task
        await clear_task
    assert collection.async_items() == []
    saved = await Store(
        hass, STORAGE_VERSION, "schedule", minor_version=STORAGE_VERSION_MINOR
    ).async_load()
    assert saved["items"] == []
    restarted = ScheduleSync(hass, "test_entry")
    await restarted.async_setup()
    assert all(not v["schedules"] for v in restarted._state["vehicles"].values())


async def test_cancelled_clear_finishes_deletion_and_journal(hass, manager):
    await manager.async_sync([_vehicle(schedules=[_car_schedule()])])
    entered = asyncio.Event()
    resume = asyncio.Event()
    delete = manager._collection.async_delete_item

    async def pause(item_id):
        await delete(item_id)
        entered.set()
        await resume.wait()

    with patch.object(manager._collection, "async_delete_item", side_effect=pause):
        task = asyncio.create_task(manager.async_clear())
        await asyncio.wait_for(entered.wait(), 5)
        task.cancel()
        resume.set()
        with pytest.raises(asyncio.CancelledError):
            await task
    restarted = ScheduleSync(hass, "test_entry")
    await restarted.async_setup()
    assert manager._collection.async_items() == []
    assert restarted._state["vehicles"]["VIN123456"]["schedules"] == {}


async def test_cancelled_sync_waiting_for_lock_never_starts(hass, manager):
    async with manager._lock:
        task = asyncio.create_task(manager.async_sync([_vehicle(schedules=[_car_schedule()])]))
        await asyncio.sleep(0)
        task.cancel()
        with pytest.raises(asyncio.CancelledError):
            await task
    assert manager._collection.async_items() == []


async def test_reload_clear_waits_for_old_sync_and_reads_new_journal(hass, manager):
    reloaded = ScheduleSync(hass, "test_entry")
    await reloaded.async_setup()
    assert reloaded._lock is manager._lock
    collection = manager._collection
    create = collection.async_create_item
    created = asyncio.Event()
    resume = asyncio.Event()

    async def pause_create(data):
        item = await create(data)
        created.set()
        await resume.wait()
        return item

    with patch.object(collection, "async_create_item", side_effect=pause_create):
        old_task = asyncio.create_task(
            manager.async_sync([_vehicle(schedules=[_car_schedule()])])
        )
        await asyncio.wait_for(created.wait(), 5)
        old_task.cancel()
        clear_task = asyncio.create_task(reloaded.async_clear())
        await asyncio.sleep(0)
        assert not clear_task.done()
        resume.set()
        with pytest.raises(asyncio.CancelledError):
            await old_task
        await clear_task

    assert collection.async_items() == []
    assert reloaded._state["vehicles"]["VIN123456"]["schedules"] == {}
    saved = await Store(
        hass, STORAGE_VERSION, "schedule", minor_version=STORAGE_VERSION_MINOR
    ).async_load()
    assert saved["items"] == []


def test_entry_locks_are_scoped_to_hass_and_entry_id(hass):
    assert ScheduleSync(hass, "one")._lock is ScheduleSync(hass, "one")._lock
    assert ScheduleSync(hass, "one")._lock is not ScheduleSync(hass, "two")._lock
