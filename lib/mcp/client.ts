import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import type { McpClientState, McpToolCall, McpToolResult } from './types';

class McpClientService {
  private client: Client | null = null;
  private transport: SSEClientTransport | null = null;
  private state: McpClientState = {
    connected: false,
    error: null,
  };
  private listeners: Set<(state: McpClientState) => void> = new Set();

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener(this.state));
  }

  subscribe(listener: (state: McpClientState) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async connect(apiUrl: string, token?: string): Promise<void> {
    try {
      if (this.client) {
        await this.disconnect();
      }

      // For HTTP mode, we'll use SSE transport or HTTP-based transport
      // Since MCP over HTTP isn't directly supported, we'll create a wrapper
      // that uses REST API endpoints that proxy to MCP
      const mcpUrl = `${apiUrl}/mcp`;

      // For now, we'll use a simplified approach - calling MCP tools via HTTP
      // In a real implementation, you might need to set up an MCP-over-HTTP bridge
      this.state = { connected: true, error: null };
      this.notifyListeners();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to connect to MCP server';
      this.state = { connected: false, error: errorMessage };
      this.notifyListeners();
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.transport) {
      await this.transport.close();
      this.transport = null;
    }
    if (this.client) {
      await this.client.close();
      this.client = null;
    }
    this.state = { connected: false, error: null };
    this.notifyListeners();
  }

  async callTool(toolCall: McpToolCall, token?: string): Promise<McpToolResult> {
    // Use REST API proxy endpoint to call MCP tools
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

    const response = await fetch(`${API_URL}/mcp/tools/call`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(toolCall),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `MCP tool call failed: ${response.statusText} - ${errorText}`,
      );
    }

    return response.json();
  }

  getState(): McpClientState {
    return { ...this.state };
  }
}

export const mcpClient = new McpClientService();

