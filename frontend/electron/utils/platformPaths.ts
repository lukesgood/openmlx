/**
 * Platform-aware path utilities
 * Provides paths for different operating systems
 */

import * as path from 'path';
import * as os from 'os';
import { app } from 'electron';

export interface PlatformPaths {
  home: string;
  appData: string;
  documents: string;
  downloads: string;
  cache: string;
  logs: string;
  temp: string;
}

/**
 * Get platform-specific paths
 */
export function getPlatformPaths(): PlatformPaths {
  const homeDir = os.homedir();
  const platform = process.platform;
  const appName = 'openmlx';

  let appData: string;
  let cache: string;
  let logs: string;

  switch (platform) {
    case 'darwin': // macOS
      appData = path.join(homeDir, 'Library', 'Application Support', appName);
      cache = path.join(homeDir, 'Library', 'Caches', appName);
      logs = path.join(homeDir, 'Library', 'Logs', appName);
      break;

    case 'linux':
      appData = path.join(homeDir, '.config', appName);
      cache = path.join(homeDir, '.cache', appName);
      logs = path.join(homeDir, '.local', 'share', appName, 'logs');
      break;

    case 'win32': // Windows
      const appDataEnv = process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming');
      appData = path.join(appDataEnv, appName);
      cache = path.join(process.env.LOCALAPPDATA || path.join(homeDir, 'AppData', 'Local'), appName, 'cache');
      logs = path.join(appData, 'logs');
      break;

    default:
      // Fallback for unknown platforms
      appData = path.join(homeDir, `.${appName}`);
      cache = path.join(homeDir, `.${appName}`, 'cache');
      logs = path.join(homeDir, `.${appName}`, 'logs');
  }

  return {
    home: homeDir,
    appData,
    documents: path.join(homeDir, 'Documents'),
    downloads: path.join(homeDir, 'Downloads'),
    cache,
    logs,
    temp: os.tmpdir(),
  };
}

/**
 * Get app data directory
 */
export function getAppDataDir(): string {
  return getPlatformPaths().appData;
}

/**
 * Get cache directory
 */
export function getCacheDir(): string {
  return getPlatformPaths().cache;
}

/**
 * Get logs directory
 */
export function getLogsDir(): string {
  return getPlatformPaths().logs;
}

/**
 * Get model storage directory
 */
export function getModelsDir(): string {
  const appData = getAppDataDir();
  return path.join(appData, 'models');
}

/**
 * Get database file path
 */
export function getDatabasePath(): string {
  const appData = getAppDataDir();
  return path.join(appData, 'openmlx.db');
}

/**
 * Get config file path
 */
export function getConfigPath(): string {
  const appData = getAppDataDir();
  return path.join(appData, 'config.json');
}

/**
 * Ensure directory exists
 */
export function ensureDir(dirPath: string): void {
  const fs = require('fs');
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Get all required directories and ensure they exist
 */
export function ensureAppDirectories(): void {
  const paths = getPlatformPaths();
  const dirsToCreate = [paths.appData, paths.cache, paths.logs, getModelsDir()];

  dirsToCreate.forEach((dir) => {
    ensureDir(dir);
  });

  console.log('App directories ensured:', dirsToCreate);
}
