/**
 * API response type definitions
 */

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
  metadata?: string;
}

export interface Conversation {
  id: string;
  title: string;
  model_id: string;
  system_prompt?: string;
  created_at: string;
  updated_at: string;
  pinned: boolean;
}

export interface ConversationWithMessages extends Conversation {
  messages: Message[];
}

export interface ChatRequest {
  conversation_id?: string;
  title?: string;
  model_id: string;
  system_prompt?: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

export interface ChatResponse {
  conversation_id: string;
  message: string;
  model_id: string;
  created_at: string;
}

export interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  version: string;
  database: string;
  models: string[];
  timestamp: string;
}

export interface ApiError {
  detail: string;
  status: number;
}
