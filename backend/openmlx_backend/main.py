"""Main FastAPI application for OpenMLX backend."""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from datetime import datetime

from openmlx_backend.config import Config
from openmlx_backend.utils.errors import APIError
from openmlx_backend.db import init_db
from openmlx_backend import __version__
from openmlx_backend.routes import health


def create_app() -> FastAPI:
    """Create and configure the FastAPI application.

    Returns:
        FastAPI: Configured FastAPI application instance.
    """
    app = FastAPI(
        title="OpenMLX Backend",
        description="Backend API for OpenMLX",
        version=__version__,
    )

    # Add CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Add error handler for APIError
    @app.exception_handler(APIError)
    async def api_error_handler(request: Request, exc: APIError):
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "status": "error",
                "message": exc.message,
                "timestamp": datetime.utcnow().isoformat(),
            },
        )

    # Initialize database and data files on startup
    @app.on_event("startup")
    async def startup_event():
        init_db()
        # Ensure data directories exist
        Config.get_data_dir().mkdir(parents=True, exist_ok=True)
        Config.get_models_dir().mkdir(parents=True, exist_ok=True)

    # Include routers
    app.include_router(health.router, prefix=Config.API_PREFIX, tags=["health"])

    return app
