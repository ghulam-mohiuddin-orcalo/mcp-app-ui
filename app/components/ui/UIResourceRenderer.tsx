'use client';

import { UIResourceRenderer as McpUIResourceRenderer } from '@mcp-ui/client';
import type { McpResource } from '@/lib/mcp/types';

interface UIResourceRendererProps {
  readonly resource: McpResource;
  readonly onUIAction?: (action: unknown) => Promise<unknown>;
}

export function UIResourceRenderer({
  resource,
  onUIAction,
}: UIResourceRendererProps) {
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
}

