# OpenMLX Design Specification

**Date:** 2026-06-29  
**Status:** Approved  
**Scope:** Full feature parity with Open Web UI, MLX-powered backend, shadcn/ui frontend, macOS Electron app

---

## 1. Overview

OpenMLX is a desktop application for running and interacting with large language models locally on macOS using MLX (Apple's machine learning framework). It provides a user interface comparable to Open Web UI with full model management, conversation history, prompt library, and settings—packaged as a native macOS app.

**Target Users:** Researchers, developers, and AI enthusiasts who want to run local LLMs on Mac with a polished, feature-rich interface.

**Distribution:** GitHub releases as .dmg (DMG installer) for seamless macOS installation.

---

## 2. Architecture

### 2.1 System Overview

```
┌─────────────────────────────────────────┐
│  OpenMLX.app (macOS Bundle)             │
├─────────────────────────────────────────┤
│ Electron (Main + Renderer)              │
│ ├─ React UI (shadcn components)         │
│ └─ HTTP Client (localhost:5000)         │
├─────────────────────────────────────────┤
│ Python + FastAPI (subprocess)           │
│ ├─ MLX Model loading/inference          │
│ ├─ Chat endpoints                       │
│ ├─ Model management                     │
│ └─ Data persistence layer               │
├─────────────────────────────────────────┤
│ Data (~/Library/Application Support)    │
│ ├─ models/                              │
│ ├─ conversations/                       │
│ ├─ prompts/                             │
│ └─ settings.json                        │
└─────────────────────────────────────────┘
```

### 2.2 Process Lifecycle

1. User launches OpenMLX.app
2. Electron main process starts and spawns Python backend as subprocess: `python -m openmlx_backend`
3. Frontend makes health-check requests (10s timeout with retry) to `http://localhost:5000/api/health`
4. Once backend is ready, UI becomes interactive
5. User can start chatting, managing models, and configuring settings
6. On app quit, Electron gracefully terminates Python process

### 2.3 Communication Layer

**Protocol:** HTTP/REST over localhost (http://127.0.0.1:5000)  
**Why:** Simple, debuggable, allows independent backend testing, fast enough for local IPC

---

## 3. Frontend Architecture

### 3.1 Technology Stack

| Component | Technology |
|-----------|-----------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite |
| Desktop Shell | Electron 28+ |
| UI Components | shadcn/ui |
| Styling | Tailwind CSS |
| State Management | Zustand |
| HTTP Client | Axios |
| Internationalization | i18next + react-i18next |

### 3.2 File Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Chat/
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── MessageList.tsx
│   │   │   └── ModelSelector.tsx
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── ConversationList.tsx
│   │   │   └── NewChatButton.tsx
│   │   ├── Models/
│   │   │   ├── ModelsPage.tsx
│   │   │   ├── ModelDownloader.tsx
│   │   │   └── LocalModelsList.tsx
│   │   ├── Prompts/
│   │   │   ├── PromptsPage.tsx
│   │   │   └── PromptEditor.tsx
│   │   ├── Settings/
│   │   │   ├── SettingsModal.tsx
│   │   │   ├── GeneralSettings.tsx
│   │   │   ├── ThemeSettings.tsx
│   │   │   └── DataManagement.tsx
│   │   └── Common/
│   │       ├── Header.tsx
│   │       ├── Loading.tsx
│   │       └── ErrorBoundary.tsx
│   ├── pages/
│   │   ├── ChatPage.tsx
│   │   ├── ModelsPage.tsx
│   │   ├── PromptsPage.tsx
│   │   └── SettingsPage.tsx
│   ├── store/
│   │   ├── chatStore.ts
│   │   ├── modelsStore.ts
│   │   ├── settingsStore.ts
│   │   └── uiStore.ts
│   ├── api/
│   │   ├── client.ts
│   │   ├── chat.ts
│   │   ├── models.ts
│   │   ├── prompts.ts
│   │   └── settings.ts
│   ├── hooks/
│   │   ├── useChat.ts
│   │   ├── useModels.ts
│   │   ├── useBackendHealth.ts
│   │   └── useTranslation.ts
│   ├── i18n/
│   │   ├── config.ts
│   │   └── locales/
│   │       ├── en/
│   │       ├── ko/
│   │       ├── ja/
│   │       ├── zh/
│   │       ├── es/
│   │       ├── fr/
│   │       └── de/
│   ├── types/
│   │   ├── chat.ts
│   │   ├── models.ts
│   │   └── api.ts
│   ├── App.tsx
│   └── main.tsx
├── electron/
│   ├── main.ts (Electron main process)
│   ├── preload.ts (IPC bridge)
│   └── utils/
│       ├── pythonProcess.ts
│       └── platformPaths.ts
├── public/
│   ├── locales/ (i18n translation files)
│   └── assets/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── electron-builder.json
```

### 3.3 Core Pages

**1. Chat Page** (default)
- Sidebar: conversation list, new chat button, settings/models access
- Main: chat window with message history, input area
- Model selector: dropdown in header or sidebar
- Features:
  - Send message, get streaming response
  - Edit/delete messages
  - Copy message content
  - Export conversation
  - Regenerate last response

**2. Models Page**
- List all available local models with metadata (size, type, status)
- Download models from Hugging Face Hub
- Delete models with confirmation
- Model info: parameters, quantization status, hardware requirements
- One-click download with progress indicator

**3. Prompts Page**
- System prompt library (presets + custom)
- Edit/create/delete prompts
- Quick apply prompt to current conversation
- Import/export prompts as JSON

**4. Settings Page**
- **General:** Default model, auto-title generation, telemetry
- **Appearance:** Theme (light/dark), language selection
- **Inference:** Temperature, max_tokens, top_p, presence_penalty
- **Data:** Clear conversation history, export all data, reset settings
- **About:** Version, links, feedback

### 3.4 Internationalization (i18n)

**Supported Languages:** English, Korean, Japanese, Chinese (Simplified), Spanish, French, German

**Implementation:**
- Library: `i18next` + `react-i18next`
- Language detection: System locale on first launch, user override in settings
- Files: JSON translation files in `public/locales/{lang}/` by feature (common.json, chat.json, models.json, etc.)

**Scope:** UI strings only. Model outputs and conversations remain in original language.

**Example usage:**
```typescript
import { useTranslation } from 'react-i18next';

function ChatWindow() {
  const { t } = useTranslation('chat');
  return <div>{t('chat.title')}</div>;
}
```

### 3.5 State Management (Zustand)

**Stores:**
- `chatStore` — current conversation, messages, loading state
- `modelsStore` — available models, selected model, model metadata
- `settingsStore` — user settings, theme, language, inference parameters
- `uiStore` — sidebar visibility, modal state, notifications

**Pattern:**
```typescript
import create from 'zustand';

export const useChatStore = create((set) => ({
  messages: [],
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  // ...
}));
```

### 3.6 Error Handling & Resilience

- **Backend unavailable:** Show reconnection banner, health-check loop every 5s, auto-reconnect
- **Model loading fails:** Display user-friendly error with retry option
- **Network error (rare locally):** Queue messages, retry on reconnect
- **Invalid response:** Graceful fallback, log error for debugging

---

## 4. Backend Architecture

### 4.1 Technology Stack

| Component | Technology |
|-----------|-----------|
| Framework | FastAPI |
| Python | 3.11+ |
| ML Library | MLX |
| Database | SQLite (better-sqlite3) |
| Bundling | PyInstaller |

### 4.2 File Structure

```
backend/
├── openmlx_backend/
│   ├── __main__.py (entry point)
│   ├── main.py (FastAPI app setup)
│   ├── config.py (paths, settings)
│   ├── models/
│   │   ├── schemas.py (Pydantic models)
│   │   ├── chat.py
│   │   ├── model.py
│   │   └── prompt.py
│   ├── routes/
│   │   ├── chat.py (POST /api/chat)
│   │   ├── models.py (GET/DELETE /api/models)
│   │   ├── prompts.py (GET /api/prompts)
│   │   ├── settings.py (GET/POST /api/settings)
│   │   └── health.py (GET /api/health)
│   ├── services/
│   │   ├── chat_service.py (message handling, streaming)
│   │   ├── model_service.py (MLX model loading, inference)
│   │   ├── download_service.py (HF model download)
│   │   └── storage_service.py (DB, file I/O)
│   ├── db/
│   │   ├── models.py (SQLAlchemy/SQLite ORM)
│   │   └── migrations.py
│   └── utils/
│       ├── logger.py
│       └── errors.py
├── tests/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
├── requirements.txt
├── pyproject.toml
└── setup.py
```

### 4.3 API Endpoints

All endpoints return JSON.

#### Health & Status
- `GET /api/health` — Returns `{status: "ok", timestamp: <iso>}`

#### Chat
- `POST /api/chat` — Send message, get streaming response
  - Body: `{conversation_id: string, model_id: string, messages: Message[], system_prompt?: string, temperature?: number, max_tokens?: number}`
  - Response: Server-Sent Events (SSE) stream with `{type: "token" | "done", content: string}`
  
- `GET /api/conversations` — List all conversations
  - Response: `[{id, title, model_id, created_at, updated_at, pinned}]`
  
- `POST /api/conversations` — Create or save conversation
  - Body: `{id?: string, title: string, model_id: string, messages: Message[]}`
  - Response: `{id, title, ...}`
  
- `DELETE /api/conversations/{id}` — Delete conversation
- `GET /api/conversations/{id}` — Get conversation with all messages

#### Models
- `GET /api/models` — List all available models (local + remote HF recommendations)
  - Response: `{local: [...], recommended: [...]}`
  
- `POST /api/models/download` — Download model from Hugging Face
  - Body: `{model_id: string, hf_path: string}` (e.g., hf_path: "mistralai/Mistral-7B-Instruct")
  - Response: SSE stream with download progress `{type: "progress" | "done", percent: number}`
  
- `DELETE /api/models/{model_id}` — Delete local model
- `GET /api/models/{model_id}/info` — Get model metadata

#### Prompts
- `GET /api/prompts` — List all system prompts (built-in + custom)
  - Response: `{system_prompts: [{id, name, content}]}`
  
- `POST /api/prompts` — Create/update prompt
- `DELETE /api/prompts/{id}` — Delete custom prompt

#### Settings
- `GET /api/settings` — Get all settings
- `POST /api/settings` — Update settings
  - Body: `{theme, default_model, temperature, max_tokens, ...}`

#### Export
- `GET /api/export/conversations` — Export all conversations as JSON
- `GET /api/conversations/{id}/export?format=markdown|json` — Export single conversation

### 4.4 Data Models

**SQLite Database (`conversations.db`):**

```sql
CREATE TABLE conversations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  model_id TEXT NOT NULL,
  system_prompt TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  pinned BOOLEAN DEFAULT 0
);

CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  metadata TEXT
);
```

**Models Metadata (`models.json`):**
```json
{
  "models": [
    {
      "id": "mistral-7b",
      "name": "Mistral 7B",
      "source": "huggingface",
      "hf_path": "mistralai/Mistral-7B-Instruct-v0.1",
      "size_gb": 14.5,
      "downloaded": true,
      "local_path": "~/Library/Application Support/OpenMLX/models/mistral-7b",
      "quantized": false,
      "parameters": {
        "architecture": "transformer",
        "vocab_size": 32000
      }
    }
  ]
}
```

**Prompts (`prompts.json`):**
```json
{
  "system_prompts": [
    {
      "id": "default",
      "name": "Default Assistant",
      "content": "You are a helpful, harmless, and honest assistant.",
      "built_in": true
    },
    {
      "id": "code-expert",
      "name": "Code Expert",
      "content": "You are an expert programmer...",
      "built_in": false
    }
  ]
}
```

**Settings (`settings.json`):**
```json
{
  "theme": "dark",
  "language": "en",
  "default_model": "mistral-7b",
  "temperature": 0.7,
  "max_tokens": 2048,
  "top_p": 0.9,
  "presence_penalty": 0.0,
  "auto_title_generation": true,
  "send_telemetry": false
}
```

### 4.5 Error Handling

- **400 Bad Request** — Invalid input, missing required fields
- **404 Not Found** — Model/conversation not found
- **500 Internal Server Error** — Model loading failure, inference error
- **503 Service Unavailable** — MLX not initialized

All errors return: `{error: string, detail?: string, code?: string}`

---

## 5. Electron Integration

### 5.1 Main Process (`electron/main.ts`)

**Responsibilities:**
- Create application window
- Spawn and manage Python backend subprocess
- Handle app lifecycle (quit, minimize, etc.)
- Manage auto-updates (electron-updater)

**Key code patterns:**
```typescript
import { app, BrowserWindow } from 'electron';
import { startPythonBackend } from './utils/pythonProcess';

