'use client';

import { useState, useEffect } from 'react';
import { restApi } from '@/lib/api/rest';
import type { Agent, AgentType } from '@/types';

interface AgentSelectorProps {
  readonly selectedAgent?: AgentType;
  readonly onAgentSelect?: (agent: AgentType) => void;
}

export function AgentSelector({
  selectedAgent,
  onAgentSelect,
}: AgentSelectorProps) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        setLoading(true);
        const data = await restApi.getAgents();
        setAgents(data);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load agents';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, []);

  const handleSelect = async (agentId: AgentType) => {
    try {
      await restApi.setAgentPreference(agentId);
      onAgentSelect?.(agentId);
      setIsOpen(false);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to update preference';
      setError(errorMessage);
    }
  };

  const selectedAgentData = agents.find((a) => a.id === selectedAgent);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-2">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-destructive/10 p-2">
        <p className="text-xs text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm font-medium transition-colors"
        style={{ color: 'var(--foreground)' }}
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
        <span>
          {selectedAgentData?.name || 'Select Agent'}
        </span>
        <svg
          className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setIsOpen(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsOpen(false);
              }
            }}
            aria-label="Close dropdown"
          />
          <div className="absolute right-0 bottom-full z-20 mb-1 w-56 rounded-md shadow-lg max-h-64 overflow-y-auto" style={{ backgroundColor: 'var(--muted)', border: '1px solid var(--border)' }}>
            <div className="p-1">
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => handleSelect(agent.id as AgentType)}
                  className={`w-full rounded-sm px-3 py-2 text-left text-sm transition-colors ${selectedAgent === agent.id
                    ? 'opacity-100'
                    : 'opacity-70 hover:opacity-100'
                    }`}
                  style={{
                    backgroundColor: selectedAgent === agent.id ? 'var(--accent)' : 'transparent',
                    color: 'var(--foreground)',
                  }}
                >
                  <div className="font-medium">{agent.name}</div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    {agent.description}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

