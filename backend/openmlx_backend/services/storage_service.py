"""Storage service for managing settings, prompts, and exports."""

import json
from typing import List, Dict, Any, Optional
from datetime import datetime

from openmlx_backend.config import Config
from openmlx_backend.models import Settings, PromptTemplate


class StorageService:
    """Service for managing persistent storage (settings, prompts, exports)."""

    def __init__(self):
        """Initialize StorageService."""
        self._settings_path = Config.get_settings_path()
        self._prompts_path = Config.get_prompts_path()

    def _ensure_directory(self, path) -> None:
        """Ensure directory exists.

        Args:
            path: File path.
        """
        path.parent.mkdir(parents=True, exist_ok=True)

    def load_settings(self) -> Settings:
        """Load settings from file.

        Returns:
            Settings: Settings object with defaults if file doesn't exist.
        """
        if self._settings_path.exists():
            with open(self._settings_path, "r") as f:
                data = json.load(f)
                return Settings(**data)
        return Settings()

    def save_settings(self, settings: Settings) -> None:
        """Save settings to file.

        Args:
            settings: Settings object to save.
        """
        self._ensure_directory(self._settings_path)
        with open(self._settings_path, "w") as f:
            json.dump(settings.model_dump(), f, indent=2)

    def load_prompts(self) -> List[PromptTemplate]:
        """Load prompt templates from file.

        Returns:
            List[PromptTemplate]: List of prompt templates, empty list if file doesn't exist.
        """
        if self._prompts_path.exists():
            with open(self._prompts_path, "r") as f:
                data = json.load(f)
                if isinstance(data, list):
                    return [PromptTemplate(**prompt) for prompt in data]
        return []

    def save_prompts(self, prompts: List[PromptTemplate]) -> None:
        """Save prompt templates to file.

        Args:
            prompts: List of prompt templates to save.
        """
        self._ensure_directory(self._prompts_path)
        with open(self._prompts_path, "w") as f:
            json.dump(
                [prompt.model_dump() for prompt in prompts],
                f,
                indent=2,
            )

    def export_conversations_as_json(self, conversations: List[Dict[str, Any]]) -> str:
        """Export conversations as JSON string.

        Args:
            conversations: List of conversation dictionaries to export.

        Returns:
            str: JSON string of exported conversations.
        """
        export_data = {
            "version": "1.0",
            "exported_at": datetime.utcnow().isoformat(),
            "conversations": conversations,
        }
        return json.dumps(export_data, indent=2)
