'use client';

import { useState, useEffect, useCallback } from 'react';
import { restApi } from '@/lib/api/rest';
import type { Conversation } from '@/types';

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await restApi.getConversations();
      setConversations(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to fetch conversations';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const getConversation = useCallback(async (id: string) => {
    try {
      return await restApi.getConversation(id);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to fetch conversation';
      throw new Error(errorMessage);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  return {
    conversations,
    loading,
    error,
    refetch: fetchConversations,
    getConversation,
  };
}

