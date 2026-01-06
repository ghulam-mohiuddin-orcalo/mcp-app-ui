'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { useMcpChat } from '@/lib/hooks/useMcpChat';
import { useConversations } from '@/lib/hooks/useConversations';
import { AgentSelector } from '@/app/components/mcp/AgentSelector';
import type { AgentType, Message } from '@/types';

interface ChatInterfaceProps {
  readonly selectedAgent: AgentType;
  readonly conversationId?: string;
  readonly onConversationUpdate?: (conversationId: string) => void;
  readonly onAgentSelect?: (agent: AgentType) => void;
}

export function ChatInterface({
  selectedAgent,
  conversationId,
  onConversationUpdate,
  onAgentSelect,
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
      const normalizedMessages = conversation.messages.map((msg) => {
        let timestamp: Date;
        if (msg.timestamp instanceof Date) {
          timestamp = msg.timestamp;
        } else if (msg.timestamp) {
          timestamp = new Date(msg.timestamp);
        } else {
          timestamp = new Date();
        }
        return {
          ...msg,
          timestamp,
        };
      });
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
    <div className="flex h-full flex-col" style={{ backgroundColor: 'var(--main-bg)' }}>
      {/* Messages - Centered layout matching attachment */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-8">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[60vh] items-center justify-center">
              <div className="text-center">
                <h1 className="mb-4 text-3xl font-bold" style={{ color: 'var(--foreground)' }}>
                  MCP-UI Playground
                </h1>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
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
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                  >
                    {message.role === 'assistant' && (
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                        style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
                      >
                        AI
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] ${message.role === 'user' ? 'order-2' : ''}`}
                    >
                      {(() => {
                        const baseStyle: React.CSSProperties = {
                          borderRadius: '0.5rem',
                          padding: '0.625rem 1rem',
                        };

                        let roleStyle: React.CSSProperties;
                        if (message.role === 'user') {
                          roleStyle = {
                            backgroundColor: 'var(--primary)',
                            color: 'var(--primary-foreground)',
                          };
                        } else if (message.content.startsWith('Error:')) {
                          roleStyle = {
                            backgroundColor: 'rgba(245, 101, 101, 0.1)',
                            color: 'var(--destructive)',
                            border: '1px solid rgba(245, 101, 101, 0.2)',
                          };
                        } else {
                          roleStyle = {
                            backgroundColor: 'var(--muted)',
                            color: 'var(--foreground)',
                          };
                        }

                        const messageStyle: React.CSSProperties = {
                          ...baseStyle,
                          ...roleStyle,
                        };

                        return (
                          <div style={messageStyle}>
                            <p className="whitespace-pre-wrap text-sm leading-relaxed">
                              {message.content}
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                    {message.role === 'user' && (
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium"
                        style={{ backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}
                      >
                        You
                      </div>
                    )}
                  </div>
                );
              })}
              {loading && (
                <div className="flex gap-3">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                    style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
                  >
                    AI
                  </div>
                  <div
                    className="max-w-[85%] rounded-lg px-4 py-2.5"
                    style={{ backgroundColor: 'var(--muted)' }}
                  >
                    <div className="flex items-center gap-1.5">
                      <div
                        className="h-2 w-2 animate-bounce rounded-full [animation-delay:-0.3s]"
                        style={{ backgroundColor: 'var(--muted-foreground)' }}
                      ></div>
                      <div
                        className="h-2 w-2 animate-bounce rounded-full [animation-delay:-0.15s]"
                        style={{ backgroundColor: 'var(--muted-foreground)' }}
                      ></div>
                      <div
                        className="h-2 w-2 animate-bounce rounded-full"
                        style={{ backgroundColor: 'var(--muted-foreground)' }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input - Matching attachment design */}
      <div className="pb-6">
        {error && (
          <div className="mx-auto max-w-3xl px-4 pt-3 pb-2">
            <div className="rounded-md px-4 py-2.5" style={{ backgroundColor: 'var(--destructive)', color: 'var(--destructive-foreground)' }}>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl px-4">
          <div className="relative rounded-lg" style={{ backgroundColor: 'var(--muted)', border: '1px solid var(--border)' }}>
            <div className="px-4 pt-3">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Send a message..."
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
                className="w-full resize-none border-0 bg-transparent focus:outline-none focus:ring-0 disabled:opacity-50 text-sm"
                style={{
                  color: 'var(--foreground)',
                  minHeight: '24px',
                  height: 'auto',
                }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
                }}
              />
            </div>
            <div className="px-4 pb-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between pt-2">
                <AgentSelector
                  selectedAgent={selectedAgent}
                  onAgentSelect={onAgentSelect}
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: 'var(--muted)' }}
                  onMouseEnter={(e) => {
                    if (!e.currentTarget.disabled) {
                      e.currentTarget.style.backgroundColor = 'var(--accent)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--muted)';
                  }}
                  aria-label="Send message"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{ color: 'var(--foreground)' }}
                  >
                    <path
                      d="M8 2L8 14M2 8L14 8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

