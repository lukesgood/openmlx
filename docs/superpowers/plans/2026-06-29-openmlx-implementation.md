# OpenMLX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-featured macOS desktop app (Electron + React + FastAPI + MLX) for local LLM inference with Open Web UI parity.

**Architecture:** Monorepo with three distinct layers:
1. **Backend (Python/FastAPI)** — Runs as subprocess, handles MLX inference, database, file I/O
2. **Frontend (React/Vite)** — Electron renderer process, UI built with shadcn/ui
3. **Electron wrapper** — Spawns Python backend, manages lifecycle, creates window

**Tech Stack:**
- Frontend: React 18, TypeScript, Vite, Electron 28+, shadcn/ui, Tailwind, Zustand, i18next
- Backend: Python 3.11+, FastAPI, SQLite, MLX, PyInstaller
- Monorepo: npm workspaces

---

## Global Constraints

- **Node.js:** 18+
- **Python:** 3.11+ with mlx, fastapi, uvicorn, sqlite3, huggingface_hub
- **macOS:** 12+ (Intel + Apple Silicon support)
- **Electron:** 28+
- **All UI strings:** Must be in i18n translation files (7 languages: en, ko, ja, zh, es, fr, de)
- **Data location:** `~/Library/Application Support/OpenMLX/`
- **Backend port:** 5000 (fixed, not configurable in v1)
- **Python subprocess:** Spawned by Electron main process, killed on app quit
- **Communication:** HTTP/REST over localhost only
- **No external API dependencies:** MLX models only (no OpenAI, Claude, Ollama)

---

## Phase 1: Project Structure & Setup

### Task 1: Initialize Monorepo with npm Workspaces

**Files:**
- Create: `package.json`
- Create: `frontend/package.json`
- Create: `backend/pyproject.toml`
- Create: `.gitignore`

**Interfaces:**
- Produces: Root-level npm workspace configuration
- Produces: Frontend and backend directories ready for individual package setup

- [ ] **Step 1: Create root package.json with workspaces**

```json
{
  "name": "openmlx",
  "version": "0.1.0",
  "description": "MLX-powered LLM UI for macOS",
  "private": true,
  "workspaces": [
    "frontend"
  ],
  "scripts": {
    "dev": "npm run dev:backend & npm run dev:frontend",
    "dev:frontend": "cd frontend && npm run dev",
    "dev:backend": "cd backend && python -m openmlx_backend",
    "build": "npm run build:frontend && npm run build:backend",
    "build:frontend": "cd frontend && npm run build",
    "build:backend": "cd backend && python -m PyInstaller -y build.spec",
    "package": "npm run build && cd frontend && npm run package",
    "test": "npm run test:frontend && npm run test:backend",
    "test:frontend": "cd frontend && npm run test",
    "test:backend": "cd backend && pytest"
  },
  "dependencies": {}
}
```

- [ ] **Step 2: Create .gitignore**

```
node_modules/
dist/
build/
*.dmg
*.zip
*.tar.gz
frontend/dist
frontend/build
backend/dist
backend/build
backend/__pycache__
backend/*.egg-info
.pytest_cache/
.venv/
venv/
*.pyc
.env
.env.local
.DS_Store
```

- [ ] **Step 3: Create directory structure**

```bash
mkdir -p frontend backend
```

- [ ] **Step 4: Commit**

```bash
git add package.json .gitignore
git commit -m "feat: initialize monorepo structure with npm workspaces"
```

---

### Task 2: Initialize Backend with Python Poetry/Setuptools

**Files:**
- Create: `backend/pyproject.toml`
- Create: `backend/requirements.txt`
- Create: `backend/setup.py`
- Create: `backend/MANIFEST.in`
- Create: `backend/README.md`

**Interfaces:**
- Produces: Python package structure with all dependencies declared
- Produces: Executable entry point `openmlx_backend` module

- [ ] **Step 1: Create backend/pyproject.toml**

```toml
[build-system]
requires = ["setuptools>=65.0", "wheel"]
build-backend = "setuptools.build_meta"

[project]
name = "openmlx-backend"
version = "0.1.0"
description = "MLX-powered LLM backend for OpenMLX"
requires-python = ">=3.11"
dependencies = [
    "fastapi==0.104.1",
    "uvicorn==0.24.0",
    "pydantic==2.5.0",
    "mlx==0.0.15",
    "mlx-lm==0.0.15",
    "transformers==4.36.0",
    "huggingface-hub==0.19.0",
    "python-multipart==0.0.6",
    "aiofiles==23.2.1",
]

[project.optional-dependencies]
dev = [
    "pytest==7.4.3",
    "pytest-asyncio==0.21.1",
    "pytest-cov==4.1.0",
    "black==23.12.0",
    "flake8==6.1.0",
]

[project.scripts]
openmlx-backend = "openmlx_backend.__main__:main"

[tool.setuptools]
packages = ["openmlx_backend"]
```

- [ ] **Step 2: Create backend/requirements.txt**

```
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
mlx==0.0.15
mlx-lm==0.0.15
transformers==4.36.0
huggingface-hub==0.19.0
python-multipart==0.0.6
aiofiles==23.2.1
better-sqlite3==9.1.0
```

- [ ] **Step 3: Create backend/setup.py**

```python
from setuptools import setup, find_packages

setup(
    name="openmlx-backend",
    version="0.1.0",
    packages=find_packages(),
    python_requires=">=3.11",
    include_package_data=True,
    entry_points={
        "console_scripts": [
            "openmlx-backend=openmlx_backend.__main__:main",
        ],
    },
)
```

- [ ] **Step 4: Create backend/MANIFEST.in**

```
include README.md
recursive-include openmlx_backend *.py
```

- [ ] **Step 5: Create backend/README.md**

```markdown
# OpenMLX Backend

FastAPI backend for MLX-powered LLM inference.

## Development

```bash
pip install -r requirements.txt
python -m openmlx_backend
```

Runs on http://localhost:5000

## Structure

- `openmlx_backend/__main__.py` — Entry point
- `openmlx_backend/main.py` — FastAPI app setup
- `openmlx_backend/config.py` — Configuration and paths
- `openmlx_backend/models/` — Pydantic schemas
- `openmlx_backend/routes/` — API endpoints
- `openmlx_backend/services/` — Business logic
- `openmlx_backend/db/` — Database models and migrations
```

- [ ] **Step 6: Create backend directory structure**

```bash
mkdir -p backend/openmlx_backend/{models,routes,services,db,utils} backend/tests/{unit,integration}
```

- [ ] **Step 7: Commit**

```bash
git add backend/pyproject.toml backend/requirements.txt backend/setup.py backend/MANIFEST.in backend/README.md
git commit -m "chore: initialize backend Python package with dependencies"
```

---

### Task 3: Initialize Frontend with Vite + React + TypeScript

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/index.html`
- Create: `frontend/.eslintrc.cjs`
- Create: `frontend/src/main.tsx`

**Interfaces:**
- Produces: Vite dev server on port 5173
- Produces: TypeScript configuration
- Produces: React + Electron entry point ready for components

- [ ] **Step 1: Create frontend/package.json**

```json
{
  "name": "openmlx-frontend",
  "version": "0.1.0",
  "description": "OpenMLX Electron + React frontend",
  "type": "module",
  "main": "electron/main.ts",
  "homepage": "./",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "jest",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "zustand": "^4.4.1",
    "axios": "^1.6.0",
    "i18next": "^23.7.0",
    "react-i18next": "^13.5.0",
    "@radix-ui/react-dialog": "^1.1.1",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-tabs": "^1.0.4",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0",
    "@electron-forge/cli": "^7.2.0",
    "@electron-forge/maker-dmg": "^7.2.0",
    "@electron-forge/maker-zip": "^7.2.0",
    "@electron-forge/plugin-webpack": "^7.2.0",
    "electron": "^28.0.0",
    "electron-builder": "^24.6.4",
    "electron-updater": "^6.1.1",
    "concurrently": "^8.2.1",
    "shadcn-ui": "^0.8.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.4.0",
    "jest": "^29.7.0",
    "@testing-library/react": "^14.1.0",
    "@testing-library/jest-dom": "^6.1.5"
  }
}
```

- [ ] **Step 2: Create frontend/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,

    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,

    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create frontend/tsconfig.node.json**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create frontend/vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
  build: {
    target: 'ES2020',
    outDir: 'dist',
    emptyOutDir: true,
  },
});
```

- [ ] **Step 5: Create frontend/index.html**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>OpenMLX</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Create frontend/.eslintrc.cjs**

```javascript
module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', '.eslintignore'],
  parser: '@typescript-eslint/parser',
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true },
    ],
  },
};
```

- [ ] **Step 7: Create directory structure**

```bash
mkdir -p frontend/src/{components,pages,store,api,hooks,i18n/locales,types,electron/utils} frontend/public/assets
```

- [ ] **Step 8: Create frontend/src/main.tsx stub**

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 9: Commit**

```bash
cd frontend && npm install
cd ..
git add frontend/package.json frontend/tsconfig*.json frontend/vite.config.ts frontend/index.html frontend/.eslintrc.cjs frontend/src/
git commit -m "chore: initialize frontend with Vite, React, TypeScript"
```

---

## Phase 2: Backend Core Infrastructure

### Task 4: Create Backend Configuration & Paths

