import type { ToolAnnotations } from '@modelcontextprotocol/server';

/** Calculations, bundled snapshots and discovery that do not contact a provider. */
export const LOCAL_READ_ONLY = Object.freeze({
  readOnlyHint: true,
  destructiveHint: false,
  openWorldHint: false,
} satisfies ToolAnnotations);

/** Queries that can reach an external source, even when a cached response is available. */
export const REMOTE_READ_ONLY = Object.freeze({
  ...LOCAL_READ_ONLY,
  openWorldHint: true,
} satisfies ToolAnnotations);
