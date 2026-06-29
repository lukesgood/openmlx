/**
 * Models API endpoints
 */

import { apiClient } from './client';
import type { ModelMetadata } from '../types/models';

/**
 * Get all available models
 */
export async function getModels(): Promise<ModelMetadata[]> {
  return apiClient.get<ModelMetadata[]>('/models');
}

/**
 * Get a specific model metadata
 */
export async function getModel(modelId: string): Promise<ModelMetadata> {
  return apiClient.get<ModelMetadata>(`/models/${modelId}`);
}

/**
 * Download a model
 */
export async function downloadModel(modelId: string): Promise<ModelMetadata> {
  return apiClient.post<ModelMetadata>(`/models/${modelId}/download`, {});
}

/**
 * Get model download progress
 */
export async function getModelDownloadProgress(modelId: string): Promise<{
  status: 'downloading' | 'completed' | 'failed';
  progress: number;
  totalBytes?: number;
  downloadedBytes?: number;
}> {
  return apiClient.get(`/models/${modelId}/progress`);
}

/**
 * Delete a model
 */
export async function deleteModel(modelId: string): Promise<void> {
  await apiClient.delete<void>(`/models/${modelId}`);
}

/**
 * List downloaded models only
 */
export async function getDownloadedModels(): Promise<ModelMetadata[]> {
  const allModels = await getModels();
  return allModels.filter((m) => m.downloaded);
}
