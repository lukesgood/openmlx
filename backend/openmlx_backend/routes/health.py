"""Health check routes."""

from datetime import datetime
from fastapi import APIRouter
from openmlx_backend.models import HealthResponse
from openmlx_backend import __version__

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    """Health check endpoint.

    Returns:
        HealthResponse: Health status of the backend.
    """
    return HealthResponse(
        status="healthy",
        version=__version__,
        database="sqlite",
        models=[],
        timestamp=datetime.utcnow(),
    )
