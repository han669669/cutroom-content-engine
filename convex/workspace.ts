import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, internalMutation, internalQuery } from "./_generated/server";
import { ownerId } from "./owner";

const HOUR_MS = 60 * 60_000;
const MAX_NEW_WORKSPACES_PER_HOUR = 100;

export function randomHex(bytes: number): string {
  return [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// The plain key is shown to its holder only. The database keeps the hash.
export function newWorkspaceKey(): string {
  return `cutroom_ws_${randomHex(32)}`;
}

export function isWorkspaceKey(value: string): boolean {
  return /^cutroom_ws_[0-9a-f]{64}$/.test(value);
}

export const findByKeyHash = internalQuery({
  args: { keyHash: v.string() },
  handler: async (ctx, { keyHash }) => {
    const row = await ctx.db
      .query("workspaces")
      .withIndex("by_keyHash", (q) => q.eq("keyHash", keyHash))
      .unique();
    return row?.workspaceId ?? null;
  },
});

export const create = internalMutation({
  args: { workspaceId: v.string(), keyHash: v.string() },
  handler: async (ctx, args) => {
    // Public sign-ups must not lock the owner out.
    if (args.workspaceId === ownerId()) {
      await ctx.db.insert("workspaces", args);
      return true;
    }
    const recent = await ctx.db
      .query("workspaces")
      .withIndex("by_creation_time", (q) => q.gt("_creationTime", Date.now() - HOUR_MS))
      .take(MAX_NEW_WORKSPACES_PER_HOUR);
    if (recent.length >= MAX_NEW_WORKSPACES_PER_HOUR) return false;
    await ctx.db.insert("workspaces", args);
    return true;
  },
});

// Deployment administrators only. The key opens the owner's original records on the consent page.
export const createOwnerWorkspaceKey = internalAction({
  args: {},
  handler: async (ctx): Promise<{ workspaceKey: string }> => {
    const workspaceKey = newWorkspaceKey();
    await ctx.runMutation(internal.workspace.create, {
      workspaceId: ownerId(),
      keyHash: await sha256Hex(workspaceKey),
    });
    return { workspaceKey };
  },
});
