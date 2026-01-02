'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { useMcpChat } from '@/lib/hooks/useMcpChat';
import { useConversations } from '@/lib/hooks/useConversations';
import type { AgentType, Message } from '@/types';

interface ChatInterfaceProps {
  readonly selectedAgent: AgentType;
  readonly conversationId?: string;
  readonly onConversationUpdate?: (conversationId: string) => void;
}

export function ChatInterface({
  selectedAgent,
  conversationId,
  onConversationUpdate,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentConversationId, setCurrentConversationId] = useState<
    string | undefined
  >(conversationId);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { chatWithAgent, loading, error } = useMcpChat();
  const { getConversation } = useConversations();

  const loadConversation = async (id: string) => {
    try {
      const conversation = await getConversation(id);
      // Convert string timestamps to Date objects if needed
      const normalizedMessages = conversation.messages.map((msg) => ({
        ...msg,
        timestamp:
          msg.timestamp instanceof Date
            ? msg.timestamp
            : msg.timestamp
              ? new Date(msg.timestamp)
              : new Date(),
      }));
      setMessages(normalizedMessages);
      setCurrentConversationId(id);
    } catch (err) {
      console.error('Failed to load conversation:', err);
    }
  };

  useEffect(() => {
    if (conversationId && conversationId !== currentConversationId) {
      loadConversation(conversationId);
    } else if (!conversationId) {
      // Clear messages when starting a new conversation (conversationId is undefined)
      if (currentConversationId || messages.length > 0) {
        setMessages([]);
        setCurrentConversationId(undefined);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    try {
      const response = await chatWithAgent(
        input,
        selectedAgent,
        currentConversationId,
      );

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (response.conversationId && !currentConversationId) {
        setCurrentConversationId(response.conversationId);
        onConversationUpdate?.(response.conversationId);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to send message';
      const errorMsg: Message = {
        role: 'assistant',
        content: `Error: ${errorMessage}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    }
  };

  return (
    <div className="flex h-full flex-col bg-white dark:bg-gray-900">
      {/* Messages - Claude AI style with centered max-width */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-8">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[60vh] items-center justify-center">
              <div className="text-center">
                <h2 className="mb-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
                  How can I help you today?
                </h2>
                <p className="text-gray-500 dark:text-gray-400">
                  Start a conversation with {selectedAgent}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((message, index) => {
                // Generate a unique key handling both Date objects and strings
                let timestampKey: number;
                if (message.timestamp instanceof Date) {
                  timestampKey = message.timestamp.getTime();
                } else if (typeof message.timestamp === 'string') {
                  timestampKey = new Date(message.timestamp).getTime();
                } else {
                  // Use index as fallback for stable keys
                  timestampKey = index;
                }
                return (
                  <div
                    key={`${timestampKey}-${message.role}-${index}`}
                    className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-sm font-semibold text-white">
                        AI
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] ${message.role === 'user' ? 'order-2' : ''
                        }`}
                    >
                      <div
                        className={`rounded-2xl px-4 py-3 ${message.role === 'user'
                          ? 'bg-[#2563eb] text-white'
                          : message.content.startsWith('Error:')
                            ? 'bg-red-50 text-red-900 border border-red-200'
                            : 'bg-gray-50 text-gray-900'
                          }`}
                      >
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {message.content}
                        </p>
                      </div>
                    </div>
                    {message.role === 'user' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                        You
                      </div>
                    )}
                  </div>
                );
              })}
              {loading && (
                <div className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-orange-600 text-sm font-semibold text-white">
                    AI
                  </div>
                  <div className="max-w-[85%] rounded-2xl bg-gray-50 px-4 py-3 dark:bg-gray-800">
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500 [animation-delay:-0.3s]"></div>
                      <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500 [animation-delay:-0.15s]"></div>
                      <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 dark:bg-gray-500"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input - Claude AI style */}
      <div className="border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        {error && (
          <div className="mx-auto max-w-3xl px-4 pt-4">
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 dark:bg-red-900/20 dark:border-red-800">
              <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl px-4 py-4">
          <div className="relative flex items-end gap-3 rounded-2xl border border-gray-300 bg-white px-4 py-3 shadow-sm transition-shadow focus-within:border-gray-400 focus-within:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:focus-within:border-gray-600">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message..."
              disabled={loading}
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  const form = e.currentTarget.closest('form');
                  if (form) {
                    form.requestSubmit();
                  }
                }
              }}
              className="max-h-32 flex-1 resize-none border-0 bg-transparent text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-0 disabled:opacity-50 dark:text-gray-100 dark:placeholder:text-gray-500"
              style={{
                height: 'auto',
                minHeight: '24px',
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
              }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563eb] text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M.5 1.163l1.5 1.5L.5 4.163M.5 1.163l15 5-15 5M.5 1.163v3L11 8 .5 9.837v3L15 8"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

