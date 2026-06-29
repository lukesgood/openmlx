/**
 * Models state and management type definitions
 */

export interface ModelMetadata {
  model_id: string;
  name: string;
  description?: string;
  size?: string;
  quantization?: string;
  downloaded: boolean;
  path?: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description?: string;
  content: string;
  tags: string[];
}

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  default_model?: string;
  auto_save: boolean;
  font_size: number;
  language?: string;
  other: Record<string, unknown>;
}

export interface ModelsState {
  models: ModelMetadata[];
  isLoading: boolean;
  error: string | null;
}

export interface PromptState {
  prompts: PromptTemplate[];
  isLoading: boolean;
  error: string | null;
}

export interface SettingsState extends Settings {
  isLoading: boolean;
  error: string | null;
}

export interface ModelsStore extends ModelsState {
  setModels: (models: ModelMetadata[]) => void;
  addModel: (model: ModelMetadata) => void;
  updateModel: (modelId: string, model: Partial<ModelMetadata>) => void;
  removeModel: (modelId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchModels: () => Promise<void>;
  downloadModel: (modelId: string) => Promise<void>;
  reset: () => void;
}

export interface PromptsStore extends PromptState {
  setPrompts: (prompts: PromptTemplate[]) => void;
  addPrompt: (prompt: PromptTemplate) => void;
  updatePrompt: (promptId: string, prompt: Partial<PromptTemplate>) => void;
  removePrompt: (promptId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchPrompts: () => Promise<void>;
  reset: () => void;
}

export interface SettingsStore extends SettingsState {
  setTheme: (theme: Settings['theme']) => void;
  setDefaultModel: (modelId: string | undefined) => void;
  setAutoSave: (autoSave: boolean) => void;
  setFontSize: (fontSize: number) => void;
  setLanguage: (language: string) => void;
  setOther: (other: Record<string, unknown>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchSettings: () => Promise<void>;
  saveSettings: (settings: Partial<Settings>) => Promise<void>;
  reset: () => void;
}
