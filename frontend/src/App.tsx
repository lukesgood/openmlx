import React, { useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n/config';
import { useSettingsStore, useModelsStore } from '@store';
import ChatPage from '@pages/ChatPage';
import ModelsPage from '@pages/ModelsPage';
import PromptsPage from '@pages/PromptsPage';
import SettingsPage from '@pages/SettingsPage';

function App() {
  const { fetchSettings } = useSettingsStore();
  const { fetchModels } = useModelsStore();

  useEffect(() => {
    // Initialize app on mount
    const initializeApp = async () => {
      try {
        await fetchSettings();
        await fetchModels();
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();
  }, [fetchSettings, fetchModels]);

  return (
    <I18nextProvider i18n={i18n}>
      <div className="min-h-screen bg-background text-foreground">
        <ChatPage />
      </div>
    </I18nextProvider>
  );
}

export default App;
