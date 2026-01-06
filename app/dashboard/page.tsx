'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { ChatInterface } from '@/app/components/mcp/ChatInterface';
import { ConversationHistory } from '@/app/components/mcp/ConversationHistory';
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
  const [sidebarOpen] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [chatKey, setChatKey] = useState(0);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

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

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="flex h-screen flex-col" style={{ backgroundColor: 'var(--sidebar-bg)' }}>
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Matching attachment design */}
        {sidebarOpen && (
          <aside className="flex w-64 flex-col" style={{ backgroundColor: 'var(--sidebar-bg)' }}>
            {/* Top Section - MCP Icon and Heading */}
            <div className="px-4 pt-6 pb-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: 'var(--muted)' }}>
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'var(--foreground)' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>MCP</span>
              </div>
              <button
                onClick={handleNewConversation}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-medium text-sm transition-colors"
                style={{ backgroundColor: 'var(--green-button)', color: '#ffffff' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--green-button-hover)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--green-button)'}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Chat
              </button>

            </div>

            {/* Conversation History */}
            <div className="flex-1 overflow-hidden">
              <ConversationHistory
                onSelectConversation={handleConversationSelect}
                selectedConversationId={selectedConversationId}
                refreshTrigger={refreshTrigger}
              />
            </div>

            {/* Bottom Section */}
            <div className="px-4 pb-4 space-y-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="w-full flex items-center justify-between px-2 py-2 rounded-md transition-colors hover:bg-opacity-50"
                  style={{ backgroundColor: isUserMenuOpen ? 'var(--accent)' : 'transparent' }}
                >
                  <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>User ID</span>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-mono truncate max-w-[120px]" style={{ color: 'var(--foreground)' }}>
                      {user?.email?.split('@')[0] || 'user'}
                    </span>
                    <svg
                      className={`h-4 w-4 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {isUserMenuOpen && (
                  <>
                    <button
                      type="button"
                      className="fixed inset-0 z-10 cursor-default"
                      onClick={() => setIsUserMenuOpen(false)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setIsUserMenuOpen(false);
                        }
                      }}
                      aria-label="Close user menu"
                    />
                    <div
                      className="absolute bottom-full left-0 right-0 z-20 mb-1 rounded-md shadow-lg"
                      style={{ backgroundColor: 'var(--muted)', border: '1px solid var(--border)' }}
                    >
                      <div className="p-2">
                        {/* User Information */}
                        <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                          <div className="text-xs font-medium mb-1" style={{ color: 'var(--foreground)' }}>
                            {user?.email || 'User'}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                            {user?.email?.split('@')[1] || ''}
                          </div>
                        </div>

                        {/* Logout Button */}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-sm text-sm text-left transition-colors hover:bg-opacity-50"
                          style={{
                            color: 'var(--foreground)',
                            backgroundColor: 'transparent',
                            cursor: 'pointer',
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--accent)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex flex-1 flex-col overflow-hidden" style={{ backgroundColor: 'var(--main-bg)' }}>
          <ChatInterface
            key={chatKey}
            selectedAgent={selectedAgent}
            conversationId={selectedConversationId}
            onConversationUpdate={handleConversationUpdate}
            onAgentSelect={setSelectedAgent}
          />
        </main>
      </div>
    </div>
  );
}