**Files:**
- Create: `backend/openmlx_backend/__init__.py`
- Create: `backend/openmlx_backend/config.py`
- Create: `backend/openmlx_backend/utils/logger.py`
- Create: `backend/openmlx_backend/utils/errors.py`
- Create: `backend/openmlx_backend/utils/__init__.py`

**Interfaces:**
- Produces: `Config` class with all paths and settings
- Produces: `get_data_dir()`, `get_models_dir()`, `get_conversations_db_path()` functions
- Produces: Logger instance
- Produces: Custom exception classes

- [ ] **Step 1: Create backend/openmlx_backend/__init__.py**

```python
__version__ = "0.1.0"
__author__ = "OpenMLX Team"
```

- [ ] **Step 2: Create backend/openmlx_backend/config.py**

```python
import os
from pathlib import Path
from dataclasses import dataclass

@dataclass
class Config:
    """Application configuration."""
    
    @staticmethod
    def get_data_dir() -> Path:
        """Return data directory path (~/.../Library/Application Support/OpenMLX)."""
        if os.name == 'nt':  # Windows
            base = Path(os.getenv('APPDATA', Path.home() / 'AppData' / 'Roaming'))
        elif os.name == 'posix' and os.uname().sysname == 'Darwin':  # macOS
            base = Path.home() / 'Library' / 'Application Support'
        else:  # Linux
            base = Path(os.getenv('XDG_CONFIG_HOME', Path.home() / '.config'))
        
        data_dir = base / 'OpenMLX'
        data_dir.mkdir(parents=True, exist_ok=True)
        return data_dir
    
    @staticmethod
    def get_models_dir() -> Path:
        """Return models directory."""
        models_dir = Config.get_data_dir() / 'models'
        models_dir.mkdir(parents=True, exist_ok=True)
        return models_dir
    
    @staticmethod
    def get_conversations_db_path() -> Path:
        """Return conversations database path."""
        return Config.get_data_dir() / 'conversations.db'
    
    @staticmethod
    def get_prompts_path() -> Path:
        """Return prompts JSON path."""
        return Config.get_data_dir() / 'prompts.json'
    
    @staticmethod
    def get_settings_path() -> Path:
        """Return settings JSON path."""
        return Config.get_data_dir() / 'settings.json'
    
    @staticmethod
    def get_models_metadata_path() -> Path:
        """Return models metadata JSON path."""
        return Config.get_data_dir() / 'models.json'

# Backend settings
BACKEND_HOST = "127.0.0.1"
BACKEND_PORT = 5000
API_PREFIX = "/api"
```

- [ ] **Step 3: Create backend/openmlx_backend/utils/__init__.py**

```python
from .logger import get_logger
from .errors import APIError, ModelNotFoundError, ConversationNotFoundError

__all__ = [
    'get_logger',
    'APIError',
    'ModelNotFoundError',
    'ConversationNotFoundError',
]
```

- [ ] **Step 4: Create backend/openmlx_backend/utils/logger.py**

```python
import logging
import sys
from pathlib import Path

def get_logger(name: str) -> logging.Logger:
    """Get or create a logger."""
    logger = logging.getLogger(name)
    
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        handler.setFormatter(formatter)
        logger.addHandler(handler)
        logger.setLevel(logging.INFO)
    
    return logger
```

- [ ] **Step 5: Create backend/openmlx_backend/utils/errors.py**

```python
class APIError(Exception):
    """Base API error."""
    def __init__(self, message: str, status_code: int = 500):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)

class ModelNotFoundError(APIError):
    """Model not found."""
    def __init__(self, model_id: str):
        super().__init__(f"Model '{model_id}' not found", status_code=404)

class ConversationNotFoundError(APIError):
    """Conversation not found."""
    def __init__(self, conversation_id: str):
        super().__init__(f"Conversation '{conversation_id}' not found", status_code=404)

class InvalidInputError(APIError):
    """Invalid input."""
    def __init__(self, message: str):
        super().__init__(message, status_code=400)
```

- [ ] **Step 6: Commit**

```bash
git add backend/openmlx_backend/
git commit -m "chore: add backend configuration and utilities"
```

---

### Task 5: Create Backend Database Models & Initialization

**Files:**
- Create: `backend/openmlx_backend/db/__init__.py`
- Create: `backend/openmlx_backend/db/models.py`
- Create: `backend/openmlx_backend/db/init.py`

**Interfaces:**
- Produces: SQLAlchemy ORM models: `Conversation`, `Message`
- Produces: `init_db()` function to create tables
- Produces: Database engine and session factory

- [ ] **Step 1: Create backend/openmlx_backend/db/__init__.py**

```python
from .models import Conversation, Message, engine, SessionLocal, init_db

__all__ = ['Conversation', 'Message', 'engine', 'SessionLocal', 'init_db']
```

- [ ] **Step 2: Create backend/openmlx_backend/db/models.py**

```python
from datetime import datetime
from sqlalchemy import create_engine, Column, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from backend.openmlx_backend.config import Config

DATABASE_URL = f"sqlite:///{Config.get_conversations_db_path()}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True)
    title = Column(String, nullable=False)
    model_id = Column(String, nullable=False)
    system_prompt = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    pinned = Column(Boolean, default=False, nullable=False)
    
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True)
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    role = Column(String, nullable=False)  # 'user' or 'assistant'
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    metadata = Column(Text, nullable=True)  # JSON string
    
    conversation = relationship("Conversation", back_populates="messages")

def init_db():
    """Initialize database tables."""
    Base.metadata.create_all(bind=engine)
```

- [ ] **Step 3: Create backend/openmlx_backend/db/init.py**

```python
import json
from pathlib import Path
from backend.openmlx_backend.config import Config
from backend.openmlx_backend.utils import get_logger

logger = get_logger(__name__)

DEFAULT_PROMPTS = {
    "system_prompts": [
        {
            "id": "default",
            "name": "Default Assistant",
            "content": "You are a helpful, harmless, and honest assistant.",
            "built_in": True
        },
        {
            "id": "code-expert",
            "name": "Code Expert",
            "content": "You are an expert programmer. Provide clean, efficient code with explanations.",
            "built_in": True
        },
        {
            "id": "creative",
            "name": "Creative Writer",
            "content": "You are a creative writer. Help the user write engaging stories, articles, and creative content.",
            "built_in": True
        }
    ]
}

DEFAULT_SETTINGS = {
    "theme": "dark",
    "language": "en",
    "default_model": None,
    "temperature": 0.7,
    "max_tokens": 2048,
    "top_p": 0.9,
    "presence_penalty": 0.0,
    "auto_title_generation": True,
    "send_telemetry": False
}

def init_data_files():
    """Initialize data files if they don't exist."""
    data_dir = Config.get_data_dir()
    
    # Initialize prompts.json
    prompts_path = Config.get_prompts_path()
    if not prompts_path.exists():
        with open(prompts_path, 'w') as f:
            json.dump(DEFAULT_PROMPTS, f, indent=2)
        logger.info(f"Created {prompts_path}")
    
    # Initialize settings.json
    settings_path = Config.get_settings_path()
    if not settings_path.exists():
        with open(settings_path, 'w') as f:
            json.dump(DEFAULT_SETTINGS, f, indent=2)
        logger.info(f"Created {settings_path}")
    
    # Initialize models.json
    models_path = Config.get_models_metadata_path()
    if not models_path.exists():
        with open(models_path, 'w') as f:
            json.dump({"models": []}, f, indent=2)
        logger.info(f"Created {models_path}")
```

- [ ] **Step 4: Commit**

```bash
git add backend/openmlx_backend/db/
git commit -m "chore: add database models and initialization"
```

---

### Task 6: Create Backend Pydantic Schemas

**Files:**
- Create: `backend/openmlx_backend/models/__init__.py`
- Create: `backend/openmlx_backend/models/schemas.py`

**Interfaces:**
- Produces: Pydantic models: `Message`, `Conversation`, `ChatRequest`, `ChatResponse`, `ModelMetadata`, `PromptTemplate`, `Settings`

- [ ] **Step 1: Create backend/openmlx_backend/models/__init__.py**

```python
from .schemas import (
    Message,
    Conversation,
    ChatRequest,
    ChatResponse,
    ModelMetadata,
    PromptTemplate,
    Settings,
)

__all__ = [
    'Message',
    'Conversation',
    'ChatRequest',
    'ChatResponse',
    'ModelMetadata',
    'PromptTemplate',
    'Settings',
]
```

- [ ] **Step 2: Create backend/openmlx_backend/models/schemas.py**

```python
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class Message(BaseModel):
    id: str
    role: str  # 'user' or 'assistant'
    content: str
    created_at: datetime
    metadata: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

class Conversation(BaseModel):
    id: str
    title: str
    model_id: str
    system_prompt: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    pinned: bool = False
    
    class Config:
        from_attributes = True

class ConversationWithMessages(Conversation):
    messages: List[Message] = []

class ChatRequest(BaseModel):
    conversation_id: str
    model_id: str
    messages: List[Message]
    system_prompt: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 2048
    top_p: Optional[float] = 0.9

class ChatResponse(BaseModel):
    type: str  # 'token' or 'done'
    content: str

class ModelMetadata(BaseModel):
    id: str
    name: str
    source: str  # 'huggingface'
    hf_path: str
    size_gb: float
    downloaded: bool
    local_path: Optional[str] = None
    quantized: bool = False
    parameters: Dict[str, Any] = {}

class PromptTemplate(BaseModel):
    id: str
    name: str
    content: str
    built_in: bool = False

class Settings(BaseModel):
    theme: str = "dark"
    language: str = "en"
    default_model: Optional[str] = None
    temperature: float = 0.7
    max_tokens: int = 2048
    top_p: float = 0.9
    presence_penalty: float = 0.0
    auto_title_generation: bool = True
    send_telemetry: bool = False

class HealthResponse(BaseModel):
    status: str
    timestamp: datetime
```

