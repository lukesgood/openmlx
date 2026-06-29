/**
 * Settings API endpoints
 */

import { apiClient } from './client';
import type { Settings } from '../types/models';

/**
 * Get current settings
 */
export async function getSettings(): Promise<Settings> {
  return apiClient.get<Settings>('/settings');
}

/**
 * Save settings
 */
export async function saveSettings(settings: Partial<Settings>): Promise<Settings> {
  return apiClient.put<Settings>('/settings', settings);
}

/**
 * Reset settings to defaults
 */
export async function resetSettings(): Promise<Settings> {
  return apiClient.post<Settings>('/settings/reset', {});
}

/**
 * Get a specific setting value
 */
export async function getSetting<T = unknown>(key: string): Promise<T> {
  return apiClient.get<T>(`/settings/${key}`);
}

/**
 * Update a specific setting
 */
export async function updateSetting<T = unknown>(key: string, value: T): Promise<Settings> {
  return apiClient.patch<Settings>('/settings', {
    [key]: value,
  });
}
