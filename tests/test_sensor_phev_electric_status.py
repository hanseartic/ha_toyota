"""Regression tests for ha_toyota#434.

Plug-in hybrids (`type == "plug_in_hybrid"`) can report the same
`electric_status` data as full EVs (battery level/range, charging status,
remaining charge time) whenever `econnect_vehicle_status_capable` is
missing/false. The battery/charging sensor capability checks only fell back
to `v.type == "electric"`, so PHEVs never got these entities even though
valid data was available.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from unittest.mock import Mock

from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.toyota.const import DOMAIN
from custom_components.toyota.sensor import create_sensor_configurations

_ELECTRIC_STATUS_SENSOR_KEYS = (
    "battery_level",
    "battery_range",
    "battery_range_ac",
    "charging_status",
    "charging_schedules",
    "next_scheduled_charging_start",
    "remaining_charge_time",
)


class _Vehicle:
    """Minimal vehicle stub matching the fields sensor.py reads."""

    def __init__(
        self,
        *,
        type_: str,
        econnect_vehicle_status_capable: bool = False,
    ) -> None:
        self.type = type_
        self._vehicle_info = SimpleNamespace(
            extended_capabilities=SimpleNamespace(
                econnect_vehicle_status_capable=econnect_vehicle_status_capable,
            ),
        )


def _capability_check(key: str):
    configs = create_sensor_configurations(metric_values=True)
    return next(c for c in configs if c["description"].key == key)["capability_check"]


def test_electric_status_sensors_shown_for_plug_in_hybrid_without_flag():
    vehicle = _Vehicle(type_="plug_in_hybrid", econnect_vehicle_status_capable=False)

    for key in _ELECTRIC_STATUS_SENSOR_KEYS:
        assert _capability_check(key)(vehicle) is True, key


def test_electric_status_sensors_still_shown_for_electric_without_flag():
    vehicle = _Vehicle(type_="electric", econnect_vehicle_status_capable=False)

    for key in _ELECTRIC_STATUS_SENSOR_KEYS:
        assert _capability_check(key)(vehicle) is True, key


def test_electric_status_sensors_hidden_for_fuel_only_without_flag():
    vehicle = _Vehicle(type_="fuel_only", econnect_vehicle_status_capable=False)

    for key in _ELECTRIC_STATUS_SENSOR_KEYS:
        assert _capability_check(key)(vehicle) is False, key


def test_electric_status_sensors_shown_for_full_hybrid_when_flag_is_true():
    vehicle = _Vehicle(type_="full_hybrid", econnect_vehicle_status_capable=True)

    for key in _ELECTRIC_STATUS_SENSOR_KEYS:
        assert _capability_check(key)(vehicle) is True, key


def test_charging_schedule_sensor_formats_all_reported_schedules():
    from custom_components.toyota.sensor import CHARGING_SCHEDULES_ENTITY_DESCRIPTION

    schedule = SimpleNamespace(
        id=3,
        enabled=True,
        type="startEnd",
        start_time=SimpleNamespace(hour=22, minute=15),
        end_time=SimpleNamespace(hour=6, minute=45),
        days=SimpleNamespace(mon=1, tue=0, wed=1, thu=0, fri=0, sat=1, sun=0),
    )
    vehicle = SimpleNamespace(
        electric_status=SimpleNamespace(charging_schedules=[schedule])
    )

    assert CHARGING_SCHEDULES_ENTITY_DESCRIPTION.value_fn(vehicle) == 1
    assert CHARGING_SCHEDULES_ENTITY_DESCRIPTION.attributes_fn(vehicle) == {
        "schedules": [
            {
                "id": 3,
                "enabled": True,
                "type": "startEnd",
                "start_time": "22:15",
                "end_time": "06:45",
                "days": ["mon", "wed", "sat"],
            }
        ]
    }


def test_charging_schedule_sensor_distinguishes_empty_from_missing():
    from custom_components.toyota.sensor import CHARGING_SCHEDULES_ENTITY_DESCRIPTION

    empty_vehicle = SimpleNamespace(
        electric_status=SimpleNamespace(charging_schedules=[])
    )
    missing_vehicle = SimpleNamespace(electric_status=None)

    assert CHARGING_SCHEDULES_ENTITY_DESCRIPTION.value_fn(empty_vehicle) == 0
    assert CHARGING_SCHEDULES_ENTITY_DESCRIPTION.attributes_fn(empty_vehicle) == {
        "schedules": []
    }
    assert CHARGING_SCHEDULES_ENTITY_DESCRIPTION.value_fn(missing_vehicle) is None
    assert CHARGING_SCHEDULES_ENTITY_DESCRIPTION.attributes_fn(missing_vehicle) is None


def test_schedule_sensor_fetch_marker_advances_only_for_fresh_schedule_data(hass):
    from custom_components.toyota.sensor import (
        CHARGING_SCHEDULES_ENTITY_DESCRIPTION,
        ToyotaSensor,
    )

    entry = MockConfigEntry(domain=DOMAIN, entry_id="sensor-marker")
    entry.add_to_hass(hass)
    vehicle = SimpleNamespace(
        vin="VIN1",
        alias="Car",
        _vehicle_info=SimpleNamespace(brand="T", car_model_name="Test"),
        electric_status=SimpleNamespace(charging_schedules=[]),
    )
    now = datetime.now(UTC)
    data = {
        "data": vehicle,
        "statistics": None,
        "metric_values": True,
        "is_cached": False,
        "is_schedule_fresh": True,
        "last_successful_fetch": now,
    }
    coordinator = DataUpdateCoordinator(hass, Mock(), name="test", config_entry=entry)
    coordinator.data = [data]
    sensor = ToyotaSensor(
        coordinator, entry.entry_id, 0, CHARGING_SCHEDULES_ENTITY_DESCRIPTION, None, None
    )
    assert sensor.extra_state_attributes["last_successful_fetch"] == now
    coordinator.data = [
        data | {"is_schedule_fresh": False, "last_successful_fetch": now + timedelta(minutes=1)}
    ]
    assert sensor.extra_state_attributes["last_successful_fetch"] == now
    coordinator.data = [
        data | {"is_cached": True, "last_successful_fetch": now + timedelta(minutes=2)}
    ]
    assert sensor.extra_state_attributes["last_successful_fetch"] == now
    coordinator.data = [data | {"last_successful_fetch": now + timedelta(minutes=3)}]
    assert sensor.extra_state_attributes["last_successful_fetch"] == now + timedelta(minutes=3)