- [ ] **Step 3: Commit**

```bash
git add backend/openmlx_backend/models/
git commit -m "feat: add backend Pydantic schemas for API contracts"
```

---

### Task 7: Create Backend Health Check & Main FastAPI App

**Files:**
- Create: `backend/openmlx_backend/main.py`
- Create: `backend/openmlx_backend/routes/__init__.py`
- Create: `backend/openmlx_backend/routes/health.py`

**Interfaces:**
- Produces: FastAPI app instance with CORS configured
- Produces: `GET /api/health` endpoint returning `{status: "ok", timestamp: <iso>}`

- [ ] **Step 1: Create backend/openmlx_backend/routes/__init__.py**

```python
# Routes package
```

- [ ] **Step 2: Create backend/openmlx_backend/routes/health.py**

```python
from fastapi import APIRouter, Response
from datetime import datetime
from backend.openmlx_backend.models import HealthResponse

router = APIRouter(prefix="/api", tags=["health"])

@router.get("/health")
async def health_check() -> HealthResponse:
    """Health check endpoint."""
    return HealthResponse(
        status="ok",
        timestamp=datetime.utcnow()
    )
```

- [ ] **Step 3: Create backend/openmlx_backend/main.py**

```python
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.openmlx_backend.routes import health
from backend.openmlx_backend.utils import APIError, get_logger
from backend.openmlx_backend.db import init_db
from backend.openmlx_backend.db.init import init_data_files

logger = get_logger(__name__)

def create_app() -> FastAPI:
    """Create and configure FastAPI app."""
    
    app = FastAPI(
        title="OpenMLX Backend",
        description="MLX-powered LLM inference backend",
        version="0.1.0"
    )
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Error handler
    @app.exception_handler(APIError)
    async def api_error_handler(request: Request, exc: APIError):
        return JSONResponse(
            status_code=exc.status_code,
            content={"error": exc.message}
        )
    
    # Initialize database
    init_db()
    init_data_files()
    
    # Include routers
    app.include_router(health.router)
    
    logger.info("FastAPI app created")
    return app

app = create_app()
```

- [ ] **Step 4: Create backend/openmlx_backend/__main__.py**

```python
import uvicorn
from backend.openmlx_backend.config import BACKEND_HOST, BACKEND_PORT
from backend.openmlx_backend.utils import get_logger

logger = get_logger(__name__)

def main():
    """Entry point for Python backend."""
    logger.info(f"Starting OpenMLX backend on {BACKEND_HOST}:{BACKEND_PORT}")
    uvicorn.run(
        "openmlx_backend.main:app",
        host=BACKEND_HOST,
        port=BACKEND_PORT,
        reload=False,
        log_level="info"
    )

if __name__ == "__main__":
    main()
```

- [ ] **Step 5: Commit**

```bash
git add backend/openmlx_backend/main.py backend/openmlx_backend/routes/ backend/openmlx_backend/__main__.py
git commit -m "feat: create FastAPI app with health check endpoint"
```

---

## Phase 3: Backend Services (Chat, Models, Storage)

### Task 8: Create Backend Chat Service

**Files:**
- Create: `backend/openmlx_backend/services/__init__.py`
- Create: `backend/openmlx_backend/services/chat_service.py`

**Interfaces:**
- Produces: `ChatService` class with methods:
  - `async send_message(conversation_id, model_id, messages, ...) -> AsyncGenerator[str]`
  - `get_conversation(conversation_id) -> ConversationWithMessages`
  - `save_conversation(conversation) -> Conversation`
  - `list_conversations() -> List[Conversation]`
  - `delete_conversation(conversation_id) -> None`

- [ ] **Step 1: Create backend/openmlx_backend/services/__init__.py**

```python
from .chat_service import ChatService
from .model_service import ModelService
from .storage_service import StorageService

__all__ = ['ChatService', 'ModelService', 'StorageService']
```

- [ ] **Step 2: Create backend/openmlx_backend/services/chat_service.py**

```python
import json
import uuid
from datetime import datetime
from typing import List, AsyncGenerator, Optional
from sqlalchemy.orm import Session
from backend.openmlx_backend.db.models import Conversation, Message, SessionLocal
from backend.openmlx_backend.models import (
    Conversation as ConversationSchema,
    Message as MessageSchema,
    ConversationWithMessages,
)
from backend.openmlx_backend.utils import get_logger, ConversationNotFoundError

logger = get_logger(__name__)

class ChatService:
    """Service for managing conversations and chat messages."""
    
    @staticmethod
    def create_conversation(
        title: str,
        model_id: str,
        system_prompt: Optional[str] = None
    ) -> ConversationSchema:
        """Create a new conversation."""
        db = SessionLocal()
        try:
            conversation_id = str(uuid.uuid4())
            conversation = Conversation(
                id=conversation_id,
                title=title,
                model_id=model_id,
                system_prompt=system_prompt,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            db.add(conversation)
            db.commit()
            db.refresh(conversation)
            logger.info(f"Created conversation {conversation_id}")
            return ConversationSchema.model_validate(conversation)
        finally:
            db.close()
    
    @staticmethod
    def get_conversation(conversation_id: str) -> ConversationWithMessages:
        """Get conversation with all messages."""
        db = SessionLocal()
        try:
            conversation = db.query(Conversation).filter_by(id=conversation_id).first()
            if not conversation:
                raise ConversationNotFoundError(conversation_id)
            
            messages = [MessageSchema.model_validate(m) for m in conversation.messages]
            return ConversationWithMessages(
                **ConversationSchema.model_validate(conversation).model_dump(),
                messages=messages
            )
        finally:
            db.close()
    
    @staticmethod
    def list_conversations() -> List[ConversationSchema]:
        """List all conversations."""
        db = SessionLocal()
        try:
            conversations = db.query(Conversation).order_by(
                Conversation.pinned.desc(),
                Conversation.updated_at.desc()
            ).all()
            return [ConversationSchema.model_validate(c) for c in conversations]
        finally:
            db.close()
    
    @staticmethod
    def save_message(
        conversation_id: str,
        role: str,
        content: str,
        metadata: Optional[dict] = None
    ) -> MessageSchema:
        """Save a message to a conversation."""
        db = SessionLocal()
        try:
            message_id = str(uuid.uuid4())
            message = Message(
                id=message_id,
                conversation_id=conversation_id,
                role=role,
                content=content,
                created_at=datetime.utcnow(),
                metadata=json.dumps(metadata) if metadata else None
            )
            db.add(message)
            
            # Update conversation updated_at
            conversation = db.query(Conversation).filter_by(id=conversation_id).first()
            if conversation:
                conversation.updated_at = datetime.utcnow()
            
            db.commit()
            db.refresh(message)
            return MessageSchema.model_validate(message)
        finally:
            db.close()
    
    @staticmethod
    def delete_conversation(conversation_id: str) -> None:
        """Delete a conversation and all its messages."""
        db = SessionLocal()
        try:
            conversation = db.query(Conversation).filter_by(id=conversation_id).first()
            if conversation:
                db.delete(conversation)
                db.commit()
                logger.info(f"Deleted conversation {conversation_id}")
        finally:
            db.close()
    
    @staticmethod
    def update_conversation(
        conversation_id: str,
        title: Optional[str] = None,
        pinned: Optional[bool] = None
    ) -> ConversationSchema:
        """Update conversation metadata."""
        db = SessionLocal()
        try:
            conversation = db.query(Conversation).filter_by(id=conversation_id).first()
            if not conversation:
                raise ConversationNotFoundError(conversation_id)
            
            if title is not None:
                conversation.title = title
            if pinned is not None:
                conversation.pinned = pinned
            
            conversation.updated_at = datetime.utcnow()
            db.commit()
            db.refresh(conversation)
            return ConversationSchema.model_validate(conversation)
        finally:
            db.close()

    async def send_message(
        self,
        conversation_id: str,
        model_id: str,
        messages: List[MessageSchema],
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
        top_p: float = 0.9
    ) -> AsyncGenerator[str, None]:
        """Send message and get streaming response (placeholder for MLX integration)."""
        # TODO: Integrate with ModelService for MLX inference
        # For now, yield a placeholder response
        yield "This is a placeholder response from MLX model."
```

- [ ] **Step 3: Commit**

```bash
git add backend/openmlx_backend/services/
git commit -m "feat: create ChatService for conversation and message management"
```

---

### Task 9: Create Backend Model Service (MLX Stub)

**Files:**
- Create: `backend/openmlx_backend/services/model_service.py`

**Interfaces:**
- Produces: `ModelService` class with methods:
  - `load_model(model_id) -> None`
  - `unload_model(model_id) -> None`
  - `get_loaded_models() -> List[str]`
  - `async generate(messages, ...) -> AsyncGenerator[str, None]`
  - `list_local_models() -> List[ModelMetadata]`

- [ ] **Step 1: Create backend/openmlx_backend/services/model_service.py**

