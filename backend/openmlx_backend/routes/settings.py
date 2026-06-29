"""Settings routes for managing application settings."""

from typing import Any, Dict, Optional
from fastapi import APIRouter
from pydantic import BaseModel

from openmlx_backend.models import Settings
from openmlx_backend.services.storage_service import StorageService

router = APIRouter(prefix="/settings", tags=["settings"])


class UpdateSettingsRequest(BaseModel):
    """Request model for updating settings."""

    theme: Optional[str] = None
    default_model: Optional[str] = None
    auto_save: Optional[bool] = None
    font_size: Optional[int] = None
    other: Optional[Dict[str, Any]] = None


@router.get("", response_model=Settings)
async def get_settings() -> Settings:
    """Get current application settings.

    Returns:
        Settings: Current application settings.
    """
    storage_service = StorageService()
    return storage_service.load_settings()


@router.post("", response_model=Settings)
async def update_settings(request: UpdateSettingsRequest) -> Settings:
    """Update application settings.

    Args:
        request: UpdateSettingsRequest with settings to update.

    Returns:
        Settings: Updated settings.
    """
    storage_service = StorageService()

    # Load current settings
    current_settings = storage_service.load_settings()

    # Update fields if provided
    if request.theme is not None:
        current_settings.theme = request.theme
    if request.default_model is not None:
        current_settings.default_model = request.default_model
    if request.auto_save is not None:
        current_settings.auto_save = request.auto_save
    if request.font_size is not None:
        current_settings.font_size = request.font_size
    if request.other is not None:
        current_settings.other.update(request.other)

    # Save updated settings
    storage_service.save_settings(current_settings)

    return current_settings
