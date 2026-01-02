'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { AgentSelector } from '@/app/components/mcp/AgentSelector';
import { ChatInterface } from '@/app/components/mcp/ChatInterface';
import { ConversationHistory } from '@/app/components/mcp/ConversationHistory';
import { ThemeToggle } from '@/app/components/ui/ThemeToggle';
import type { AgentType, Conversation } from '@/types';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [selectedAgent, setSelectedAgent] = useState<AgentType>(
    (user?.preferredAgent as AgentType) || 'chatgpt',
  );
  const [selectedConversationId, setSelectedConversationId] = useState<
    string | undefined
  >();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [chatKey, setChatKey] = useState(0);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleConversationSelect = (conversation: Conversation) => {
    setSelectedConversationId(conversation._id);
  };

  const handleNewConversation = () => {
    setSelectedConversationId(undefined);
    // Force ChatInterface to reset by changing its key
    setChatKey((prev) => prev + 1);
  };

  const handleConversationUpdate = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    // Trigger refresh of conversation list
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="flex h-screen flex-col bg-white dark:bg-gray-900">
      {/* Header - Claude AI style */}
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              aria-label="Toggle sidebar"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              MCP GenAI
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <AgentSelector
                selectedAgent={selectedAgent}
                onAgentSelect={setSelectedAgent}
              />
            </div>
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
            <ThemeToggle />
            <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-lg px-3 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Claude AI style */}
        {sidebarOpen && (
          <aside className="w-64 border-r border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 flex flex-col">
            <div className="p-3 border-b border-gray-200 dark:border-gray-800">
              <button
                onClick={handleNewConversation}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                + New Conversation
              </button>
            </div>
            <ConversationHistory
              onSelectConversation={handleConversationSelect}
              selectedConversationId={selectedConversationId}
              refreshTrigger={refreshTrigger}
            />
          </aside>
        )}

        {/* Main Content */}
        <main className="flex flex-1 flex-col overflow-hidden">
          <ChatInterface
            key={chatKey}
            selectedAgent={selectedAgent}
            conversationId={selectedConversationId}
            onConversationUpdate={handleConversationUpdate}
          />
        </main>
      </div>
    </div>
  );
}

