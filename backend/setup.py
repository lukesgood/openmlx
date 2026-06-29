from setuptools import setup, find_packages

setup(
    name="openmlx-backend",
    version="0.1.0",
    description="OpenMLX backend service for machine learning model inference",
    python_requires=">=3.11",
    packages=find_packages(),
    install_requires=[
        "fastapi==0.104.1",
        "uvicorn==0.24.0",
        "pydantic==2.5.0",
        "mlx==0.0.15",
        "mlx-lm==0.0.15",
        "transformers==4.36.0",
        "huggingface-hub==0.19.0",
        "python-multipart==0.0.6",
        "aiofiles==23.2.1",
        "sqlalchemy>=2.0.0",
    ],
    entry_points={
        "console_scripts": [
            "openmlx-backend=openmlx_backend.__main__:main",
        ],
    },
)
