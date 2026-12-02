"""Tests for the charging schedule synchronization lifecycle."""

from datetime import UTC, datetime
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, patch

from custom_components.toyota import async_remove_entry
from custom_components.toyota.const import CONF_SYNC_CHARGING_SCHEDULES
from custom_components.toyota.schedule_sync_lifecycle import (
    async_prepare_schedule_sync,
    async_start_schedule_sync,
)


async def test_disabled_option_clears_owned_helpers_before_coordinator_setup(hass):
    sync = SimpleNamespace(async_setup=AsyncMock(), async_clear=AsyncMock())
    entry = SimpleNamespace(entry_id="entry", options={})
    with patch(
        "custom_components.toyota.schedule_sync_lifecycle.ScheduleSync",
        return_value=sync,
    ):
        assert await async_prepare_schedule_sync(hass, entry) is sync
    sync.async_setup.assert_awaited_once()
    sync.async_clear.assert_awaited_once()


async def test_coordinator_updates_synchronize_and_unload_stops(hass):
    sync = SimpleNamespace(async_sync=AsyncMock())
    unload = []
    entry = SimpleNamespace(
        options={CONF_SYNC_CHARGING_SCHEDULES: True},
        async_on_unload=unload.append,
    )
    unsubscribe = Mock()
    coordinator = SimpleNamespace(
        data=[{"data": "first"}],
        last_update_success=True,
        async_add_listener=Mock(return_value=unsubscribe),
    )
    await async_start_schedule_sync(hass, entry, coordinator, sync)
    sync.async_sync.assert_awaited_once_with(coordinator.data)
    notify = coordinator.async_add_listener.call_args.args[0]
    coordinator.data = [{"data": "second"}]
    notify()
    await hass.async_block_till_done()
    assert sync.async_sync.await_count == 2
    coordinator.last_update_success = False
    notify()
    await hass.async_block_till_done()
    assert sync.async_sync.await_count == 2
    unload[0]()
    unsubscribe.assert_called_once()


async def test_option_disabled_blocks_queued_sync(hass):
    sync = SimpleNamespace(async_sync=AsyncMock())
    entry = SimpleNamespace(
        options={CONF_SYNC_CHARGING_SCHEDULES: True},
        async_on_unload=Mock(),
    )
    coordinator = SimpleNamespace(
        data=[],
        last_update_success=True,
        async_add_listener=Mock(return_value=Mock()),
    )
    await async_start_schedule_sync(hass, entry, coordinator, sync)
    entry.options = {CONF_SYNC_CHARGING_SCHEDULES: False}
    coordinator.async_add_listener.call_args.args[0]()
    await hass.async_block_till_done()
    sync.async_sync.assert_awaited_once()


async def test_real_helper_lifecycle_and_entry_removal(hass):
    """Real helper entities are created, updated, and removed on entry removal."""
    schedule = SimpleNamespace(
        id=1,
        enabled=False,
        type="startOnly",
        start_time=SimpleNamespace(hour=22, minute=0),
        end_time=None,
        days=SimpleNamespace(mon=1, tue=0, wed=0, thu=0, fri=0, sat=0, sun=0),
    )
    vehicle = SimpleNamespace(
        vin="TESTVIN123",
        alias="Test car",
        electric_status=SimpleNamespace(charging_schedules=[schedule]),
    )
    entry = SimpleNamespace(
        entry_id="test_lifecycle",
        options={CONF_SYNC_CHARGING_SCHEDULES: True},
        async_on_unload=Mock(),
    )
    coordinator = SimpleNamespace(
        data=[
            {
                "data": vehicle,
                "last_successful_fetch": datetime.now(UTC),
                "is_cached": False,
                "is_schedule_fresh": True,
            }
        ],
        last_update_success=True,
        async_add_listener=Mock(return_value=Mock()),
    )
    manager = await async_prepare_schedule_sync(hass, entry)
    await async_start_schedule_sync(hass, entry, coordinator, manager)
    items = manager._collection.async_items()
    assert len(items) == 1
    assert items[0]["monday"][0]["data"] == {
        "start_only": True,
        "disabled": True,
    }
    entry.async_on_unload.call_args.args[0]()
    await async_remove_entry(hass, entry)
    assert manager._collection.async_items() == []
    await hass.async_block_till_done()
