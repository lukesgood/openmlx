"""Configuration module for OpenMLX backend."""

import os
import sys
from pathlib import Path


class Config:
    """Backend configuration class with methods for getting application paths and settings."""

    # Backend configuration constants
    BACKEND_HOST = "127.0.0.1"
    BACKEND_PORT = 5000
    API_PREFIX = "/api"

    @staticmethod
    def _get_data_dir_path() -> Path:
        """Get the platform-aware data directory path."""
        if sys.platform == "darwin":
            # macOS
            base_path = Path.home() / "Library" / "Application Support" / "OpenMLX"
        elif sys.platform == "linux":
            # Linux
            base_path = Path.home() / ".config" / "openmlx"
        elif sys.platform == "win32":
            # Windows
            appdata = os.getenv("APPDATA", str(Path.home()))
            base_path = Path(appdata) / "OpenMLX"
        else:
            # Fallback for unknown platforms
            base_path = Path.home() / ".openmlx"

        return base_path

    @classmethod
    def get_data_dir(cls) -> Path:
        """Get the main data directory."""
        return cls._get_data_dir_path()

    @classmethod
    def get_models_dir(cls) -> Path:
        """Get the models directory."""
        return cls._get_data_dir_path() / "models"

    @classmethod
    def get_conversations_db_path(cls) -> Path:
        """Get the conversations database path."""
        return cls._get_data_dir_path() / "conversations.db"

    @classmethod
    def get_prompts_path(cls) -> Path:
        """Get the prompts file path."""
        return cls._get_data_dir_path() / "prompts.json"

    @classmethod
    def get_settings_path(cls) -> Path:
        """Get the settings file path."""
        return cls._get_data_dir_path() / "settings.json"

    @classmethod
    def get_models_metadata_path(cls) -> Path:
        """Get the models metadata file path."""
        return cls._get_data_dir_path() / "models_metadata.json"
