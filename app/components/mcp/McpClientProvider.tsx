'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { mcpClient } from '@/lib/mcp/client';
import { restApi } from '@/lib/api/rest';
import type { McpClientState, McpToolCall, McpToolResult } from '@/lib/mcp/types';

interface McpContextType {
  state: McpClientState;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  callTool: (toolCall: McpToolCall) => Promise<McpToolResult>;
}

const McpContext = createContext<McpContextType | undefined>(undefined);

export function McpClientProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<McpClientState>({
    connected: false,
    error: null,
  });

  useEffect(() => {
    const unsubscribe = mcpClient.subscribe((newState) => {
      setState(newState);
    });

    // Auto-connect when component mounts
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const token = restApi.getTokenValue();
    if (token) {
      connect();
    }

    return unsubscribe;
  }, []);

  const connect = useCallback(async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
      const token = restApi.getTokenValue();
      await mcpClient.connect(apiUrl, token || undefined);
    } catch (error) {
      console.error('Failed to connect to MCP server:', error);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await mcpClient.disconnect();
  }, []);

  const callTool = useCallback(
    async (toolCall: McpToolCall): Promise<McpToolResult> => {
      const token = restApi.getTokenValue();
      return mcpClient.callTool(toolCall, token || undefined);
    },
    [],
  );

  return (
    <McpContext.Provider value={{ state, connect, disconnect, callTool }}>
      {children}
    </McpContext.Provider>
  );
}

export function useMcpClient() {
  const context = useContext(McpContext);
  if (context === undefined) {
    throw new Error('useMcpClient must be used within McpClientProvider');
  }
  return context;
}

