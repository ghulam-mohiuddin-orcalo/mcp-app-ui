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
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-1 p-2">
          {conversations.length === 0 ? (
            <div className="px-3 py-8 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No conversations yet
              </p>
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Start a new conversation to begin
              </p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation._id}
                onClick={() => onSelectConversation?.(conversation)}
                className={`group w-full rounded-lg px-3 py-2.5 text-left transition-colors ${selectedConversationId === conversation._id
                  ? 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                  : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800'
                  }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium capitalize">
                        {conversation.agentType}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                      {getPreview(conversation)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-gray-400 dark:text-gray-500">
                    {formatDate(conversation.createdAt)}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

