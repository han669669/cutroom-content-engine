import { ConvexError } from "convex/values";

// The component supplies the verified identity, never a tool argument.
// Preserve the original single-owner CLI identity on existing deployments.
export function isOwner(id: string | undefined): id is string {
  return !!id && id === (process.env.CUTROOM_OWNER_ID?.trim() || "owner-han");
}

export function requireOwner(id: string | undefined): void {
  if (!isOwner(id)) throw new ConvexError("Owner access required");
}
