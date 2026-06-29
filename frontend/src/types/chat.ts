/**
 * Chat state and UI type definitions
 */

import type { Message, Conversation } from './api';

export interface ConversationWithMessages extends Conversation {
  messages: Message[];
}

export interface ChatState {
  conversations: Conversation[];
  currentConversation: ConversationWithMessages | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  streamingMessage: string;
}

export interface ChatStore extends ChatState {
  // Actions
  setConversations: (conversations: Conversation[]) => void;
  setCurrentConversation: (conversation: ConversationWithMessages | null) => void;
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setStreamingMessage: (message: string) => void;
  appendStreamingMessage: (chunk: string) => void;
  createNewConversation: (title: string, modelId: string) => Promise<void>;
  loadConversation: (conversationId: string) => Promise<void>;
  sendMessage: (content: string, modelId: string) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  updateConversationTitle: (conversationId: string, title: string) => Promise<void>;
  reset: () => void;
}
