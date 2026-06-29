/**
 * Zustand store for models state management
 */

import { create } from 'zustand';
import type { ModelMetadata, ModelsStore } from '../types/models';
import * as modelsApi from '../api/models';

const initialState = {
  models: [],
  isLoading: false,
  error: null,
};

export const useModelsStore = create<ModelsStore>((set, get) => ({
  ...initialState,

  setModels: (models: ModelMetadata[]) => {
    set({ models });
  },

  addModel: (model: ModelMetadata) => {
    set((state) => {
      const exists = state.models.find((m) => m.model_id === model.model_id);
      if (exists) return state;
      return { models: [...state.models, model] };
    });
  },

  updateModel: (modelId: string, updates: Partial<ModelMetadata>) => {
    set((state) => ({
      models: state.models.map((m) =>
        m.model_id === modelId ? { ...m, ...updates } : m
      ),
    }));
  },

  removeModel: (modelId: string) => {
    set((state) => ({
      models: state.models.filter((m) => m.model_id !== modelId),
    }));
  },

  setLoading: (isLoading: boolean) => {
    set({ isLoading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  fetchModels: async () => {
    try {
      set({ isLoading: true, error: null });
      const models = await modelsApi.getModels();
      set({ models, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch models';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  downloadModel: async (modelId: string) => {
    try {
      set({ isLoading: true, error: null });
      const updatedModel = await modelsApi.downloadModel(modelId);
      get().updateModel(modelId, updatedModel);
      set({ isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to download model';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  reset: () => {
    set(initialState);
  },
}));
