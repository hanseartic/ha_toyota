"""Synchronize vehicle charging schedules to Home Assistant schedule helpers."""

from __future__ import annotations

import asyncio
import logging
import re
from datetime import datetime
from typing import TYPE_CHECKING, Any
from uuid import uuid4

from homeassistant.components.schedule import ScheduleStorageCollection
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.collection import CHANGE_REMOVED
from homeassistant.helpers.storage import Store
from homeassistant.setup import async_setup_component
from homeassistant.util import slugify

if TYPE_CHECKING:
    from collections.abc import Coroutine, Mapping

    from homeassistant.core import HomeAssistant

    from . import VehicleData

_LOGGER = logging.getLogger(__name__)
_DAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
_CAR_DAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
_MIDNIGHT = "00:00:00"
_END_OF_DAY = "24:00:00"


async def _finish_on_cancel(operation: Coroutine[Any, Any, None]) -> None:
    """Keep the caller's lock until a started storage operation finishes."""
    task = asyncio.create_task(operation)
    try:
        await asyncio.shield(task)
    except asyncio.CancelledError:
        while not task.done():
            try:
                await asyncio.shield(task)
            except asyncio.CancelledError:
                continue
            except Exception:  # noqa: BLE001
                break
        if not task.cancelled() and (error := task.exception()) is not None:
            _LOGGER.error(  # noqa: TRY400
                "Schedule operation failed during cancellation", exc_info=error
            )
        raise


def _schedule_ranges(  # noqa: C901
    schedule: Mapping[str, Any],
) -> dict[str, list[dict[str, Any]]]:
    """Convert a sensor schedule to HA's per-day, non-overlapping ranges."""
    schedule_type = schedule["type"]
    start = schedule["start_time"]
    end = schedule["end_time"]
    if not isinstance(schedule["enabled"], bool):
        msg = "Charging schedule enabled must be a boolean"
        raise ValueError(msg)  # noqa: TRY004
    if not isinstance(start, str) or not re.fullmatch(
        r"(?:[01]\d|2[0-3]):[0-5]\d", start
    ):
        msg = "Invalid charging schedule start time"
        raise ValueError(msg)
    if schedule_type not in ("startOnly", "startEnd"):
        msg = f"Unsupported charging schedule type: {schedule_type}"
        raise ValueError(msg)
    if schedule_type == "startEnd" and (
        not isinstance(end, str)
        or not re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", end)
        or end == start
    ):
        msg = "Charging schedule end time is missing or equals its start"
        raise ValueError(msg)
    days = schedule["days"]
    if not isinstance(days, list) or len(set(days)) != len(days):
        msg = "Invalid charging schedule weekdays"
        raise ValueError(msg)
    data = {
        "start_only": schedule_type == "startOnly",
        "disabled": not schedule["enabled"],
    }
    start = f"{start}:00"
    end = start if schedule_type == "startOnly" else f"{end}:00"
    ranges: dict[str, list[dict[str, Any]]] = {day: [] for day in _DAYS}

    def add(day: str, beginning: str, ending: str) -> None:
        if beginning != ending:
            ranges[day].append({"from": beginning, "to": ending, "data": data.copy()})

    for day in days:
        index = _CAR_DAYS.index(day)
        if end > start:
            add(_DAYS[index], start, end)
        else:
            add(_DAYS[index], start, _END_OF_DAY)
            add(_DAYS[(index + 1) % 7], _MIDNIGHT, end)
    for blocks in ranges.values():
        blocks.sort(key=lambda block: block["from"])
    return ranges


