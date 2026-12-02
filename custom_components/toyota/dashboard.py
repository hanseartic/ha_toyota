"""Serve the bundled Lovelace card."""

import logging
from pathlib import Path
from typing import TYPE_CHECKING
from urllib.parse import urlsplit

from homeassistant.components.http import StaticPathConfig
from homeassistant.components.lovelace.const import LOVELACE_DATA
from homeassistant.components.lovelace.resources import ResourceStorageCollection

if TYPE_CHECKING:
    from homeassistant.core import HomeAssistant

CARD_URL = "/toyota_static/toyota-charging-schedules-card.js"
CARD_PATH = Path(__file__).parent / "frontend" / "toyota-charging-schedules-card.js"
_LOGGER = logging.getLogger(__name__)


async def async_register_card(hass: HomeAssistant) -> None:
    """Expose the card and register it with storage-managed dashboards."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, str(CARD_PATH), cache_headers=False)]
    )
    await async_register_dashboard_resource(hass)


async def async_register_dashboard_resource(hass: HomeAssistant) -> None:
    """Register the card once without changing existing or YAML resources."""
    resources = hass.data[LOVELACE_DATA].resources
    await resources.async_get_info()
    existing = next(
        (
            resource
            for resource in resources.async_items()
            if (
                (url := urlsplit(resource["url"])).path == CARD_URL
                and not url.scheme
                and not url.netloc
            )
        ),
        None,
    )
    if existing is not None:
        if existing["type"] != "module":
            _LOGGER.warning(
                "Toyota dashboard resource %s must have type module", CARD_URL
            )
        return
    if not isinstance(resources, ResourceStorageCollection):
        _LOGGER.warning(
            "Add %s as a module to your YAML-managed Lovelace resources", CARD_URL
        )
        return
    await resources.async_create_item({"url": CARD_URL, "res_type": "module"})
