"""Models routes for model management."""

import json
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from openmlx_backend.models import ModelMetadata
from openmlx_backend.services.model_service import ModelService
from openmlx_backend.utils.errors import ModelNotFoundError

router = APIRouter(prefix="/models", tags=["models"])


class DownloadRequest(BaseModel):
    """Request model for downloading a model."""

    model_id: str
    model_name: str


@router.get("", response_model=dict)
async def list_models() -> dict:
    """List local and recommended models.

    Returns:
        dict: Dictionary with 'local' and 'recommended' model lists.
    """
    model_service = ModelService()

    # Get local models
    local_models = model_service.list_local_models()

    # Recommended models (stub - could be from config or remote)
    recommended_models = [
        ModelMetadata(
            model_id="llama-2-7b",
            name="Llama 2 7B",
            description="Meta's Llama 2 7B model",
            size="13GB",
            quantization="4-bit",
            downloaded=False,
        ),
        ModelMetadata(
            model_id="mistral-7b",
            name="Mistral 7B",
            description="Mistral AI's 7B model",
            size="14GB",
            quantization="4-bit",
            downloaded=False,
        ),
    ]

    return {
        "local": [m.model_dump() for m in local_models],
        "recommended": [m.model_dump() for m in recommended_models],
    }


@router.post("/download", response_model=None)
async def download_model(request: DownloadRequest) -> StreamingResponse:
    """Download a model with progress streaming (SSE).

    Args:
        request: DownloadRequest with model_id and model_name.

    Returns:
        StreamingResponse: SSE stream with download progress.
    """
    model_service = ModelService()

    async def generate_progress():
        """Generate streaming progress updates."""
        # Stub implementation: simulate download progress
        steps = [
            {"progress": 0, "status": "Starting download..."},
            {"progress": 25, "status": "Downloading..."},
            {"progress": 50, "status": "Downloading..."},
            {"progress": 75, "status": "Almost done..."},
            {"progress": 100, "status": "Download complete"},
        ]

        for step in steps:
            data = json.dumps(step)
            yield f"data: {data}\n\n"

        # Save model metadata
        model_service.download_model(request.model_id, request.model_name)

    return StreamingResponse(
        generate_progress(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


@router.delete("/{model_id}", response_model=dict)
async def delete_model(model_id: str) -> dict:
    """Delete a model.

    Args:
        model_id: The model ID to delete.

    Returns:
        dict: Status response.

    Raises:
        HTTPException: If model not found.
    """
    model_service = ModelService()
    try:
        model_service.delete_model(model_id)
    except ModelNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e.message))

    return {"status": "ok"}


@router.get("/{model_id}/info", response_model=ModelMetadata)
async def get_model_info(model_id: str) -> ModelMetadata:
    """Get metadata for a specific model.

    Args:
        model_id: The model ID.

    Returns:
        ModelMetadata: Model metadata.

    Raises:
        HTTPException: If model not found.
    """
    model_service = ModelService()
    try:
        return model_service.get_model_metadata(model_id)
    except ModelNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e.message))