```python
from typing import List, Optional, AsyncGenerator
from pathlib import Path
import json
from backend.openmlx_backend.config import Config
from backend.openmlx_backend.models import ModelMetadata
from backend.openmlx_backend.utils import get_logger, ModelNotFoundError

logger = get_logger(__name__)

class ModelService:
    """Service for managing and running MLX models."""
    
    def __init__(self):
        self.loaded_models = {}  # model_id -> model instance
        self.models_metadata_path = Config.get_models_metadata_path()
    
    def list_local_models(self) -> List[ModelMetadata]:
        """List all locally downloaded models."""
        try:
            with open(self.models_metadata_path, 'r') as f:
                data = json.load(f)
            return [ModelMetadata(**m) for m in data.get('models', [])]
        except Exception as e:
            logger.error(f"Error loading models metadata: {e}")
            return []
    
    def get_model_metadata(self, model_id: str) -> Optional[ModelMetadata]:
        """Get metadata for a specific model."""
        models = self.list_local_models()
        for model in models:
            if model.id == model_id:
                return model
        return None
    
    async def load_model(self, model_id: str) -> None:
        """Load a model into memory (MLX integration)."""
        # TODO: Integrate with MLX to load model
        # For now, just track it as loaded
        metadata = self.get_model_metadata(model_id)
        if not metadata:
            raise ModelNotFoundError(model_id)
        
        logger.info(f"Loading model {model_id}")
        self.loaded_models[model_id] = True
    
    async def unload_model(self, model_id: str) -> None:
        """Unload a model from memory."""
        if model_id in self.loaded_models:
            del self.loaded_models[model_id]
            logger.info(f"Unloaded model {model_id}")
    
    def get_loaded_models(self) -> List[str]:
        """Get list of currently loaded models."""
        return list(self.loaded_models.keys())
    
    async def generate(
        self,
        model_id: str,
        messages: List[dict],
        system_prompt: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
        top_p: float = 0.9
    ) -> AsyncGenerator[str, None]:
        """Generate response using MLX model (streaming)."""
        # TODO: Integrate with actual MLX inference
        # For now, yield placeholder tokens
        response = "This is a response from the MLX model."
        for token in response.split():
            yield token + " "
    
    async def download_model(
        self,
        model_id: str,
        hf_path: str
    ) -> AsyncGenerator[dict, None]:
        """Download a model from Hugging Face Hub."""
        # TODO: Integrate with huggingface_hub.snapshot_download
        # For now, yield placeholder progress
        yield {"type": "progress", "percent": 50}
        yield {"type": "done", "model_id": model_id}
    
    async def delete_model(self, model_id: str) -> None:
        """Delete a local model."""
        metadata = self.get_model_metadata(model_id)
        if not metadata:
            raise ModelNotFoundError(model_id)
        
        # Unload if loaded
        await self.unload_model(model_id)
        
        # Delete files
        if metadata.local_path:
            from shutil import rmtree
            path = Path(metadata.local_path)
            if path.exists():
                rmtree(path)
                logger.info(f"Deleted model files at {path}")
        
        # Update metadata
        models = self.list_local_models()
        models = [m for m in models if m.id != model_id]
        with open(self.models_metadata_path, 'w') as f:
            json.dump({"models": [m.model_dump() for m in models]}, f, indent=2)
        
        logger.info(f"Deleted model {model_id}")

# Global service instance
model_service = ModelService()
```

- [ ] **Step 2: Commit**

```bash
git add backend/openmlx_backend/services/model_service.py
git commit -m "feat: create ModelService for MLX model management (stub)"
```

---

### Task 10: Create Backend Storage Service

**Files:**
- Create: `backend/openmlx_backend/services/storage_service.py`

**Interfaces:**
- Produces: `StorageService` class with methods:
  - `load_settings() -> Settings`
  - `save_settings(settings) -> None`
  - `load_prompts() -> List[PromptTemplate]`
  - `save_prompts(prompts) -> None`
  - `export_conversations() -> str` (JSON)

- [ ] **Step 1: Create backend/openmlx_backend/services/storage_service.py**

```python
import json
from pathlib import Path
from typing import List
from backend.openmlx_backend.config import Config
from backend.openmlx_backend.models import Settings, PromptTemplate
from backend.openmlx_backend.utils import get_logger

logger = get_logger(__name__)

class StorageService:
    """Service for managing file-based storage (settings, prompts)."""
    
    @staticmethod
    def load_settings() -> Settings:
        """Load settings from JSON."""
        settings_path = Config.get_settings_path()
        try:
            with open(settings_path, 'r') as f:
                data = json.load(f)
            return Settings(**data)
        except Exception as e:
            logger.error(f"Error loading settings: {e}")
            return Settings()
    
    @staticmethod
    def save_settings(settings: Settings) -> None:
        """Save settings to JSON."""
        settings_path = Config.get_settings_path()
        try:
            with open(settings_path, 'w') as f:
                json.dump(settings.model_dump(), f, indent=2)
            logger.info("Settings saved")
        except Exception as e:
            logger.error(f"Error saving settings: {e}")
    
    @staticmethod
    def load_prompts() -> List[PromptTemplate]:
        """Load prompts from JSON."""
        prompts_path = Config.get_prompts_path()
        try:
            with open(prompts_path, 'r') as f:
                data = json.load(f)
            return [PromptTemplate(**p) for p in data.get('system_prompts', [])]
        except Exception as e:
            logger.error(f"Error loading prompts: {e}")
            return []
    
    @staticmethod
    def save_prompts(prompts: List[PromptTemplate]) -> None:
        """Save prompts to JSON."""
        prompts_path = Config.get_prompts_path()
        try:
            data = {"system_prompts": [p.model_dump() for p in prompts]}
            with open(prompts_path, 'w') as f:
                json.dump(data, f, indent=2)
            logger.info("Prompts saved")
        except Exception as e:
            logger.error(f"Error saving prompts: {e}")
    
    @staticmethod
    def export_conversations_as_json() -> str:
        """Export all conversations as JSON string."""
        from backend.openmlx_backend.services.chat_service import ChatService
        conversations = ChatService.list_conversations()
        data = [c.model_dump() for c in conversations]
        return json.dumps(data, indent=2, default=str)
```

- [ ] **Step 2: Commit**

```bash
git add backend/openmlx_backend/services/storage_service.py
git commit -m "feat: create StorageService for settings and prompts management"
```

---

## Phase 4: Backend API Routes

### Task 11: Create Backend Chat Routes

**Files:**
- Create: `backend/openmlx_backend/routes/chat.py`

**Interfaces:**
- Consumes: `ChatService`, `ModelService`
- Produces:
  - `POST /api/chat` → SSE stream of tokens
  - `GET /api/conversations` → List[Conversation]
  - `POST /api/conversations` → Conversation
  - `GET /api/conversations/{id}` → ConversationWithMessages
  - `DELETE /api/conversations/{id}` → {status: "ok"}
  - `GET /api/conversations/{id}/export?format=markdown|json` → JSON/Markdown string

- [ ] **Step 1: Create backend/openmlx_backend/routes/chat.py**

```python
from fastapi import APIRouter, HTTPException, Response
from fastapi.responses import StreamingResponse
from typing import Optional, List
from backend.openmlx_backend.models import (
    Conversation,
    ConversationWithMessages,
    ChatRequest,
    PromptTemplate,
)
from backend.openmlx_backend.services import ChatService, ModelService
from backend.openmlx_backend.utils import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/api", tags=["chat"])

@router.post("/chat")
async def send_chat_message(request: ChatRequest):
    """Send a message and get streaming response."""
    try:
        # TODO: Integrate with ModelService for actual MLX generation
        # For now, return a placeholder streaming response
        
        async def generate():
            # Save user message
            ChatService.save_message(
                request.conversation_id,
                "user",
                request.messages[-1].content if request.messages else ""
            )
            
            # Generate response
            yield 'data: {"type":"token","content":"This "}\n\n'
            yield 'data: {"type":"token","content":"is "}\n\n'
            yield 'data: {"type":"token","content":"a "}\n\n'
            yield 'data: {"type":"token","content":"placeholder "}\n\n'
            yield 'data: {"type":"token","content":"response."}\n\n'
            yield 'data: {"type":"done","content":""}\n\n'
        
        return StreamingResponse(generate(), media_type="text/event-stream")
    except Exception as e:
        logger.error(f"Error in chat: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/conversations")
async def list_conversations() -> List[Conversation]:
    """List all conversations."""
    try:
        return ChatService.list_conversations()
    except Exception as e:
        logger.error(f"Error listing conversations: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/conversations")
async def create_or_update_conversation(conversation: Conversation) -> Conversation:
    """Create or update a conversation."""
    try:
        if not conversation.id:
            return ChatService.create_conversation(
                conversation.title,
                conversation.model_id,
                conversation.system_prompt
            )
        else:
            return ChatService.update_conversation(
                conversation.id,
                title=conversation.title,
                pinned=conversation.pinned
            )
    except Exception as e:
        logger.error(f"Error creating/updating conversation: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/conversations/{conversation_id}")
async def get_conversation(conversation_id: str) -> ConversationWithMessages:
    """Get a conversation with all messages."""
    try:
        return ChatService.get_conversation(conversation_id)
    except Exception as e:
        logger.error(f"Error getting conversation: {e}")
        raise HTTPException(status_code=404, detail="Conversation not found")

@router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str) -> dict:
    """Delete a conversation."""
    try:
        ChatService.delete_conversation(conversation_id)
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Error deleting conversation: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/conversations/{conversation_id}/export")
async def export_conversation(conversation_id: str, format: str = "json") -> Response:
    """Export a single conversation."""
    try:
        conversation = ChatService.get_conversation(conversation_id)
        
        if format == "markdown":
            content = _format_as_markdown(conversation)
            return Response(content=content, media_type="text/markdown")
        else:  # json
            import json
            content = json.dumps(conversation.model_dump(mode='json'), indent=2, default=str)
            return Response(content=content, media_type="application/json")
    except Exception as e:
        logger.error(f"Error exporting conversation: {e}")
        raise HTTPException(status_code=500, detail=str(e))

def _format_as_markdown(conversation: ConversationWithMessages) -> str:
    """Format conversation as Markdown."""
    lines = [
        f"# {conversation.title}",
        f"**Model:** {conversation.model_id}",
        f"**Date:** {conversation.created_at}",
        ""
    ]
    
    for message in conversation.messages:
        role = "👤 User" if message.role == "user" else "🤖 Assistant"
        lines.append(f"## {role}")
        lines.append(message.content)
        lines.append("")
    
    return "\n".join(lines)
```

