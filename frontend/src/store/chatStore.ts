/**
 * Zustand store for chat state management
 */

import { create } from 'zustand';
import type { Message, Conversation } from '../types/api';
import type { ChatStore, ConversationWithMessages } from '../types/chat';
import * as chatApi from '../api/chat';

const initialState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  isLoading: false,
  error: null,
  streamingMessage: '',
};

export const useChatStore = create<ChatStore>((set, get) => ({
  ...initialState,

  setConversations: (conversations: Conversation[]) => {
    set({ conversations });
  },

  setCurrentConversation: (conversation: ConversationWithMessages | null) => {
    set({ currentConversation: conversation });
  },

  addMessage: (message: Message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  setMessages: (messages: Message[]) => {
    set({ messages });
  },

  setLoading: (isLoading: boolean) => {
    set({ isLoading });
  },

  setError: (error: string | null) => {
    set({ error });
  },

  setStreamingMessage: (streamingMessage: string) => {
    set({ streamingMessage });
  },

  appendStreamingMessage: (chunk: string) => {
    set((state) => ({
      streamingMessage: state.streamingMessage + chunk,
    }));
  },

  createNewConversation: async (title: string, modelId: string) => {
    try {
      set({ isLoading: true, error: null });
      const messages = [{ role: 'user' as const, content: '' }];
      const response = await chatApi.sendMessage({
        title,
        model_id: modelId,
        messages,
      });

      const newConversation: ConversationWithMessages = {
        id: response.conversation_id,
        title,
        model_id: modelId,
        created_at: response.created_at,
        updated_at: response.created_at,
        pinned: false,
        messages: [],
      };

      set((state) => ({
        conversations: [...state.conversations, newConversation],
        currentConversation: newConversation,
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create conversation';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  loadConversation: async (conversationId: string) => {
    try {
      set({ isLoading: true, error: null });
      const conversation = await chatApi.getConversation(conversationId);
      set({
        currentConversation: conversation,
        messages: conversation.messages,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to load conversation';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  sendMessage: async (content: string, modelId: string) => {
    try {
      set({ isLoading: true, error: null, streamingMessage: '' });

      const state = get();
      const currentConv = state.currentConversation;

      if (!currentConv) {
        throw new Error('No active conversation');
      }

      const messagesForRequest = [
        ...state.messages.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        { role: 'user' as const, content },
      ];

      // Stream the response
      const response = await chatApi.streamChat({
        conversation_id: currentConv.id,
        model_id: modelId,
        messages: messagesForRequest,
      });

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Failed to get response body reader');

      const decoder = new TextDecoder();
      let fullMessage = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullMessage += chunk;
        set((s) => ({ streamingMessage: s.streamingMessage + chunk }));
      }

      // Add user message
      const userMessage: Message = {
        id: `msg-${Date.now()}`,
        conversation_id: currentConv.id,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };

      // Add assistant message
      const assistantMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        conversation_id: currentConv.id,
        role: 'assistant',
        content: fullMessage,
        created_at: new Date().toISOString(),
      };

      set((state) => ({
        messages: [...state.messages, userMessage, assistantMessage],
        streamingMessage: '',
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send message';
      set({ error: message, isLoading: false, streamingMessage: '' });
      throw error;
    }
  },

  deleteConversation: async (conversationId: string) => {
    try {
      await chatApi.deleteConversation(conversationId);
      set((state) => ({
        conversations: state.conversations.filter((c) => c.id !== conversationId),
        currentConversation:
          state.currentConversation?.id === conversationId ? null : state.currentConversation,
        messages: state.currentConversation?.id === conversationId ? [] : state.messages,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete conversation';
      set({ error: message });
      throw error;
    }
  },

  updateConversationTitle: async (conversationId: string, title: string) => {
    try {
      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === conversationId ? { ...c, title, updated_at: new Date().toISOString() } : c
        ),
        currentConversation:
          state.currentConversation?.id === conversationId
            ? { ...state.currentConversation, title, updated_at: new Date().toISOString() }
            : state.currentConversation,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update title';
      set({ error: message });
      throw error;
    }
  },

  reset: () => {
    set(initialState);
  },
}));
