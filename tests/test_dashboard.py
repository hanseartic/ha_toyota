"""Tests for the bundled dashboard resource."""

from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.setup import async_setup_component

from custom_components.toyota.dashboard import (
    CARD_PATH,
    CARD_URL,
    async_register_dashboard_resource,
)


async def test_card_resource_served_by_integration(hass, hass_client_no_auth):
    """Setting up the integration exposes only the intended JavaScript file."""
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, "toyota", {})

    client = await hass_client_no_auth()
    response = await client.get(CARD_URL)

    assert response.status == 200
    assert await response.text() == CARD_PATH.read_text(encoding="utf-8")
    assert (await client.get("/toyota_static/manifest.json")).status == 404

    resources = hass.data[LOVELACE_DATA].resources
    matches = [item for item in resources.async_items() if item["url"] == CARD_URL]
    assert len(matches) == 1
    assert matches[0]["type"] == "module"


async def test_resource_registration_preserves_existing_entries(hass):
    """Re-registration does not duplicate or modify an existing card resource."""
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data[LOVELACE_DATA].resources
    existing = await resources.async_create_item(
        {"url": f"{CARD_URL}?v=custom", "res_type": "module"}
    )

    await async_register_dashboard_resource(hass)
    await async_register_dashboard_resource(hass)

    assert resources.async_items() == [existing]


async def test_non_module_resource_is_reported_without_changes(hass, caplog):
    """An existing incorrect resource type is reported rather than overwritten."""
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data[LOVELACE_DATA].resources
    existing = await resources.async_create_item({"url": CARD_URL, "res_type": "css"})

    await async_register_dashboard_resource(hass)

    assert resources.async_items() == [existing]
    assert "must have type module" in caplog.text


async def test_external_url_does_not_replace_local_resource(hass):
    """A resource on another host does not count as the bundled card."""
    assert await async_setup_component(hass, "lovelace", {})
    resources = hass.data[LOVELACE_DATA].resources
    external = await resources.async_create_item(
        {"url": f"https://example.com{CARD_URL}", "res_type": "module"}
    )

    await async_register_dashboard_resource(hass)
    await async_register_dashboard_resource(hass)

    items = resources.async_items()
    assert external in items
    assert len([item for item in items if item["url"] == CARD_URL]) == 1


async def test_yaml_resources_are_not_modified(hass, caplog):
    """YAML-managed resources require manual registration."""
    assert await async_setup_component(
        hass,
        "lovelace",
        {"lovelace": {"resource_mode": "yaml", "resources": []}},
    )
    await async_register_dashboard_resource(hass)

    assert hass.data[LOVELACE_DATA].resources.async_items() == []
    assert "YAML-managed Lovelace resources" in caplog.text


async def test_yaml_existing_card_does_not_warn(hass, caplog):
    """A manually configured YAML resource is recognized."""
    assert await async_setup_component(
        hass,
        "lovelace",
        {
            "lovelace": {
                "resource_mode": "yaml",
                "resources": [{"url": CARD_URL, "type": "module"}],
            }
        },
    )
    await async_register_dashboard_resource(hass)

    assert "YAML-managed Lovelace resources" not in caplog.text