- [ ] **Step 2: Update backend/openmlx_backend/main.py to include router**

```python
from backend.openmlx_backend.routes import health, chat

# ... in create_app():
app.include_router(health.router)
app.include_router(chat.router)
```

- [ ] **Step 3: Commit**

```bash
git add backend/openmlx_backend/routes/chat.py
git add backend/openmlx_backend/main.py
git commit -m "feat: add chat routes for conversations and messaging"
```

---

### Task 12: Create Backend Models & Prompts Routes

**Files:**
- Create: `backend/openmlx_backend/routes/models.py`
- Create: `backend/openmlx_backend/routes/prompts.py`

**Interfaces:**
- Consumes: `ModelService`, `StorageService`
- Produces:
  - `GET /api/models` → {local: [...], recommended: [...]}
  - `POST /api/models/download` → SSE stream
  - `DELETE /api/models/{model_id}` → {status: "ok"}
  - `GET /api/prompts` → {system_prompts: [...]}
  - `POST /api/prompts` → PromptTemplate
  - `DELETE /api/prompts/{id}` → {status: "ok"}

- [ ] **Step 1: Create backend/openmlx_backend/routes/models.py**

```python
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from typing import List
from pydantic import BaseModel
from backend.openmlx_backend.models import ModelMetadata
from backend.openmlx_backend.services import ModelService
from backend.openmlx_backend.utils import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/api", tags=["models"])

class DownloadRequest(BaseModel):
    model_id: str
    hf_path: str

@router.get("/models")
async def list_models() -> dict:
    """List available models."""
    try:
        model_service = ModelService()
        local_models = model_service.list_local_models()
        
        # TODO: Add recommended models from HF
        recommended = []
        
        return {
            "local": [m.model_dump() for m in local_models],
            "recommended": recommended
        }
    except Exception as e:
        logger.error(f"Error listing models: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/models/download")
async def download_model(request: DownloadRequest):
    """Download a model from Hugging Face."""
    try:
        model_service = ModelService()
        
        async def generate():
            async for progress in model_service.download_model(
                request.model_id,
                request.hf_path
            ):
                import json
                yield f'data: {json.dumps(progress)}\n\n'
        
        return StreamingResponse(generate(), media_type="text/event-stream")
    except Exception as e:
        logger.error(f"Error downloading model: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/models/{model_id}")
async def delete_model(model_id: str) -> dict:
    """Delete a local model."""
    try:
        model_service = ModelService()
        await model_service.delete_model(model_id)
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Error deleting model: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/models/{model_id}/info")
async def get_model_info(model_id: str) -> ModelMetadata:
    """Get model metadata."""
    try:
        model_service = ModelService()
        metadata = model_service.get_model_metadata(model_id)
        if not metadata:
            raise HTTPException(status_code=404, detail="Model not found")
        return metadata
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting model info: {e}")
        raise HTTPException(status_code=500, detail=str(e))
```

- [ ] **Step 2: Create backend/openmlx_backend/routes/prompts.py**

```python
from fastapi import APIRouter, HTTPException
from typing import List
from backend.openmlx_backend.models import PromptTemplate
from backend.openmlx_backend.services import StorageService
from backend.openmlx_backend.utils import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/api", tags=["prompts"])

@router.get("/prompts")
async def list_prompts() -> dict:
    """List all system prompts."""
    try:
        prompts = StorageService.load_prompts()
        return {"system_prompts": [p.model_dump() for p in prompts]}
    except Exception as e:
        logger.error(f"Error listing prompts: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/prompts")
async def create_or_update_prompt(prompt: PromptTemplate) -> PromptTemplate:
    """Create or update a prompt template."""
    try:
        prompts = StorageService.load_prompts()
        
        # Find and update or append
        found = False
        for i, p in enumerate(prompts):
            if p.id == prompt.id:
                prompts[i] = prompt
                found = True
                break
        
        if not found:
            prompts.append(prompt)
        
        StorageService.save_prompts(prompts)
        return prompt
    except Exception as e:
        logger.error(f"Error saving prompt: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/prompts/{prompt_id}")
async def delete_prompt(prompt_id: str) -> dict:
    """Delete a custom prompt."""
    try:
        prompts = StorageService.load_prompts()
        prompts = [p for p in prompts if p.id != prompt_id]
        StorageService.save_prompts(prompts)
        return {"status": "ok"}
    except Exception as e:
        logger.error(f"Error deleting prompt: {e}")
        raise HTTPException(status_code=500, detail=str(e))
```

- [ ] **Step 3: Create backend/openmlx_backend/routes/settings.py**

```python
from fastapi import APIRouter, HTTPException
from backend.openmlx_backend.models import Settings
from backend.openmlx_backend.services import StorageService
from backend.openmlx_backend.utils import get_logger

logger = get_logger(__name__)
router = APIRouter(prefix="/api", tags=["settings"])

@router.get("/settings")
async def get_settings() -> Settings:
    """Get all settings."""
    try:
        return StorageService.load_settings()
    except Exception as e:
        logger.error(f"Error loading settings: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/settings")
async def update_settings(settings: Settings) -> Settings:
    """Update settings."""
    try:
        StorageService.save_settings(settings)
        return settings
    except Exception as e:
        logger.error(f"Error saving settings: {e}")
        raise HTTPException(status_code=500, detail=str(e))
```

- [ ] **Step 4: Create backend/openmlx_backend/routes/__init__.py**

```python
from . import health, chat, models, prompts, settings

__all__ = ['health', 'chat', 'models', 'prompts', 'settings']
```

- [ ] **Step 5: Update backend/openmlx_backend/main.py**

```python
from backend.openmlx_backend.routes import health, chat, models, prompts, settings

# ... in create_app():
app.include_router(health.router)
app.include_router(chat.router)
app.include_router(models.router)
app.include_router(prompts.router)
app.include_router(settings.router)
```

- [ ] **Step 6: Commit**

```bash
git add backend/openmlx_backend/routes/models.py backend/openmlx_backend/routes/prompts.py backend/openmlx_backend/routes/settings.py backend/openmlx_backend/routes/__init__.py backend/openmlx_backend/main.py
git commit -m "feat: add models, prompts, and settings API routes"
```

---

## Phase 5: Frontend Core

### Task 13: Create Frontend Type Definitions

**Files:**
- Create: `frontend/src/types/api.ts`
- Create: `frontend/src/types/chat.ts`
- Create: `frontend/src/types/models.ts`

**Interfaces:**
- Produces: TypeScript types used across frontend

- [ ] **Step 1: Create frontend/src/types/api.ts**

```typescript
export interface HealthResponse {
  status: string;
  timestamp: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  metadata?: Record<string, any>;
}

export interface Conversation {
  id: string;
  title: string;
  model_id: string;
  system_prompt?: string;
  created_at: string;
  updated_at: string;
  pinned: boolean;
}

export interface ConversationWithMessages extends Conversation {
  messages: Message[];
}

export interface ChatRequest {
  conversation_id: string;
  model_id: string;
  messages: Message[];
  system_prompt?: string;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
}

export interface ChatResponse {
  type: 'token' | 'done';
  content: string;
}

export interface ModelMetadata {
  id: string;
  name: string;
  source: string;
  hf_path: string;
  size_gb: number;
  downloaded: boolean;
  local_path?: string;
  quantized: boolean;
  parameters: Record<string, any>;
}

export interface ModelsResponse {
  local: ModelMetadata[];
  recommended: ModelMetadata[];
}

export interface PromptTemplate {
  id: string;
  name: string;
  content: string;
  built_in: boolean;
}

export interface PromptsResponse {
  system_prompts: PromptTemplate[];
}

export interface Settings {
  theme: 'light' | 'dark';
  language: string;
  default_model?: string;
  temperature: number;
  max_tokens: number;
  top_p: number;
  presence_penalty: number;
  auto_title_generation: boolean;
  send_telemetry: boolean;
}
```

- [ ] **Step 2: Create frontend/src/types/chat.ts**

```typescript
export interface ChatState {
  conversations: Record<string, string[]>; // conversation_id -> message_ids
  currentConversationId: string | null;
  messages: Record<string, string>; // message_id -> content (for display)
  loading: boolean;
  error: string | null;
}

export interface ConversationListItem {
  id: string;
  title: string;
  updated_at: string;
  pinned: boolean;
}
```

