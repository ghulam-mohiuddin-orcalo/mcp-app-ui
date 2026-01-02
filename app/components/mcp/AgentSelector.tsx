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
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 p-2 dark:bg-red-900/20">
        <p className="text-xs text-red-800 dark:text-red-300">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
      >
        <span className="font-medium">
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
          <div className="absolute left-0 top-full z-20 mt-1 w-56 rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
            <div className="p-1">
              {agents.map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => handleSelect(agent.id as AgentType)}
                  className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${selectedAgent === agent.id
                    ? 'bg-gray-100 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
                    : 'text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                >
                  <div className="font-medium">{agent.name}</div>
                  <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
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

