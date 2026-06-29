/**
 * Prompts API endpoints
 */

import { apiClient } from './client';
import type { PromptTemplate } from '../types/models';

/**
 * Get all prompt templates
 */
export async function getPrompts(): Promise<PromptTemplate[]> {
  return apiClient.get<PromptTemplate[]>('/prompts');
}

/**
 * Get a specific prompt template
 */
export async function getPrompt(promptId: string): Promise<PromptTemplate> {
  return apiClient.get<PromptTemplate>(`/prompts/${promptId}`);
}

/**
 * Create a new prompt template
 */
export async function createPrompt(prompt: Omit<PromptTemplate, 'id'>): Promise<PromptTemplate> {
  return apiClient.post<PromptTemplate>('/prompts', prompt);
}

/**
 * Update an existing prompt template
 */
export async function updatePrompt(
  promptId: string,
  prompt: Partial<PromptTemplate>
): Promise<PromptTemplate> {
  return apiClient.put<PromptTemplate>(`/prompts/${promptId}`, prompt);
}

/**
 * Delete a prompt template
 */
export async function deletePrompt(promptId: string): Promise<void> {
  await apiClient.delete<void>(`/prompts/${promptId}`);
}

/**
 * Get prompts by tag
 */
export async function getPromptsByTag(tag: string): Promise<PromptTemplate[]> {
  return apiClient.get<PromptTemplate[]>(`/prompts?tag=${encodeURIComponent(tag)}`);
}