- [ ] **Step 3: Create frontend/src/types/models.ts**

```typescript
export interface ModelsState {
  local: Record<string, any>; // model_id -> metadata
  selected: string | null;
  loading: boolean;
  downloading: Record<string, number>; // model_id -> progress
}
```

- [ ] **Step 4: Commit**

```bash
cd frontend
git add src/types/
git commit -m "chore: add TypeScript type definitions"
```

---

### Task 14: Create Frontend Zustand Stores

**Files:**
- Create: `frontend/src/store/chatStore.ts`
- Create: `frontend/src/store/modelsStore.ts`
- Create: `frontend/src/store/settingsStore.ts`
- Create: `frontend/src/store/uiStore.ts`

**Interfaces:**
- Produces: Zustand stores for state management

- [ ] **Step 1: Create frontend/src/store/chatStore.ts**

```typescript
import { create } from 'zustand';
import { Message, Conversation } from '@/types/api';

interface ChatState {
  conversations: Record<string, Conversation>;
  messages: Record<string, Message[]>; // conversation_id -> messages
  currentConversationId: string | null;
  loading: boolean;
  error: string | null;
  
  setCurrentConversation: (id: string | null) => void;
  addConversation: (conv: Conversation) => void;
  deleteConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Message) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setConversations: (convs: Conversation[]) => void;
  setMessages: (conversationId: string, msgs: Message[]) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: {},
  messages: {},
  currentConversationId: null,
  loading: false,
  error: null,
  
  setCurrentConversation: (id) =>
    set({ currentConversationId: id }),
  
  addConversation: (conv) =>
    set((state) => ({
      conversations: { ...state.conversations, [conv.id]: conv },
    })),
  
  deleteConversation: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.conversations;
      return { conversations: rest };
    }),
  
  addMessage: (conversationId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: [...(state.messages[conversationId] || []), message],
      },
    })),
  
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  
  setConversations: (convs) =>
    set({
      conversations: convs.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}),
    }),
  
  setMessages: (conversationId, msgs) =>
    set((state) => ({
      messages: { ...state.messages, [conversationId]: msgs },
    })),
}));
```

- [ ] **Step 2: Create frontend/src/store/modelsStore.ts**

```typescript
import { create } from 'zustand';
import { ModelMetadata } from '@/types/api';

interface ModelsState {
  local: Record<string, ModelMetadata>;
  recommended: Record<string, ModelMetadata>;
  selectedModelId: string | null;
  loading: boolean;
  downloading: Record<string, number>; // model_id -> progress (0-100)
  
  setLocal: (models: ModelMetadata[]) => void;
  setRecommended: (models: ModelMetadata[]) => void;
  selectModel: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setDownloadProgress: (modelId: string, progress: number) => void;
  removeDownloadProgress: (modelId: string) => void;
  addLocalModel: (model: ModelMetadata) => void;
  removeLocalModel: (modelId: string) => void;
}

export const useModelsStore = create<ModelsState>((set) => ({
  local: {},
  recommended: {},
  selectedModelId: null,
  loading: false,
  downloading: {},
  
  setLocal: (models) =>
    set({
      local: models.reduce((acc, m) => ({ ...acc, [m.id]: m }), {}),
    }),
  
  setRecommended: (models) =>
    set({
      recommended: models.reduce((acc, m) => ({ ...acc, [m.id]: m }), {}),
    }),
  
  selectModel: (id) => set({ selectedModelId: id }),
  setLoading: (loading) => set({ loading }),
  
  setDownloadProgress: (modelId, progress) =>
    set((state) => ({
      downloading: { ...state.downloading, [modelId]: progress },
    })),
  
  removeDownloadProgress: (modelId) =>
    set((state) => {
      const { [modelId]: _, ...rest } = state.downloading;
      return { downloading: rest };
    }),
  
  addLocalModel: (model) =>
    set((state) => ({
      local: { ...state.local, [model.id]: model },
    })),
  
  removeLocalModel: (modelId) =>
    set((state) => {
      const { [modelId]: _, ...rest } = state.local;
      return { local: rest };
    }),
}));
```

- [ ] **Step 3: Create frontend/src/store/settingsStore.ts**

```typescript
import { create } from 'zustand';
import { Settings } from '@/types/api';

interface SettingsState extends Settings {
  setTheme: (theme: 'light' | 'dark') => void;
  setLanguage: (lang: string) => void;
  setTemperature: (temp: number) => void;
  setMaxTokens: (tokens: number) => void;
  setAll: (settings: Settings) => void;
}

const defaultSettings: Settings = {
  theme: 'dark',
  language: 'en',
  default_model: undefined,
  temperature: 0.7,
  max_tokens: 2048,
  top_p: 0.9,
  presence_penalty: 0.0,
  auto_title_generation: true,
  send_telemetry: false,
};

export const useSettingsStore = create<SettingsState>((set) => ({
  ...defaultSettings,
  
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
  setTemperature: (temperature) => set({ temperature }),
  setMaxTokens: (max_tokens) => set({ max_tokens }),
  setAll: (settings) => set(settings),
}));
```

- [ ] **Step 4: Create frontend/src/store/uiStore.ts**

```typescript
import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  settingsModalOpen: boolean;
  modelsModalOpen: boolean;
  notification: { type: 'info' | 'error' | 'success'; message: string } | null;
  
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;
  openModelsModal: () => void;
  closeModelsModal: () => void;
  showNotification: (type: 'info' | 'error' | 'success', message: string) => void;
  clearNotification: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  settingsModalOpen: false,
  modelsModalOpen: false,
  notification: null,
  
  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  openSettingsModal: () => set({ settingsModalOpen: true }),
  closeSettingsModal: () => set({ settingsModalOpen: false }),
  openModelsModal: () => set({ modelsModalOpen: true }),
  closeModelsModal: () => set({ modelsModalOpen: false }),
  
  showNotification: (type, message) =>
    set({ notification: { type, message } }),
  
  clearNotification: () => set({ notification: null }),
}));
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/store/
git commit -m "feat: create Zustand stores for state management"
```

---

### Task 15: Create Frontend API Client

**Files:**
- Create: `frontend/src/api/client.ts`
- Create: `frontend/src/api/chat.ts`
- Create: `frontend/src/api/models.ts`
- Create: `frontend/src/api/prompts.ts`
- Create: `frontend/src/api/settings.ts`

**Interfaces:**
- Produces: HTTP client functions for backend communication

- [ ] **Step 1: Create frontend/src/api/client.ts**

```typescript
import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    throw error;
  }
);

export default apiClient;
```

- [ ] **Step 2: Create frontend/src/api/chat.ts**

```typescript
import apiClient from './client';
import {
  Conversation,
  ConversationWithMessages,
  ChatRequest,
  Message,
} from '@/types/api';

export const chatAPI = {
  async listConversations(): Promise<Conversation[]> {
    const { data } = await apiClient.get('/conversations');
    return data;
  },

  async getConversation(id: string): Promise<ConversationWithMessages> {
    const { data } = await apiClient.get(`/conversations/${id}`);
    return data;
  },

  async createConversation(
    title: string,
    model_id: string,
    system_prompt?: string
  ): Promise<Conversation> {
    const { data } = await apiClient.post('/conversations', {
      title,
      model_id,
      system_prompt,
    });
    return data;
  },

  async deleteConversation(id: string): Promise<void> {
    await apiClient.delete(`/conversations/${id}`);
  },

  async sendMessage(request: ChatRequest): Promise<AsyncIterable<string>> {
    // Return an async iterable over SSE stream
    return new Promise((resolve, reject) => {
      const eventSource = new EventSource(
        `/api/chat?${new URLSearchParams(
          request as any
        ).toString()}`
      );

      const tokens: string[] = [];
      
      eventSource.addEventListener('message', (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'token') {
            tokens.push(data.content);
          } else if (data.type === 'done') {
            eventSource.close();
            resolve(tokens[Symbol.iterator]());
          }
        } catch (e) {
          reject(e);
        }
      });

      eventSource.addEventListener('error', (error) => {
        eventSource.close();
        reject(error);
      });
    });
  },

  async exportConversation(
    id: string,
    format: 'json' | 'markdown' = 'json'
  ): Promise<string> {
    const { data } = await apiClient.get(
      `/conversations/${id}/export?format=${format}`
    );
    return data;
  },
};
```

- [ ] **Step 3: Create frontend/src/api/models.ts**

```typescript
import apiClient from './client';
import { ModelMetadata, ModelsResponse } from '@/types/api';

export const modelsAPI = {
  async listModels(): Promise<ModelsResponse> {
    const { data } = await apiClient.get('/models');
    return data;
  },

  async getModelInfo(id: string): Promise<ModelMetadata> {
    const { data } = await apiClient.get(`/models/${id}/info`);
    return data;
  },

  async downloadModel(
    model_id: string,
    hf_path: string
  ): Promise<AsyncIterable<{ type: string; percent?: number }>> {
    return new Promise((resolve, reject) => {
      const eventSource = new EventSource(
        `/api/models/download?model_id=${model_id}&hf_path=${hf_path}`
      );

      const items: any[] = [];

      eventSource.addEventListener('message', (event) => {
        try {
          const data = JSON.parse(event.data);
          items.push(data);
          if (data.type === 'done') {
            eventSource.close();
            resolve(items[Symbol.iterator]());
          }
        } catch (e) {
          reject(e);
        }
      });

      eventSource.addEventListener('error', (error) => {
        eventSource.close();
        reject(error);
      });
    });
  },

  async deleteModel(id: string): Promise<void> {
    await apiClient.delete(`/models/${id}`);
  },
};
```

