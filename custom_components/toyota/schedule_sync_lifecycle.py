"""Manage schedule synchronization alongside a Toyota config entry."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

from .const import (
    CONF_SYNC_CHARGING_SCHEDULES,
    DEFAULT_SYNC_CHARGING_SCHEDULES,
)
from .schedule_sync import ScheduleSync

if TYPE_CHECKING:
    import asyncio

    from homeassistant.config_entries import ConfigEntry
    from homeassistant.core import HomeAssistant
    from homeassistant.helpers.update_coordinator import DataUpdateCoordinator

    from . import VehicleData

_LOGGER = logging.getLogger(__name__)


async def async_prepare_schedule_sync(
    hass: HomeAssistant, entry: ConfigEntry
) -> ScheduleSync:
    """Load ownership records and remove helpers if the option is disabled."""
    sync = ScheduleSync(hass, entry.entry_id)
    await sync.async_setup()
    if not entry.options.get(
        CONF_SYNC_CHARGING_SCHEDULES, DEFAULT_SYNC_CHARGING_SCHEDULES
    ):
        await sync.async_clear()
    return sync


async def async_start_schedule_sync(
    hass: HomeAssistant,
    entry: ConfigEntry,
    coordinator: DataUpdateCoordinator[list[VehicleData]],
    sync: ScheduleSync,
) -> None:
    """Keep helpers synchronized with successful coordinator updates."""
    if not entry.options.get(
        CONF_SYNC_CHARGING_SCHEDULES, DEFAULT_SYNC_CHARGING_SCHEDULES
    ):
        return

    tasks: set[asyncio.Task] = set()
    active = True

    async def synchronize() -> None:
        if (
            active
            and entry.options.get(
                CONF_SYNC_CHARGING_SCHEDULES, DEFAULT_SYNC_CHARGING_SCHEDULES
            )
            and coordinator.last_update_success
            and coordinator.data is not None
        ):
            await sync.async_sync(coordinator.data)

    def request_sync() -> None:
        task = hass.async_create_task(synchronize())
        tasks.add(task)

        def finished(completed: asyncio.Task) -> None:
            tasks.discard(completed)
            if not completed.cancelled() and (error := completed.exception()):
                _LOGGER.error(
                    "Charging schedule synchronization failed", exc_info=error
                )

        task.add_done_callback(finished)

    remove_listener = coordinator.async_add_listener(request_sync)

    def stop() -> None:
        nonlocal active
        active = False
        remove_listener()
        for task in tuple(tasks):
            task.cancel()

    entry.async_on_unload(stop)
    await synchronize()
