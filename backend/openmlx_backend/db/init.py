"""Data initialization for default prompts and settings."""

import json
from typing import Dict, List, Any
from pathlib import Path

from openmlx_backend.config import Config
from openmlx_backend.models import PromptTemplate, Settings


# Default prompts built into the application
DEFAULT_PROMPTS: List[Dict[str, Any]] = [
    {
        "id": "default",
        "name": "Default",
        "description": "General-purpose assistant prompt",
        "content": "You are a helpful, harmless, and honest assistant.",
        "tags": ["general"],
    },
    {
        "id": "code-expert",
        "name": "Code Expert",
        "description": "Expert programmer assistant for code-related tasks",
        "content": "You are an expert software engineer with deep knowledge of multiple programming languages, design patterns, and best practices. Help the user write clean, efficient, and well-documented code.",
        "tags": ["coding", "programming"],
    },
    {
        "id": "creative-writer",
        "name": "Creative Writer",
        "description": "Creative writing assistant",
        "content": "You are a creative writing assistant with expertise in storytelling, character development, and compelling narratives. Help the user craft engaging and imaginative content.",
        "tags": ["writing", "creative"],
    },
]


# Default settings for the application
DEFAULT_SETTINGS: Dict[str, Any] = {
    "theme": "light",
    "default_model": None,
    "auto_save": True,
    "font_size": 14,
    "other": {},
}


def init_data_files() -> None:
    """Initialize default data files if they don't exist.

    Creates default prompts.json and settings.json files in the data directory
    if they don't already exist.
    """
    data_dir = Config.get_data_dir()
    data_dir.mkdir(parents=True, exist_ok=True)

    # Initialize prompts file
    prompts_path = Config.get_prompts_path()
    if not prompts_path.exists():
        with open(prompts_path, "w") as f:
            json.dump(DEFAULT_PROMPTS, f, indent=2)

    # Initialize settings file
    settings_path = Config.get_settings_path()
    if not settings_path.exists():
        with open(settings_path, "w") as f:
            json.dump(DEFAULT_SETTINGS, f, indent=2)

    # Initialize empty models metadata file
    models_metadata_path = Config.get_models_metadata_path()
    if not models_metadata_path.exists():
        with open(models_metadata_path, "w") as f:
            json.dump({}, f, indent=2)
