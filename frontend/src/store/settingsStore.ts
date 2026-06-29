/**
 * Zustand store for settings state management
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings, SettingsStore } from '../types/models';
import * as settingsApi from '../api/settings';

const initialState: Settings & { isLoading: boolean; error: string | null } = {
  theme: 'system',
  default_model: undefined,
  auto_save: true,
  font_size: 14,
  language: 'en',
  other: {},
  isLoading: false,
  error: null,
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setTheme: (theme: Settings['theme']) => {
        set({ theme });
      },

      setDefaultModel: (default_model: string | undefined) => {
        set({ default_model });
      },

      setAutoSave: (auto_save: boolean) => {
        set({ auto_save });
      },

      setFontSize: (font_size: number) => {
        set({ font_size });
      },

      setLanguage: (language: string) => {
        set({ language });
      },

      setOther: (other: Record<string, unknown>) => {
        set({ other });
      },

      setLoading: (isLoading: boolean) => {
        set({ isLoading });
      },

      setError: (error: string | null) => {
        set({ error });
      },

      fetchSettings: async () => {
        try {
          set({ isLoading: true, error: null });
          const settings = await settingsApi.getSettings();
          set({
            theme: (settings.theme as Settings['theme']) || 'system',
            default_model: settings.default_model,
            auto_save: settings.auto_save !== false,
            font_size: settings.font_size || 14,
            language: 'language' in settings ? (settings as any).language : 'en',
            other: settings.other || {},
            isLoading: false,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to fetch settings';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      saveSettings: async (updates: Partial<Settings>) => {
        try {
          set({ isLoading: true, error: null });
          const currentSettings = get();
          const newSettings: Settings = {
            theme: updates.theme || currentSettings.theme,
            default_model: updates.default_model !== undefined ? updates.default_model : currentSettings.default_model,
            auto_save: updates.auto_save !== undefined ? updates.auto_save : currentSettings.auto_save,
            font_size: updates.font_size || currentSettings.font_size,
            other: updates.other || currentSettings.other,
          };
          await settingsApi.saveSettings(newSettings);
          set({
            theme: newSettings.theme,
            default_model: newSettings.default_model,
            auto_save: newSettings.auto_save,
            font_size: newSettings.font_size,
            other: newSettings.other,
            isLoading: false,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to save settings';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'settings-store',
      partialize: (state) => ({
        theme: state.theme,
        default_model: state.default_model,
        auto_save: state.auto_save,
        font_size: state.font_size,
        language: state.language,
        other: state.other,
      }),
    }
  )
);
