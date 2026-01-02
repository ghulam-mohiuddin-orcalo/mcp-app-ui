'use client';

import { useState, useCallback } from 'react';
import { mcpClient } from '@/lib/mcp/client';
import { restApi } from '@/lib/api/rest';
import type { ChatResponse, AgentType, Message } from '@/types';

export function useMcpChat() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chatWithAgent = useCallback(
    async (
      message: string,
      agent: AgentType,
      conversationId?: string,
    ): Promise<ChatResponse> => {
      setLoading(true);
      setError(null);

      try {
        const token = restApi.getTokenValue();
        if (!token) {
          throw new Error('Not authenticated');
        }

        // Call MCP tool via client
        const result = await mcpClient.callTool(
          {
            name: 'chat_with_agent',
            arguments: {
              agent,
              message,
              ...(conversationId && { conversationId }),
            },
          },
          token,
        );

        // Parse the result
        if (result.isError) {
          throw new Error(
            result.content[0]?.text || 'Unknown error from MCP server',
          );
        }

        const responseText = result.content[0]?.text || '';

        // For now, we'll create a simple response structure
        // In a real implementation, the MCP server should return structured data
        return {
          response: responseText,
          conversationId: conversationId || '',
        };
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to send message';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    chatWithAgent,
    loading,
    error,
  };
}

