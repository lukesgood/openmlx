"""Entry point for OpenMLX backend."""

import uvicorn
from openmlx_backend.config import Config
from openmlx_backend.main import create_app


def main():
    """Start the OpenMLX backend."""
    app = create_app()
    uvicorn.run(
        app,
        host=Config.BACKEND_HOST,
        port=Config.BACKEND_PORT,
        reload=True,
    )


if __name__ == "__main__":
    main()
