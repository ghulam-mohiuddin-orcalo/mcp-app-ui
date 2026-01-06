'use client';

import { useEffect } from 'react';
import { useConversations } from '@/lib/hooks/useConversations';
import type { Conversation } from '@/types';

interface ConversationHistoryProps {
  readonly onSelectConversation?: (conversation: Conversation) => void;
  readonly selectedConversationId?: string;
  readonly refreshTrigger?: string | number; // Trigger refresh when this changes
}

export function ConversationHistory({
  onSelectConversation,
  selectedConversationId,
  refreshTrigger,
}: ConversationHistoryProps) {
  const { conversations, loading, error, refetch } = useConversations();
  console.log('conversations:::: ', conversations)
  // Refresh conversations when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger !== undefined) {
      refetch();
    }
  }, [refreshTrigger, refetch]);

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (d.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const getPreview = (conversation: Conversation) => {
    if (conversation.messages.length === 0) return 'New conversation';
    const lastMessage = conversation.messages.at(-1);
    if (!lastMessage) return 'New conversation';
    return lastMessage.content.slice(0, 60) + (lastMessage.content.length > 60 ? '...' : '');
  };

  if (loading) {
    return (
      <div className="p-4">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {conversations.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
              No conversations yet
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted-foreground)' }}>
              Start a new conversation to begin
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {conversations.map((conversation) => (
              <button
                key={conversation._id}
                onClick={() => onSelectConversation?.(conversation)}
                className="group w-full rounded-md px-3 py-2 text-left transition-colors"
                style={{
                  backgroundColor: selectedConversationId === conversation._id ? 'var(--accent)' : 'transparent',
                  color: 'var(--foreground)',
                }}
                onMouseEnter={(e) => {
                  if (selectedConversationId !== conversation._id) {
                    e.currentTarget.style.backgroundColor = 'var(--accent)';
                    e.currentTarget.style.opacity = '0.7';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedConversationId !== conversation._id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.opacity = '1';
                  }
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium capitalize">
                        {conversation.agentType}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      {getPreview(conversation)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    {formatDate(conversation.createdAt)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

