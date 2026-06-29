/**
 * Chat API endpoints
 */

import { apiClient } from './client';
import type { ChatRequest, ChatResponse, ConversationWithMessages, Conversation, Message } from '../types/api';

/**
 * Get all conversations for the user
 */
export async function getConversations(): Promise<Conversation[]> {
  return apiClient.get<Conversation[]>('/chat/conversations');
}

/**
 * Get a specific conversation with all messages
 */
export async function getConversation(conversationId: string): Promise<ConversationWithMessages> {
  return apiClient.get<ConversationWithMessages>(`/chat/conversations/${conversationId}`);
}

/**
 * Send a message and get response (non-streaming)
 */
export async function sendMessage(request: ChatRequest): Promise<ChatResponse> {
  return apiClient.post<ChatResponse>('/chat/send', request);
}

/**
 * Stream chat response
 */
export async function streamChat(request: ChatRequest): Promise<Response> {
  return apiClient.postStream('/chat/stream', request);
}

/**
 * Create a new conversation
 */
export async function createConversation(
  title: string,
  modelId: string,
  systemPrompt?: string
): Promise<Conversation> {
  return apiClient.post<Conversation>('/chat/conversations', {
    title,
    model_id: modelId,
    system_prompt: systemPrompt,
  });
}

/**
 * Update conversation title
 */
export async function updateConversationTitle(
  conversationId: string,
  title: string
): Promise<Conversation> {
  return apiClient.put<Conversation>(`/chat/conversations/${conversationId}`, {
    title,
  });
}

/**
 * Delete a conversation
 */
export async function deleteConversation(conversationId: string): Promise<void> {
  await apiClient.delete<void>(`/chat/conversations/${conversationId}`);
}

/**
 * Get a single message
 */
export async function getMessage(messageId: string): Promise<Message> {
  return apiClient.get<Message>(`/chat/messages/${messageId}`);
}

/**
 * Pin/unpin a conversation
 */
export async function toggleConversationPin(
  conversationId: string,
  pinned: boolean
): Promise<Conversation> {
  return apiClient.patch<Conversation>(`/chat/conversations/${conversationId}`, {
    pinned,
  });
}
