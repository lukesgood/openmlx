"""Model service for managing MLX models."""

import json
from typing import List, Dict, Any, Optional, AsyncGenerator
from pathlib import Path

from openmlx_backend.config import Config
from openmlx_backend.utils.errors import ModelNotFoundError
from openmlx_backend.models import ModelMetadata


class ModelService:
    """Service for managing MLX models."""

    def __init__(self):
        """Initialize ModelService."""
        self._models_metadata_path = Config.get_models_metadata_path()
        self._loaded_models: Dict[str, Any] = {}

    def _load_models_metadata(self) -> Dict[str, Any]:
        """Load models metadata from file.

        Returns:
            Dict[str, Any]: Models metadata dictionary.
        """
        if self._models_metadata_path.exists():
            with open(self._models_metadata_path, "r") as f:
                return json.load(f)
        return {}

    def _save_models_metadata(self, metadata: Dict[str, Any]) -> None:
        """Save models metadata to file.

        Args:
            metadata: Models metadata dictionary.
        """
        self._models_metadata_path.parent.mkdir(parents=True, exist_ok=True)
        with open(self._models_metadata_path, "w") as f:
            json.dump(metadata, f, indent=2)

    def list_local_models(self) -> List[ModelMetadata]:
        """List all local models.

        Returns:
            List[ModelMetadata]: List of local model metadata.
        """
        metadata = self._load_models_metadata()
        models = []
        for model_id, model_info in metadata.items():
            models.append(ModelMetadata(
                model_id=model_id,
                name=model_info.get("name", model_id),
                description=model_info.get("description"),
                size=model_info.get("size"),
                quantization=model_info.get("quantization"),
                downloaded=model_info.get("downloaded", False),
                path=model_info.get("path"),
            ))
        return models

    def get_model_metadata(self, model_id: str) -> ModelMetadata:
        """Get metadata for a specific model.

        Args:
            model_id: The model ID.

        Returns:
            ModelMetadata: Model metadata.

        Raises:
            ModelNotFoundError: If model not found.
        """
        metadata = self._load_models_metadata()
        if model_id not in metadata:
            raise ModelNotFoundError(f"Model {model_id} not found")

        model_info = metadata[model_id]
        return ModelMetadata(
            model_id=model_id,
            name=model_info.get("name", model_id),
            description=model_info.get("description"),
            size=model_info.get("size"),
            quantization=model_info.get("quantization"),
            downloaded=model_info.get("downloaded", False),
            path=model_info.get("path"),
        )

    def load_model(self, model_id: str) -> None:
        """Load a model into memory.

        Args:
            model_id: The model ID.

        Raises:
            ModelNotFoundError: If model not found.
        """
        # Verify model exists
        self.get_model_metadata(model_id)

        # Stub implementation: mark as loaded
        self._loaded_models[model_id] = {
            "loaded": True,
            "model_id": model_id,
        }

    def unload_model(self, model_id: str) -> None:
        """Unload a model from memory.

        Args:
            model_id: The model ID.
        """
        if model_id in self._loaded_models:
            del self._loaded_models[model_id]

    def get_loaded_models(self) -> List[str]:
        """Get list of loaded models.

        Returns:
            List[str]: List of loaded model IDs.
        """
        return list(self._loaded_models.keys())

    async def generate(self, model_id: str, prompt: str) -> AsyncGenerator[str, None]:
        """Generate text using a model (stub implementation).

        Args:
            model_id: The model ID.
            prompt: Input prompt.

        Yields:
            str: Generated text chunks.

        Raises:
            ModelNotFoundError: If model not found or not loaded.
        """
        if model_id not in self._loaded_models:
            raise ModelNotFoundError(f"Model {model_id} not loaded")

        # Stub implementation: yield a simple response
        yield "Generated response from model"

    async def download_model(self, model_id: str, model_name: str) -> None:
        """Download a model from remote source (stub implementation).

        Args:
            model_id: The model ID.
            model_name: The model name.
        """
        metadata = self._load_models_metadata()

        # Create entry for downloaded model
        metadata[model_id] = {
            "name": model_name,
            "description": f"Model: {model_name}",
            "downloaded": True,
            "path": str(Config.get_models_dir() / model_id),
        }

        self._save_models_metadata(metadata)

    def delete_model(self, model_id: str) -> None:
        """Delete a model.

        Args:
            model_id: The model ID.

        Raises:
            ModelNotFoundError: If model not found.
        """
        metadata = self._load_models_metadata()
        if model_id not in metadata:
            raise ModelNotFoundError(f"Model {model_id} not found")

        # Remove from loaded models if present
        self.unload_model(model_id)

        # Remove from metadata
        del metadata[model_id]
        self._save_models_metadata(metadata)

        # Optionally delete model files from disk
        model_path = Config.get_models_dir() / model_id
        if model_path.exists():
            import shutil
            shutil.rmtree(model_path, ignore_errors=True)
