'use client';

import { UIResourceRenderer as McpUIResourceRenderer } from '@mcp-ui/client';
import type { McpResource } from '@/lib/mcp/types';

interface UIResourceRendererProps {
  resource: McpResource;
  onUIAction?: (action: unknown) => Promise<unknown>;
}

export function UIResourceRenderer({
  resource,
  onUIAction,
}: UIResourceRendererProps) {
  try {
    const handleUIAction = onUIAction
      ? async (result: unknown) => {
          await onUIAction(result);
        }
      : undefined;

    return (
      <McpUIResourceRenderer
        resource={resource}
        onUIAction={handleUIAction}
      />
    );
  } catch (error) {
    console.error('Error rendering MCP-UI resource:', error);
    return (
      <div className="rounded-md bg-yellow-50 p-4">
        <p className="text-sm text-yellow-800">
          Failed to render UI resource: {resource.uri}
        </p>
      </div>
    );
  }
}