let mainWindow;
let pythonProcess;

app.on('ready', async () => {
  pythonProcess = await startPythonBackend();
  mainWindow = new BrowserWindow({
    webPreferences: { preload: path.join(__dirname, 'preload.ts') }
  });
  mainWindow.loadURL(isDev ? 'http://localhost:5173' : `file://${path.join(__dirname, '../dist/index.html')}`);
});

app.on('quit', () => {
  pythonProcess?.kill();
});
```

### 5.2 Preload Script (`electron/preload.ts`)

Minimal bridge between renderer and main process, used for:
- Triggering app quit
- Opening external links safely
- (Most communication is via HTTP, not IPC)

### 5.3 Python Process Management (`electron/utils/pythonProcess.ts`)

```typescript
export async function startPythonBackend(): Promise<ChildProcess> {
  const pythonPath = getPythonExecutable(); // From bundled PyInstaller binary
  const process = spawn(pythonPath, ['-m', 'openmlx_backend']);
  
  // Wait for backend to be ready (health check)
  await waitForBackendReady();
  return process;
}
```

### 5.4 Platform Paths (`electron/utils/platformPaths.ts`)

```typescript
export function getDataDir(): string {
  return path.join(app.getPath('appData'), 'OpenMLX');
}

export function getModelsDir(): string {
  return path.join(getDataDir(), 'models');
}

