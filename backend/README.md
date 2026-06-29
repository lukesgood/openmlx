# OpenMLX Backend

The OpenMLX backend is a FastAPI-based service that provides machine learning model inference capabilities using Apple's MLX framework.

## Overview

The backend service handles:
- Model loading and caching
- Inference requests processing
- Real-time model execution on Apple Silicon
- RESTful API endpoints for model operations
- Database management for models and requests

## Development Setup

### Prerequisites

- Python 3.11 or higher
- pip package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd openmlx
```

2. Navigate to the backend directory:
```bash
cd backend
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

For development with additional tools:
```bash
pip install -e ".[dev]"
```

### Running the Backend

Start the backend server:
```bash
python -m uvicorn openmlx_backend.main:app --reload
```

Or use the console script:
```bash
openmlx-backend
```

The API will be available at `http://localhost:8000`

## Project Structure

```
backend/
├── openmlx_backend/          # Main package directory
│   ├── __init__.py
│   ├── __main__.py           # Entry point for the application
│   ├── main.py               # FastAPI app initialization
│   ├── models/               # Pydantic data models
│   ├── routes/               # API endpoint definitions
│   ├── services/             # Business logic layer
│   ├── db/                   # Database operations
│   └── utils/                # Utility functions
├── tests/                    # Test suite
│   ├── unit/                 # Unit tests
│   └── integration/          # Integration tests
├── pyproject.toml            # Project configuration and dependencies
├── setup.py                  # Setuptools configuration
├── requirements.txt          # Pinned dependencies
├── MANIFEST.in               # Package manifest
└── README.md                 # This file
```

## Dependencies

### Core Dependencies
- **fastapi**: Web framework for building APIs
- **uvicorn**: ASGI web server
- **pydantic**: Data validation using Python type hints
- **mlx**: Apple's machine learning framework
- **mlx-lm**: MLX language model implementations
- **transformers**: Hugging Face transformers library
- **huggingface-hub**: Hub API for downloading models
- **python-multipart**: Support for file uploads
- **aiofiles**: Asynchronous file operations

### Development Dependencies
- **pytest**: Testing framework
- **pytest-asyncio**: Async test support
- **pytest-cov**: Code coverage reporting
- **black**: Code formatter
- **flake8**: Linter

## Testing

Run the test suite:
```bash
pytest
```

With coverage reporting:
```bash
pytest --cov=openmlx_backend tests/
```

## API Endpoints

The backend provides RESTful endpoints for:
- Model management (list, load, unload models)
- Inference operations (predictions, generations)
- Health checks and status

Detailed API documentation is available at `/docs` when the server is running.

## Configuration

Configuration options can be set via environment variables or configuration files in the `openmlx_backend/` directory.

## Contributing

1. Install development dependencies
2. Write tests for new features
3. Follow PEP 8 style guidelines (enforced by flake8)
4. Format code with black
5. Ensure all tests pass before submitting changes

## License

This project is part of the OpenMLX initiative.
