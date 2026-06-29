/**
 * Models Page Component
 * Interface for browsing and downloading models
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useModelsStore } from '@store';

function ModelsPage() {
  const { t } = useTranslation('models');
  const { models, isLoading } = useModelsStore();

  const downloadedModels = models.filter((m: any) => m.downloaded);
  const availableModels = models.filter((m: any) => !m.downloaded);

  return (
    <div className="min-h-screen bg-background p-6">
      <h1 className="mb-6 text-3xl font-bold">{t('title')}</h1>

      {isLoading && <p className="text-muted-foreground">{t('loading')}</p>}

      {/* Downloaded Models */}
      <section className="mb-8">
        <h2 className="mb-4 text-xl font-semibold">{t('downloaded')}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {downloadedModels.length === 0 ? (
            <p className="text-muted-foreground">{t('noDownloaded')}</p>
          ) : (
            downloadedModels.map((model: any) => (
              <div key={model.model_id} className="rounded-lg border border-border bg-card p-4">
                <h3 className="font-semibold">{model.name}</h3>
                <p className="text-sm text-muted-foreground">{model.description}</p>
                {model.size && <p className="mt-2 text-xs text-muted-foreground">Size: {model.size}</p>}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Available Models */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">{t('available')}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {availableModels.length === 0 ? (
            <p className="text-muted-foreground">{t('noModels')}</p>
          ) : (
            availableModels.map((model: any) => (
              <div key={model.model_id} className="rounded-lg border border-border bg-card p-4">
                <h3 className="font-semibold">{model.name}</h3>
                <p className="text-sm text-muted-foreground">{model.description}</p>
                {model.size && <p className="mt-2 text-xs text-muted-foreground">Size: {model.size}</p>}
                <button className="mt-4 w-full rounded-md bg-primary px-4 py-2 text-white hover:bg-primary/90">
                  {t('download')}
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default ModelsPage;
