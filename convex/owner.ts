import { ConvexError } from "convex/values";

export const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

// The component supplies the verified identity, never a tool argument.
// Preserve the original single-owner CLI identity on existing deployments.
export function ownerId(): string {
  return process.env.CUTROOM_OWNER_ID?.trim() || "owner-han";
}

// An app connects as "<workspace ID>.<access>". handleMcpPost checks that the access is still current.
export function splitAccess(id: string): { workspaceId: string; access?: string } {
  const match = /^(.+)\.([0-9a-f]{32})$/.exec(id);
  return match ? { workspaceId: match[1], access: match[2] } : { workspaceId: id };
}

export function isOwner(id: string | undefined): id is string {
  return !!id && splitAccess(id).workspaceId === ownerId();
}

export function requireOwner(id: string | undefined): void {
  if (!isOwner(id)) throw new ConvexError("Owner access required");
}

const WORKSPACE_ID = /^ws_[0-9a-f]{32}$/;

// Maps a verified identity to the only records it may touch.
// The owner keeps the original records. Every other person gets their own.
export function workspaceFor(id: string | undefined): string {
  if (isOwner(id)) return DEFAULT_BUSINESS_ID;
  const workspaceId = id && splitAccess(id).workspaceId;
  if (workspaceId && WORKSPACE_ID.test(workspaceId)) return workspaceId;
  throw new ConvexError("Workspace access required. Connect Cutroom again.");
}
