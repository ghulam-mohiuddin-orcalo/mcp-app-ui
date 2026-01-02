export interface User {
  id: string;
  email: string;
  preferredAgent: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

export interface Conversation {
  _id: string;
  userId: string;
  agentType: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatResponse {
  response: string;
  conversationId: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  fallbackUsed?: boolean;
  originalAgent?: string;
  actualAgent?: string;
}

export type AgentType = 'chatgpt' | 'claude' | 'deepseek' | 'gemini';

