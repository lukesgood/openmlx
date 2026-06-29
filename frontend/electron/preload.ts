/**
 * Electron preload script
 * Provides safe IPC bridge between renderer and main process
 */

import { contextBridge, ipcRenderer } from 'electron';

// Define API object to expose to renderer process
const api = {
  // Backend communication
  checkBackendHealth: () => ipcRenderer.invoke('backend-health'),
  getBackendUrl: () => ipcRenderer.invoke('get-backend-url'),

  // App information
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getPlatformPaths: () => ipcRenderer.invoke('get-platform-paths'),

  // File operations
  openFile: () => ipcRenderer.invoke('dialog-open-file'),
  saveFile: (filename: string) => ipcRenderer.invoke('dialog-save-file', filename),

  // Window controls
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),

  // Event listeners
  onBackendStatusChange: (callback: (status: boolean) => void) => {
    ipcRenderer.on('backend-status-changed', (_, status) => callback(status));
  },

  // Logging
  log: (message: string, data?: unknown) => {
    ipcRenderer.send('app-log', message, data);
  },
};

// Expose API to window object for use in renderer process
contextBridge.exposeInMainWorld('electron', api);

// Define types for TypeScript
declare global {
  interface Window {
    electron: typeof api;
  }
}

export type ElectronAPI = typeof api;