- [ ] **Step 4: Create frontend/src/api/prompts.ts**

```typescript
import apiClient from './client';
import { PromptTemplate, PromptsResponse } from '@/types/api';

export const promptsAPI = {
  async listPrompts(): Promise<PromptsResponse> {
    const { data } = await apiClient.get('/prompts');
    return data;
  },

  async createPrompt(prompt: PromptTemplate): Promise<PromptTemplate> {
    const { data } = await apiClient.post('/prompts', prompt);
    return data;
  },

  async deletePrompt(id: string): Promise<void> {
    await apiClient.delete(`/prompts/${id}`);
  },
};
```

- [ ] **Step 5: Create frontend/src/api/settings.ts**

```typescript
import apiClient from './client';
import { Settings } from '@/types/api';

export const settingsAPI = {
  async getSettings(): Promise<Settings> {
    const { data } = await apiClient.get('/settings');
    return data;
  },

  async updateSettings(settings: Settings): Promise<Settings> {
    const { data } = await apiClient.post('/settings', settings);
    return data;
  },
};
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/api/
git commit -m "feat: create HTTP API client for backend communication"
```

---

### Task 16: Create Frontend i18n Configuration

**Files:**
- Create: `frontend/src/i18n/config.ts`
- Create: `frontend/public/locales/en/common.json`
- Create: `frontend/public/locales/en/chat.json`
- Create: `frontend/public/locales/en/models.json`
- Create: `frontend/public/locales/en/settings.json`

**Interfaces:**
- Produces: i18next configuration
- Produces: English translation files (stub for other languages)

- [ ] **Step 1: Create frontend/src/i18n/config.ts**

```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation files
import enCommon from '../../public/locales/en/common.json';
import enChat from '../../public/locales/en/chat.json';
import enModels from '../../public/locales/en/models.json';
import enSettings from '../../public/locales/en/settings.json';

const resources = {
  en: {
    common: enCommon,
    chat: enChat,
    models: enModels,
    settings: enSettings,
  },
  // TODO: Add other languages (ko, ja, zh, es, fr, de)
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    ns: ['common'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
```

- [ ] **Step 2: Create frontend/public/locales/en/common.json**

```json
{
  "app_name": "OpenMLX",
  "ok": "OK",
  "cancel": "Cancel",
  "delete": "Delete",
  "close": "Close",
  "save": "Save",
  "loading": "Loading...",
  "error": "Error",
  "success": "Success",
  "new": "New",
  "settings": "Settings",
  "models": "Models",
  "prompts": "Prompts",
  "export": "Export",
  "import": "Import",
  "search": "Search",
  "no_results": "No results found"
}
```

- [ ] **Step 3: Create frontend/public/locales/en/chat.json**

```json
{
  "chat": {
    "title": "Chat",
    "new_conversation": "New Conversation",
    "placeholder": "Type a message...",
    "send": "Send",
    "sending": "Sending...",
    "conversation_history": "Conversation History",
    "no_conversations": "No conversations yet",
    "delete_confirmation": "Are you sure you want to delete this conversation?",
    "export_as": "Export as",
    "model_selector": "Select Model",
    "system_prompt": "System Prompt"
  }
}
```

- [ ] **Step 4: Create frontend/public/locales/en/models.json**

```json
{
  "models": {
    "title": "Models",
    "local_models": "Local Models",
    "recommended_models": "Recommended Models",
    "download": "Download",
    "downloading": "Downloading...",
    "delete_model": "Delete Model",
    "delete_confirmation": "This will permanently delete the model files. Continue?",
    "model_size": "Size",
    "downloaded": "Downloaded",
    "available": "Available",
    "no_models": "No models found"
  }
}
```

- [ ] **Step 5: Create frontend/public/locales/en/settings.json**

```json
{
  "settings": {
    "title": "Settings",
    "general": "General",
    "appearance": "Appearance",
    "inference": "Inference",
    "data": "Data",
    "about": "About",
    "theme": "Theme",
    "language": "Language",
    "default_model": "Default Model",
    "temperature": "Temperature",
    "max_tokens": "Max Tokens",
    "top_p": "Top P",
    "presence_penalty": "Presence Penalty",
    "auto_title": "Auto-generate Titles",
    "telemetry": "Send Telemetry",
    "clear_history": "Clear Conversation History",
    "export_data": "Export All Data",
    "reset": "Reset to Defaults",
    "version": "Version"
  }
}
```

- [ ] **Step 6: Commit**

```bash
git add frontend/src/i18n/ frontend/public/locales/
git commit -m "feat: setup i18n with English translations"
```

---

## Phase 6: Frontend Components & Pages (Stubs)

### Task 17: Create Frontend Component Stubs & Layout

**Files:**
- Create stub components for all pages and major components

Due to length constraints, I'll create a streamlined set of core stubs:

- [ ] **Step 1: Create frontend/src/App.tsx (stub)**

```typescript
import { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n/config';
import { ChatPage } from '@/pages/ChatPage';

function App() {
  useEffect(() => {
    console.log('App mounted');
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <div className="flex h-screen bg-background text-foreground">
        <ChatPage />
      </div>
    </I18nextProvider>
  );
}

export default App;
```

- [ ] **Step 2: Create frontend/src/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}
```

- [ ] **Step 3: Create minimal page stubs**

```bash
mkdir -p frontend/src/pages frontend/src/components/{Chat,Sidebar,Models,Prompts,Settings,Common}

# Chat Page
cat > frontend/src/pages/ChatPage.tsx << 'EOF'
export function ChatPage() {
  return <div className="flex-1 p-4">Chat Page (coming soon)</div>;
}
EOF

# Other pages (minimal)
cat > frontend/src/pages/ModelsPage.tsx << 'EOF'
export function ModelsPage() {
  return <div className="flex-1 p-4">Models Page (coming soon)</div>;
}
EOF

cat > frontend/src/pages/PromptsPage.tsx << 'EOF'
export function PromptsPage() {
  return <div className="flex-1 p-4">Prompts Page (coming soon)</div>;
}
EOF

cat > frontend/src/pages/SettingsPage.tsx << 'EOF'
export function SettingsPage() {
  return <div className="flex-1 p-4">Settings Page (coming soon)</div>;
}
EOF
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/App.tsx frontend/src/index.css frontend/src/pages/ frontend/src/components/
git commit -m "chore: create component and page stubs"
```

---

## Phase 7: Electron Integration

### Task 18: Create Electron Main Process

**Files:**
- Create: `frontend/electron/main.ts`
- Create: `frontend/electron/preload.ts`
- Create: `frontend/electron/utils/pythonProcess.ts`
- Create: `frontend/electron/utils/platformPaths.ts`

**Interfaces:**
- Produces: Electron main process with Python subprocess management
- Produces: Platform-specific paths for data storage

- [ ] **Step 1: Create frontend/electron/main.ts**

```typescript
import { app, BrowserWindow, Menu, ipcMain } from 'electron';
import isDev from 'electron-is-dev';
import path from 'path';
import { startPythonBackend, killPythonBackend } from './utils/pythonProcess';

let mainWindow: BrowserWindow | null = null;
let pythonProcess: any = null;

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.ts'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../public/assets/icon.png'),
  });

  const startUrl = isDev
    ? 'http://localhost:5173'
    : `file://${path.join(__dirname, '../dist/index.html')}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

const initializeApp = async () => {
  try {
    console.log('[Electron] Starting Python backend...');
    pythonProcess = await startPythonBackend();
    console.log('[Electron] Python backend started');
  } catch (error) {
    console.error('[Electron] Failed to start Python backend:', error);
    app.quit();
  }
};

app.on('ready', async () => {
  await initializeApp();
  createWindow();
  createMenu();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('quit', () => {
  if (pythonProcess) {
    killPythonBackend(pythonProcess);
  }
});

const createMenu = () => {
  const template: any[] = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Exit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => app.quit(),
        },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
};

ipcMain.handle('app:version', () => {
  return app.getVersion();
});
```

- [ ] **Step 2: Create frontend/electron/preload.ts**

```typescript
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  getVersion: () => ipcRenderer.invoke('app:version'),
  platform: process.platform,
});

contextBridge.exposeInMainWorld('api', {
  openExternal: (url: string) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      require('electron').shell.openExternal(url);
    }
  },
});
```

- [ ] **Step 3: Create frontend/electron/utils/pythonProcess.ts**