export function getConversationsDbPath(): string {
  return path.join(getDataDir(), 'conversations.db');
}
```

---

## 6. Bundling & Deployment

### 6.1 Development Setup

```bash
# Frontend
npm install
npm run dev:frontend  # Runs Vite dev server on :5173

# Backend
pip install -r backend/requirements.txt
npm run dev:backend  # Runs FastAPI on :5000

# Full app (parallel)
npm run dev  # Runs both frontend and backend
```

### 6.2 Production Build

```bash
npm run build         # Build frontend (Vite)
npm run build:backend # Build Python backend (PyInstaller)
npm run package       # Create .dmg with electron-builder
```

**Output:**
- `dist/OpenMLX-x.x.x.dmg` — Installable DMG for macOS
- `dist/OpenMLX-x.x.x-universal.dmg` — Universal (Intel + ARM)

### 6.3 Python Bundling (PyInstaller)

```bash
pyinstaller \
  --onefile \
  --hidden-import=mlx \
  --hidden-import=fastapi \
  --collect-all=openmlx_backend \
  backend/openmlx_backend/__main__.py \
  -o build/
```

Output binary is placed in Electron app bundle at build time.

### 6.4 Electron Builder Configuration (`electron-builder.json`)

```json
{
  "appId": "com.openmlx.app",
  "productName": "OpenMLX",
  "directories": {
    "buildResources": "assets",
    "output": "dist"
  },
  "mac": {
    "target": ["dmg"],
    "category": "public.app-category.utilities",
    "hardenedRuntime": true,
    "gatekeeperAssess": false
  },
  "dmg": {
    "window": { "width": 540, "height": 380 },
    "contents": [
      { "x": 130, "y": 220, "type": "file" },
      { "x": 410, "y": 220, "type": "link", "path": "/Applications" }
    ]
  }
}
```

### 6.5 GitHub Release Workflow

- Push to `main` → GitHub Actions builds & notarizes macOS app
- Artifacts uploaded to GitHub Releases
- Users download .dmg, double-click to install
- Auto-update checks on app startup (optional)

---

## 7. MVP Feature Checklist

### Phase 1 (Launch)
- [x] Chat with MLX models
- [x] Model switching mid-conversation
- [x] Conversation history (list, search, delete, pin)
- [x] System prompt customization & library
- [x] Export conversations (JSON, Markdown)
- [x] Settings (theme, model, temperature, max_tokens)
- [x] Prompt templates (built-in + custom)
- [x] i18n (7 languages)
- [x] Health check & backend resilience
- [x] Model download from Hugging Face
- [x] Error handling & user feedback

### Phase 2 (Post-launch, not in scope)
- Auto-generated conversation titles
- Conversation sharing
- Keyboard shortcuts
- Conversation tagging/organization
- Full-text search across conversations
- Auto-download recommended models on first launch
- Web UI (separate from Electron)
- Multi-user/auth
- Cloud sync

---

## 8. Testing Strategy

### 8.1 Frontend (Jest + React Testing Library)

- Component tests: input, button, message list behavior
- Integration tests: chat flow, model switching, settings updates
- Store tests: Zustand actions and state updates
- Hook tests: `useChat`, `useBackendHealth`

### 8.2 Backend (Pytest)

- Unit tests: model loading, message formatting, storage
- Integration tests: API endpoints with mock MLX
- Streaming tests: SSE responses, token generation
- Database tests: migrations, queries

### 8.3 E2E (Playwright or Spectron)

- App launch & backend startup
- Chat flow: send message, receive response
- Model switching
- Conversation persistence
- Export functionality

### 8.4 Manual Testing

- New model download
- Backend crash recovery
- Offline (no model loaded)
- Settings persistence across restarts

---

## 9. Security & Privacy

- **No telemetry by default** (user opt-in only)
- **Local-only data** — No cloud sync unless explicitly enabled
- **Code signing & notarization** — macOS release builds
- **Dependencies locked** — Reproducible builds
- **No external API calls** unless user opts in

---

## 10. Success Criteria

- ✅ Application launches and connects to backend within 10 seconds
- ✅ Can chat with any loaded MLX model
- ✅ Download and switch between models seamlessly
- ✅ Conversations persist across sessions
- ✅ UI is responsive and doesn't freeze during inference
- ✅ Export in Markdown and JSON formats
- ✅ Works offline once models are downloaded
- ✅ Supports 7 languages with proper locale detection
- ✅ All i18n strings are translatable (no hardcoded text)
- ✅ Zero production errors in first week (telemetry-based)

---

## 11. Out of Scope (v1)

- Multi-user accounts or authentication
- Cloud storage or sync
- Web UI (Electron only)
- Audio input/output
- Vision models or image generation
- Integration with OpenAI, Claude, or other external APIs
- Linux or Windows support (macOS only)
- GPU acceleration beyond MLX defaults

---

## 12. Technology Rationale

| Decision | Why |
|----------|-----|
| Electron | Native macOS app experience, easier to bundle Python backend |
| React + shadcn | Fast dev, beautiful components, large ecosystem |
| FastAPI | Simple async HTTP framework, good for ML workloads |
| SQLite | Lightweight, zero-config, good for local data |
| Zustand | Minimal state management, better than Redux for this scale |
| MLX | Apple's native ML framework, best performance on Mac silicon |
| Vite | Fast builds, excellent DX |
| i18next | Mature i18n solution, widespread adoption |

---

## 13. Next Steps

1. **Writing:** Create implementation plan with detailed build sequence
2. **Setup:** Initialize monorepo structure (frontend, backend, electron)
3. **Backend:** Scaffold FastAPI, set up model loading and chat endpoint
4. **Frontend:** Build components, integrate with backend API
5. **Integration:** Connect Electron main process, bundle Python backend
6. **Testing:** Write tests for critical paths
7. **Release:** Set up GitHub Actions, create .dmg, publish

---

**Document version:** 1.0  
**Last updated:** 2026-06-29  
**Status:** Ready for implementation planning
