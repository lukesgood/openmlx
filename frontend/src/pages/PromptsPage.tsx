/**
 * Prompts Page Component
 * Interface for managing prompt templates
 */

import React from 'react';
import { useTranslation } from 'react-i18next';

function PromptsPage() {
  const { t } = useTranslation('common');

  return (
    <div className="min-h-screen bg-background p-6">
      <h1 className="mb-6 text-3xl font-bold">Prompts</h1>

      <div className="rounded-lg border border-border bg-card p-8">
        <div className="flex flex-col items-center justify-center text-center">
          <svg
            className="mb-4 h-12 w-12 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
          <h2 className="mb-2 text-lg font-semibold">{t('messages.loading')}</h2>
          <p className="text-muted-foreground">Prompt templates will be displayed here</p>
        </div>
      </div>
    </div>
  );
}

export default PromptsPage;