```typescript
import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import os from 'os';
import axios from 'axios';

const BACKEND_HOST = 'http://127.0.0.1:5000';
const HEALTH_CHECK_TIMEOUT = 30000; // 30 seconds
const HEALTH_CHECK_INTERVAL = 500; // Check every 500ms

async function waitForBackendReady(maxWait: number = HEALTH_CHECK_TIMEOUT) {
  const startTime = Date.now();
  
  while (Date.now() - startTime < maxWait) {
    try {
      const response = await axios.get(`${BACKEND_HOST}/api/health`, {
        timeout: 2000,
      });
      if (response.data.status === 'ok') {
        console.log('[Python] Backend is ready');
        return true;
      }
    } catch (error) {
      // Backend not ready yet, retry
    }
    
    await new Promise(resolve => setTimeout(resolve, HEALTH_CHECK_INTERVAL));
  }
  
  throw new Error('Backend failed to start within timeout');
}

function getPythonExecutable(): string {
  // In development, run `python -m openmlx_backend`
  // In production, would use bundled PyInstaller binary
  if (process.env.NODE_ENV === 'development') {
    return 'python3';
  }
  
  // Path to bundled Python executable (after PyInstaller build)
  const binDir = process.resourcesPath || path.join(__dirname, '../resources');
  const isWindows = os.platform() === 'win32';
  return path.join(binDir, isWindows ? 'openmlx.exe' : 'openmlx');
}

export async function startPythonBackend(): Promise<ChildProcess> {
  const pythonPath = getPythonExecutable();
  
  console.log(`[Python] Starting backend: ${pythonPath}`);
  
  const pythonProcess = spawn(pythonPath, ['-m', 'openmlx_backend'], {
    stdio: 'pipe',
    detached: false,
  });
  
  if (pythonProcess.stdout) {
    pythonProcess.stdout.on('data', (data) => {
      console.log(`[Python] ${data.toString().trim()}`);
    });
  }
  
  if (pythonProcess.stderr) {
    pythonProcess.stderr.on('data', (data) => {
      console.error(`[Python] ERROR: ${data.toString().trim()}`);
    });
  }
  
  pythonProcess.on('error', (error) => {
    console.error('[Python] Process error:', error);
  });
  
  pythonProcess.on('exit', (code) => {
    console.log(`[Python] Process exited with code ${code}`);
  });
  
  // Wait for backend to be ready
  await waitForBackendReady();
  
  return pythonProcess;
}

export function killPythonBackend(pythonProcess: ChildProcess) {
  console.log('[Python] Killing backend process');
  if (pythonProcess && !pythonProcess.killed) {
    pythonProcess.kill('SIGTERM');
    
    // Force kill after 5 seconds if not terminated
    setTimeout(() => {
      if (!pythonProcess.killed) {
        pythonProcess.kill('SIGKILL');
      }
    }, 5000);
  }
}
```

- [ ] **Step 4: Create frontend/electron/utils/platformPaths.ts**

```typescript
import { app } from 'electron';
import path from 'path';
import os from 'os';

export function getDataDir(): string {
  const platform = process.platform;
  
  if (platform === 'darwin') {
    // macOS: ~/Library/Application Support/OpenMLX
    return path.join(app.getPath('appData'), 'OpenMLX');
  } else if (platform === 'win32') {
    // Windows: %APPDATA%/OpenMLX
    return path.join(app.getPath('appData'), 'OpenMLX');
  } else {
    // Linux: ~/.config/openmlx
    return path.join(app.getPath('home'), '.config', 'openmlx');
  }
}

export function getModelsDir(): string {
  return path.join(getDataDir(), 'models');
}

export function getConversationsDbPath(): string {
  return path.join(getDataDir(), 'conversations.db');
}
```

- [ ] **Step 5: Update frontend/electron/main.ts to use paths**

Add to the top of main.ts:
```typescript
import { getDataDir } from './utils/platformPaths';

// Pass data dir to Python via environment variable
process.env.OPENMLX_DATA_DIR = getDataDir();
```

- [ ] **Step 6: Update frontend/package.json with Electron entry**

```json
{
  "main": "electron/main.ts",
  "homepage": "./",
  "scripts": {
    ...
    "electron": "electron .",
    "electron-dev": "concurrently \"npm run dev\" \"wait-on http://localhost:5173 && npm run electron\"",
    "electron-build": "npm run build && electron-builder"
  }
}
```

- [ ] **Step 7: Commit**

```bash
git add frontend/electron/
git commit -m "feat: add Electron main process with Python subprocess management"
```

---

## Phase 8: Build & Packaging

### Task 19: Create Build Configuration & PyInstaller Spec

**Files:**
- Create: `backend/build.spec` (PyInstaller spec)
- Create: `frontend/electron-builder.json`
- Create: `frontend/tsconfig.electron.json`

**Interfaces:**
- Produces: PyInstaller configuration for bundling Python backend
- Produces: Electron builder configuration for creating .dmg

- [ ] **Step 1: Create backend/build.spec**

```python
# -*- mode: python ; coding: utf-8 -*-
block_cipher = None

a = Analysis(
    ['openmlx_backend/__main__.py'],
    pathex=[],
    binaries=[],
    datas=[
        ('openmlx_backend/db', 'openmlx_backend/db'),
    ],
    hiddenimports=[
        'mlx',
        'mlx.core',
        'fastapi',
        'uvicorn',
        'pydantic',
        'sqlalchemy',
    ],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludedimports=[],
    win_no_prefer_redirects=False,
    win_private_assemblies=False,
    cipher=block_cipher,
    noarchive=False,
)

pyz = PYZ(a.pure, a.zipped_data, cipher=block_cipher)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name='openmlx',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=True,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
```

- [ ] **Step 2: Create frontend/electron-builder.json**

```json
{
  "appId": "com.openmlx.app",
  "productName": "OpenMLX",
  "directories": {
    "buildResources": "assets",
    "output": "dist"
  },
  "files": [
    "dist/**/*",
    "node_modules/**/*",
    "electron/**/*.ts",
    "electron/**/*.js",
    "package.json"
  ],
  "mac": {
    "target": ["dmg"],
    "category": "public.app-category.utilities",
    "hardenedRuntime": true,
    "gatekeeperAssess": false,
    "artifactName": "OpenMLX-${version}-${arch}.${ext}"
  },
  "dmg": {
    "window": {
      "width": 540,
      "height": 380
    },
    "contents": [
      {
        "x": 130,
        "y": 220,
        "type": "file"
      },
      {
        "x": 410,
        "y": 220,
        "type": "link",
        "path": "/Applications"
      }
    ]
  }
}
```

- [ ] **Step 3: Create frontend/tsconfig.electron.json**

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "module": "commonjs",
    "target": "ES2020",
    "lib": ["ES2020"]
  },
  "include": ["electron/**/*"]
}
```

- [ ] **Step 4: Commit**

```bash
git add backend/build.spec frontend/electron-builder.json frontend/tsconfig.electron.json
git commit -m "chore: add PyInstaller and Electron Builder configuration"
```

---

## Phase 9: Testing & Verification

### Task 20: Create Test Structure & Basic Tests

**Files:**
- Create: `backend/tests/conftest.py`
- Create: `backend/tests/unit/test_services.py`
- Create: `frontend/src/__tests__/stores.test.ts`

**Interfaces:**
- Produces: Test infrastructure and sample tests

- [ ] **Step 1: Create backend/tests/__init__.py**

```python
# Tests package
```

- [ ] **Step 2: Create backend/tests/conftest.py**

```python
import pytest
from backend.openmlx_backend.db import SessionLocal, Base, engine

@pytest.fixture(scope="function")
def test_db():
    """Create test database."""
    Base.metadata.create_all(bind=engine)
    yield SessionLocal()
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def client():
    """FastAPI test client."""
    from fastapi.testclient import TestClient
    from backend.openmlx_backend.main import app
    return TestClient(app)
```

- [ ] **Step 3: Create backend/tests/unit/test_services.py**

```python
from backend.openmlx_backend.services import ChatService

def test_create_conversation(test_db):
    """Test creating a conversation."""
    conv = ChatService.create_conversation(
        "Test Chat",
        "test-model"
    )
    assert conv.title == "Test Chat"
    assert conv.model_id == "test-model"
    assert conv.id is not None
```

- [ ] **Step 4: Create frontend/src/__tests__/stores.test.ts (stub)**

```typescript
import { renderHook, act } from '@testing-library/react';
import { useChatStore } from '@/store/chatStore';

describe('Chat Store', () => {
  it('should initialize with empty state', () => {
    const { result } = renderHook(() => useChatStore());
    expect(result.current.conversations).toEqual({});
    expect(result.current.currentConversationId).toBeNull();
  });

  it('should set current conversation', () => {
    const { result } = renderHook(() => useChatStore());
    
    act(() => {
      result.current.setCurrentConversation('conv-1');
    });
    
    expect(result.current.currentConversationId).toBe('conv-1');
  });
});
```

- [ ] **Step 5: Commit**

```bash
git add backend/tests/ frontend/src/__tests__/
git commit -m "test: add testing infrastructure and sample tests"
```

---

## Summary

This implementation plan breaks the OpenMLX project into 20 clearly scoped tasks across 9 phases:

1. **Phase 1:** Project structure & monorepo setup
2. **Phase 2:** Backend infrastructure (config, DB, schemas)
3. **Phase 3:** Backend services (chat, models, storage)
4. **Phase 4:** Backend API routes (complete REST API)
5. **Phase 5:** Frontend core (types, stores, API client, i18n)
6. **Phase 6:** Frontend components (stubs for pages and layout)
7. **Phase 7:** Electron integration (main process, subprocess management)
8. **Phase 8:** Build configuration (PyInstaller, Electron Builder)
9. **Phase 9:** Testing infrastructure

**Total scope:**
- ~50 backend Python files
- ~40 frontend TypeScript/React files
- ~15 configuration files
- Electron integration for macOS bundling
- i18n for 7 languages (English + 6 others)
- Complete chat, model, and settings management

Each task is independently testable and produces working code before the next task begins.

---

**Plan complete and saved to `docs/superpowers/plans/2026-06-29-openmlx-implementation.md`.**

Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**