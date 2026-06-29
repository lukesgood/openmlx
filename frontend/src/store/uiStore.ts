/**
 * Zustand store for UI state management
 */

import { create } from 'zustand';

export interface UIState {
  sidebarOpen: boolean;
  darkMode: boolean;
  selectedModel: string | null;
  isMenuOpen: boolean;
}

export interface UIStore extends UIState {
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setDarkMode: (darkMode: boolean) => void;
  toggleDarkMode: () => void;
  setSelectedModel: (modelId: string | null) => void;
  setMenuOpen: (open: boolean) => void;
  toggleMenu: () => void;
}

const initialState: UIState = {
  sidebarOpen: true,
  darkMode: false,
  selectedModel: null,
  isMenuOpen: false,
};

export const useUIStore = create<UIStore>((set) => ({
  ...initialState,

  setSidebarOpen: (sidebarOpen: boolean) => {
    set({ sidebarOpen });
  },

  toggleSidebar: () => {
    set((state) => ({ sidebarOpen: !state.sidebarOpen }));
  },

  setDarkMode: (darkMode: boolean) => {
    set({ darkMode });
  },

  toggleDarkMode: () => {
    set((state) => ({ darkMode: !state.darkMode }));
  },

  setSelectedModel: (selectedModel: string | null) => {
    set({ selectedModel });
  },

  setMenuOpen: (isMenuOpen: boolean) => {
    set({ isMenuOpen });
  },

  toggleMenu: () => {
    set((state) => ({ isMenuOpen: !state.isMenuOpen }));
  },
}));