class ScheduleSync:
    """Mirror fresh Toyota schedules into individually owned native helpers."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        """Create a manager for one config entry."""
        self._hass = hass
        self._store: Store[dict[str, Any]] = Store(
            hass, 1, f"toyota.schedule_sync.{entry_id}", atomic_writes=True
        )
        self._lock = hass.data.setdefault("toyota_schedule_sync_locks", {}).setdefault(
            entry_id, asyncio.Lock()
        )
        self._state: dict[str, Any] | None = None
        self._collection: ScheduleStorageCollection | None = None
        self._removed: set[str] = hass.data.setdefault(
            "toyota_schedule_sync_removed", set()
        )

    async def async_setup(self) -> None:
        """Load the journal, starting schedules only if owned helpers exist."""
        async with self._lock:
            await _finish_on_cancel(self._setup())

    async def _setup(self) -> None:
        # Multiple managers for the same entry share a lock, but not a Store.
        self._state = await self._store.async_load() or {"vehicles": {}}
        if any(vehicle["schedules"] for vehicle in self._state["vehicles"].values()):
            await self._setup_collection()

    async def _setup_collection(self) -> None:
        """Obtain the live collection when synchronization or cleanup needs it."""
        if self._collection is None:
            if not await async_setup_component(self._hass, "schedule", {}):
                msg = "Unable to set up Home Assistant schedules"
                raise RuntimeError(msg)
            try:
                collection = self._hass.data["websocket_api"]["schedule/list"][
                    0
                ].__self__.storage_collection
            except (KeyError, IndexError, AttributeError, TypeError) as err:
                msg = "Unsupported Home Assistant schedule API"
                raise RuntimeError(msg) from err
            if not isinstance(collection, ScheduleStorageCollection):
                msg = "Unsupported Home Assistant schedule collection"
                raise RuntimeError(msg)
            observer_lock = self._hass.data.setdefault(
                "toyota_schedule_sync_observer_lock", asyncio.Lock()
            )
            async with observer_lock:
                if self._hass.data.get("toyota_schedule_sync_observing"):
                    self._collection = collection
                    return
                removed_store: Store[list[str]] = Store(
                    self._hass, 1, "toyota.schedule_sync.removed", atomic_writes=True
                )
                persisted_removed = set(await removed_store.async_load() or [])
                self._removed.update(persisted_removed)

                async def observe(change_type: str, item_id: str, _item: Any) -> None:  # noqa: ANN401
                    # HA restores registry IDs when a deleted unique ID is reused.
                    if change_type == CHANGE_REMOVED and re.fullmatch(
                        r"toyota_.*_[0-9a-f]{32}(?:_\d+)?", item_id
                    ):
                        self._removed.add(item_id)
                        async with observer_lock:
                            # Do not persist a tombstone ahead of HA's deletion:
                            # a crash must not revive an unowned old helper.
                            await collection.store.async_save(
                                collection._data_to_save()  # noqa: SLF001
                            )
                            persisted_removed.add(item_id)
                            await removed_store.async_save(sorted(persisted_removed))

                collection.async_add_listener(observe)
                self._hass.data["toyota_schedule_sync_observing"] = True
            self._collection = collection

    async def _save(self) -> None:
        await self._store.async_save(self._state)

    async def _save_collection(self) -> None:
        # HA normally delays collection writes. Flush before retiring a journal
        # entry so a crash cannot resurrect an untracked helper.
        assert self._collection is not None  # noqa: S101
        await self._collection.store.async_save(self._collection._data_to_save())  # noqa: SLF001

    def _registry_entry(self, item_id: str) -> er.RegistryEntry | None:
        registry = er.async_get(self._hass)
        entity_id = registry.async_get_entity_id("schedule", "schedule", item_id)
        return registry.async_get(entity_id) if entity_id else None

    def _find(self, record: dict[str, Any]) -> dict[str, Any] | None:
        """Find a helper by registry identity, or its pending creation marker."""
        assert self._collection is not None  # noqa: S101
        registry_id = record.get("registry_id")
        matches = [
            item
            for item in self._collection.async_items()
            if item["id"] not in self._removed
            and (
                (
                    item["id"] == record.get("id")
                    and registry_id
                    and (entry := self._registry_entry(item["id"])) is not None
                    and entry.id == registry_id
                )
                or (
                    not registry_id
                    and item.get("name") == record.get("name")
                    and (record.get("id") is None or item["id"] == record["id"])
                )
            )
        ]
        return matches[0] if len(matches) == 1 else None

    async def _claim(self, record: dict[str, Any], item: dict[str, Any]) -> None:
        """Persist the registry identity before replacing the pending marker."""
        entry = self._registry_entry(item["id"])
        if entry is None:
            msg = "Schedule helper has no entity registry entry"
            raise RuntimeError(msg)
        registry = er.async_get(self._hass)
        # A newly registered entry is normally saved after a delay.
        await registry._store.async_save(registry._data_to_save())  # noqa: SLF001
        record["id"] = item["id"]
        record["registry_id"] = entry.id
        await self._save()

    async def _remove(self, records: dict[str, Any], key: str) -> None:
        assert self._collection is not None  # noqa: S101
        item = self._find(records[key])
        if item is not None:
            await self._collection.async_delete_item(item["id"])
        await self._save_collection()
        del records[key]
        await self._save()

    async def async_clear(self) -> None:
        """Remove only journaled helpers, including after an HA restart."""
        async with self._lock:
            await _finish_on_cancel(self._clear())

    async def _clear(self) -> None:
        try:
            await self._setup()
            assert self._state is not None  # noqa: S101
            for vehicle in self._state["vehicles"].values():
                records = vehicle["schedules"]
                for key in list(records):
                    try:
                        await self._remove(records, key)
                    except Exception:
                        _LOGGER.exception("Failed to remove a Toyota schedule helper")
        except Exception:
            _LOGGER.exception("Failed to clear Toyota schedule helpers")

    async def async_sync(self, data: list[VehicleData]) -> None:
        """Apply complete, fresh per-vehicle schedule snapshots."""
        async with self._lock:
            await _finish_on_cancel(self._sync(data))

    async def _sync(self, data: list[VehicleData]) -> None:
        try:
            await self._setup()
            await self._setup_collection()
        except Exception:
            _LOGGER.exception("Failed to initialize Toyota schedule synchronization")
            return
        for item in data:
            try:
                await self._sync_vehicle(item)
            except Exception:
                _LOGGER.exception("Failed to synchronize Toyota vehicle schedules")

    async def _sync_vehicle(self, item: VehicleData) -> None:  # noqa: C901, PLR0912, PLR0915
        assert self._state is not None  # noqa: S101
        assert self._collection is not None  # noqa: S101
        vehicle = item.get("data")
        fetched = item.get("last_successful_fetch")
        if (
            item.get("is_cached") is not False
            or item.get("is_schedule_fresh", True) is not True
            or not isinstance(fetched, datetime)
            or vehicle is None
            or not vehicle.vin
        ):
            return

        vehicles = self._state["vehicles"]
        state = vehicles.setdefault(vehicle.vin, {"schedules": {}, "fetched": None})
        if state["fetched"] is not None and fetched < datetime.fromisoformat(
            state["fetched"]
        ):
            return
        state["fetched"] = fetched.isoformat()
        await self._save()
        if (
            vehicle.electric_status is None
            or vehicle.electric_status.charging_schedules is None
        ):
            return

        snapshots: dict[str, dict[str, Any]] = {}
        for schedule in vehicle.electric_status.charging_schedules:
            if (
                isinstance(schedule.id, bool)
                or not isinstance(schedule.id, int)
                or schedule.id < 0
            ):
                msg = "Invalid charging schedule ID"
                raise ValueError(msg)
            key = str(schedule.id)
            if key in snapshots:
                msg = "Duplicate charging schedule ID"
                raise ValueError(msg)
            formatted = {
                "enabled": schedule.enabled,
                "type": schedule.type,
                "start_time": (
                    f"{schedule.start_time.hour:02d}:{schedule.start_time.minute:02d}"
                ),
                "end_time": (
                    None
                    if schedule.end_time is None
                    else f"{schedule.end_time.hour:02d}:{schedule.end_time.minute:02d}"
                ),
                "days": [day for day in _CAR_DAYS if getattr(schedule.days, day)],
            }
            snapshots[key] = _schedule_ranges(formatted)

        records = state["schedules"]

        for key, ranges in snapshots.items():
            alias = getattr(vehicle, "alias", None)
            display = alias.strip() if isinstance(alias, str) else ""
            friendly_name = (
                f"Toyota {display or vehicle.vin[-6:]} charging schedule {key}"
            )
            record = records.get(key)
            existing = self._find(record) if record is not None else None
            if existing is None:
                # The full random marker doubles as an ownership token. A
                # missing or renamed helper is never confused with a reused ID.
                for _ in range(10):
                    name = (
                        f"Toyota {vehicle.vin[-6:]} charging schedule {key} "
                        f"{uuid4().hex}"
                    )
                    if self._collection.id_manager.generate_id(
                        name
                    ) not in self._removed and all(
                        item["name"] != name for item in self._collection.async_items()
                    ):
                        break
                else:
                    msg = "Unable to allocate a unique schedule helper name"
                    raise RuntimeError(msg)
                record = {"name": name, "id": None, "friendly_name": friendly_name}
                records[key] = record
                await self._save()
            if existing is None:
                config = ScheduleStorageCollection.SCHEMA(
                    {"name": record["name"], **ranges}
                )
                existing = await self._collection.async_create_item(config)
                await self._save_collection()
            if not record.get("registry_id"):
                record.setdefault("friendly_name", friendly_name)
                await self._claim(record, existing)
            name = existing["name"]
            if name == record.get("name") and record.get("friendly_name"):
                name = record["friendly_name"]
                entry = self._registry_entry(existing["id"])
                registry = er.async_get(self._hass)
                if entry and entry.entity_id == f"schedule.{slugify(record['name'])}":
                    entity_id = registry.async_get_available_entity_id(
                        "schedule", slugify(name)
                    )
                    registry.async_update_entity(
                        entry.entity_id, new_entity_id=entity_id
                    )
            config = ScheduleStorageCollection.SCHEMA(
                {
                    **{k: v for k, v in existing.items() if k not in {*_DAYS, "id"}},
                    "name": name,
                    **ranges,
                }
            )
            if {k: v for k, v in existing.items() if k != "id"} != config:
                await self._collection.async_update_item(existing["id"], config)
                await self._save_collection()
        for key in set(records) - snapshots.keys():
            await self._remove(records, key)
