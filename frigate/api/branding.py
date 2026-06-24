"""Custom branding apis for white-labeling the UI."""

import json
import logging
import os
from typing import Any

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from frigate.api.auth import allow_public, require_role
from frigate.api.defs.tags import Tags
from frigate.const import CONFIG_DIR

logger = logging.getLogger(__name__)

router = APIRouter(tags=[Tags.app])

BRANDING_FILE = os.path.join(CONFIG_DIR, "branding.json")


class BrandingBody(BaseModel):
    app_name: str | None = Field(default=None, max_length=64)
    logo_url: str | None = Field(default=None, max_length=2048)
    favicon_url: str | None = Field(default=None, max_length=2048)


def _read_branding() -> dict[str, Any]:
    try:
        with open(BRANDING_FILE, "r") as f:
            data = json.load(f)
    except FileNotFoundError:
        return {"app_name": None, "logo_url": None, "favicon_url": None}
    except (OSError, json.JSONDecodeError):
        logger.exception("Failed to read branding config")
        return {"app_name": None, "logo_url": None, "favicon_url": None}

    return {
        "app_name": data.get("app_name") or None,
        "logo_url": data.get("logo_url") or None,
        "favicon_url": data.get("favicon_url") or None,
    }


@router.get(
    "/branding",
    dependencies=[Depends(allow_public())],
    summary="Get custom branding",
    description="Returns the configured app name and logo/favicon URLs used to white-label the UI",
)
def get_branding():
    return JSONResponse(content=_read_branding(), status_code=200)


@router.put(
    "/branding",
    dependencies=[Depends(require_role(["admin"]))],
    summary="Update custom branding",
    description="Sets the app name and logo/favicon URLs used to white-label the UI. Admin only",
)
def set_branding(body: BrandingBody):
    payload = {
        "app_name": (body.app_name or "").strip() or None,
        "logo_url": (body.logo_url or "").strip() or None,
        "favicon_url": (body.favicon_url or "").strip() or None,
    }

    for key in ("logo_url", "favicon_url"):
        value = payload[key]
        if value is None:
            continue
        if not (value.startswith("http://") or value.startswith("https://")):
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Logo and favicon URLs must start with http:// or https://",
                },
                status_code=400,
            )

    try:
        os.makedirs(CONFIG_DIR, exist_ok=True)
        with open(BRANDING_FILE, "w") as f:
            json.dump(payload, f, indent=2)
    except OSError:
        logger.exception("Failed to write branding config")
        return JSONResponse(
            content={"success": False, "message": "Failed to save branding"},
            status_code=500,
        )

    return JSONResponse(
        content={"success": True, "message": "Branding updated", **payload},
        status_code=200,
    )
