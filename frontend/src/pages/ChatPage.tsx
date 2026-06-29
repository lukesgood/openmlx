/**
 * Chat Page Component
 * Main interface for chat conversations
 */

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useChatStore, useModelsStore } from '@store';

function ChatPage() {
  const { t } = useTranslation('chat');
  const { conversations, currentConversation, messages, isLoading } = useChatStore();
  const { models } = useModelsStore();

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="border-b border-border bg-background px-4 py-3">
        <h1 className="text-2xl font-bold">{t('title')}</h1>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r border-border bg-secondary">
          <div className="p-4">
            <button className="w-full rounded-md bg-primary px-4 py-2 text-white hover:bg-primary/90">
              {t('newChat')}
            </button>
          </div>

          <div className="flex-1 overflow-auto p-2">
            <div className="space-y-2">
              {conversations.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('noConversations')}</p>
              ) : (
                conversations.map((conv: any) => (
                  <div
                    key={conv.id}
                    className={`rounded-md p-2 text-sm cursor-pointer hover:bg-secondary-foreground ${
                      currentConversation?.id === conv.id ? 'bg-secondary-foreground' : ''
                    }`}
                  >
                    {conv.title}
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* Chat area */}
        <main className="flex flex-1 flex-col">
          {currentConversation ? (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-auto p-4">
                <div className="space-y-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-muted-foreground">{t('messages.empty')}</p>
                  ) : (
                    messages.map((msg: any, idx: number) => (
                      <div
                        key={idx}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-md rounded-lg px-4 py-2 ${
                            msg.role === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary text-secondary-foreground'
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Input */}
              <div className="border-t border-border bg-background p-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder={t('placeholder')}
                    disabled={isLoading}
                    className="flex-1 rounded-md border border-border bg-input px-3 py-2 text-sm text-foreground placeholder-muted-foreground disabled:opacity-50"
                  />
                  <button
                    disabled={isLoading}
                    className="rounded-md bg-primary px-4 py-2 text-white hover:bg-primary/90 disabled:opacity-50"
                  >
                    {isLoading ? t('loading') : t('send')}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center">
              <p className="text-muted-foreground">{t('noConversations')}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default ChatPage;
