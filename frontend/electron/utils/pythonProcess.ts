/**
 * Python backend process management
 * Spawns and monitors Python backend subprocess
 */

import { spawn, ChildProcess } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

let pythonProcess: ChildProcess | null = null;
const BACKEND_PORT = 8000;
const BACKEND_URL = `http://localhost:${BACKEND_PORT}/api`;
const MAX_RETRIES = 30;
const RETRY_DELAY = 1000; // 1 second

/**
 * Get the Python backend executable path
 */
function getPythonBackendPath(): string {
  const isDev = process.env.NODE_ENV === 'development';

  if (isDev) {
    // In development, Python backend is in backend/ directory
    return path.resolve(__dirname, '../../../backend/openmlx_backend/__main__.py');
  } else {
    // In production, backend binary might be included or use system Python
    const appPath = path.dirname(process.execPath);
    const backendPath = path.join(appPath, 'backend');
    return backendPath;
  }
}

/**
 * Check if backend is healthy
 */
async function isBackendHealthy(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Wait for backend to be ready
 */
async function waitForBackend(retries: number = MAX_RETRIES): Promise<boolean> {
  console.log('Waiting for backend to be ready...');

  for (let i = 0; i < retries; i++) {
    const isHealthy = await isBackendHealthy();
    if (isHealthy) {
      console.log('Backend is ready!');
      return true;
    }

    console.log(`Backend health check failed (attempt ${i + 1}/${retries}), retrying...`);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
  }

  console.error('Backend failed to start after maximum retries');
  return false;
}

/**
 * Spawn Python backend process
 */
function spawnPythonBackend(): ChildProcess {
  const backendPath = getPythonBackendPath();
  console.log(`Spawning Python backend from: ${backendPath}`);

  // Determine Python executable
  const pythonExe = process.platform === 'win32' ? 'python' : 'python3';

  const env = {
    ...process.env,
    PYTHONUNBUFFERED: '1',
    PORT: String(BACKEND_PORT),
  };

  let childProcess: ChildProcess;

  if (process.platform === 'win32' && !backendPath.endsWith('.py')) {
    // Windows executable
    childProcess = spawn(backendPath, [], { env });
  } else {
    // Python script
    childProcess = spawn(pythonExe, [backendPath], { env });
  }

  // Handle stdout
  childProcess.stdout?.on('data', (data) => {
    console.log(`[Python Backend] ${data.toString().trim()}`);
  });

  // Handle stderr
  childProcess.stderr?.on('data', (data) => {
    console.error(`[Python Backend Error] ${data.toString().trim()}`);
  });

  // Handle process exit
  childProcess.on('exit', (code) => {
    console.log(`Python backend process exited with code ${code}`);
    pythonProcess = null;
  });

  // Handle process error
  childProcess.on('error', (error) => {
    console.error('Failed to start Python backend:', error);
    pythonProcess = null;
  });

  return childProcess;
}

/**
 * Ensure Python backend is running and healthy
 */
export async function ensurePythonBackend(): Promise<string> {
  try {
    // Check if backend is already running
    const isHealthy = await isBackendHealthy();
    if (isHealthy) {
      console.log('Backend already running');
      return BACKEND_URL;
    }

    // Spawn new backend process
    pythonProcess = spawnPythonBackend();

    // Wait for backend to be ready
    const ready = await waitForBackend();
    if (!ready) {
      throw new Error('Backend failed to start');
    }

    return BACKEND_URL;
  } catch (error) {
    console.error('Error ensuring backend:', error);
    throw error;
  }
}

/**
 * Stop Python backend process
 */
export function stopPythonBackend(): void {
  if (pythonProcess) {
    console.log('Stopping Python backend...');
    pythonProcess.kill();
    pythonProcess = null;
  }
}

/**
 * Get Python backend process
 */
export function getPythonProcess(): ChildProcess | null {
  return pythonProcess;
}

/**
 * Get backend URL
 */
export function getBackendUrl(): string {
  return BACKEND_URL;
}
