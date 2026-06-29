/**
 * Settings Page Component
 * Interface for configuring application settings
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@store';

function SettingsPage() {
  const { t } = useTranslation('settings');
  const { theme, font_size, auto_save, isLoading } = useSettingsStore();

  return (
    <div className="min-h-screen bg-background p-6">
      <h1 className="mb-6 text-3xl font-bold">{t('title')}</h1>

      {isLoading && <p className="text-muted-foreground">{t('messages.loading')}</p>}

      <div className="space-y-8">
        {/* General Settings */}
        <section className="rounded-lg border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">{t('general')}</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">{t('autoSave')}</label>
              <input type="checkbox" defaultChecked={auto_save} className="cursor-pointer" />
            </div>
          </div>
        </section>

        {/* Appearance Settings */}
        <section className="rounded-lg border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">{t('appearance')}</h2>
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">{t('theme')}</label>
              <select
                defaultValue={theme}
                className="w-full rounded-md border border-border bg-input px-3 py-2 text-foreground"
              >
                <option value="light">{t('themeLight')}</option>
                <option value="dark">{t('themeDark')}</option>
                <option value="system">{t('themeSystem')}</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">{t('fontSize')}</label>
              <input
                type="range"
                min="12"
                max="20"
                defaultValue={font_size}
                className="w-full"
              />
            </div>
          </div>
        </section>

        {/* Advanced Settings */}
        <section className="rounded-lg border border-border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">{t('advanced')}</h2>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Advanced settings coming soon</p>
          </div>
        </section>

        {/* Actions */}
        <div className="flex gap-4">
          <button className="rounded-md bg-primary px-6 py-2 text-white hover:bg-primary/90">
            {t('save')}
          </button>
          <button className="rounded-md border border-border bg-background px-6 py-2 text-foreground hover:bg-secondary">
            {t('reset')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
