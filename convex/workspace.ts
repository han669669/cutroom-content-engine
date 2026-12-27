import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { internalAction, internalMutation, internalQuery, type MutationCtx } from "./_generated/server";
import { releaseGuestStorage } from "./notifications";
import { ownerId } from "./owner";

const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;
const MAX_NEW_WORKSPACES_PER_HOUR = 100;
const MAX_NEW_WORKSPACES_PER_SOURCE_DAY = 10;

// Every table that holds a workspace's records. Add new ones here, so that deletion clears them.
const WORKSPACE_TABLES = [
  ["voiceProfiles", "by_businessId"],
  ["tasteSkills", "by_business_skill"],
  ["mediaItems", "by_business"],
  ["clips", "by_business"],
  ["drafts", "by_business"],
  ["draftDocuments", "by_business"],
  ["publishLogs", "by_business"],
  ["notificationOutbox", "by_business"],
  ["agentRuns", "by_business"],
] as const;
const DELETE_ROWS_PER_TABLE = 20;
// Longer than a sign-in code lives, so a connection approved just before deletion is also removed.
const SECOND_PASS_MS = 2 * 60_000;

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

// One IPv6 customer usually holds a whole /64, so only that part counts.
export function networkSource(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  if (!ip.includes(":")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "")).join(":");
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
    const { ip } = await ctx.meta.getRequestMetadata();
    const source = ip ? await sha256Hex(networkSource(ip)) : "unknown";
    if (ip) {
      const mine = await ctx.db
        .query("workspaceSignups")
        .withIndex("by_source", (q) => q.eq("source", source))
        .take(MAX_NEW_WORKSPACES_PER_SOURCE_DAY);
      if (mine.length >= MAX_NEW_WORKSPACES_PER_SOURCE_DAY) return false;
    }
    const recent = await ctx.db
      .query("workspaceSignups")
      .withIndex("by_creation_time", (q) => q.gt("_creationTime", Date.now() - HOUR_MS))
      .take(MAX_NEW_WORKSPACES_PER_HOUR);
    if (recent.length >= MAX_NEW_WORKSPACES_PER_HOUR) return false;
    await ctx.db.insert("workspaces", args);
    const signup = await ctx.db.insert("workspaceSignups", { source });
    await ctx.scheduler.runAfter(DAY_MS, internal.workspace.forgetSignup, { signup });
    return true;
  },
});

export const forgetSignup = internalMutation({
  args: { signup: v.id("workspaceSignups") },
  handler: async (ctx, { signup }) => {
    if (await ctx.db.get(signup)) await ctx.db.delete(signup);
  },
});

async function disconnectApps(ctx: MutationCtx, workspaceId: string): Promise<void> {
  for (const grant of await ctx.runQuery(components.mcp.grants.list, { userId: workspaceId })) {
    await ctx.runMutation(components.mcp.grants.revoke, { userId: workspaceId, grantId: grant._id });
  }
}

// Every older key of the workspace stops working.
export const replaceKey = internalMutation({
  args: { workspaceId: v.string(), keyHash: v.string(), disconnect: v.boolean() },
  handler: async (ctx, { workspaceId, keyHash, disconnect }) => {
    const old = await ctx.db
      .query("workspaces")
      .withIndex("by_workspaceId", (q) => q.eq("workspaceId", workspaceId))
      .collect();
    if (old.length === 0) return false;
    for (const row of old) await ctx.db.delete(row._id);
    await ctx.db.insert("workspaces", { workspaceId, keyHash });
    if (disconnect) await disconnectApps(ctx, workspaceId);
    return true;
  },
});

// Access stops at once. The records go in small batches, because one transaction cannot hold them all.
export const remove = internalMutation({
  args: { workspaceId: v.string() },
  handler: async (ctx, { workspaceId }) => {
    if (workspaceId === ownerId()) throw new Error("The owner workspace cannot be deleted here.");
    const keys = await ctx.db
      .query("workspaces")
      .withIndex("by_workspaceId", (q) => q.eq("workspaceId", workspaceId))
      .collect();
    for (const row of keys) await ctx.db.delete(row._id);
    await disconnectApps(ctx, workspaceId);
    await ctx.scheduler.runAfter(0, internal.workspace.removeRecords, { workspaceId });
    await ctx.scheduler.runAfter(SECOND_PASS_MS, internal.workspace.removeRecords, { workspaceId });
  },
});

export const removeRecords = internalMutation({
  args: { workspaceId: v.string() },
  handler: async (ctx, { workspaceId }) => {
    // The owner's records use another ID, so this can never match them.
    if (!workspaceId.startsWith("ws_")) throw new Error("Only guest workspaces can be deleted.");
    await disconnectApps(ctx, workspaceId);
    let deleted = 0;
    for (const [table, index] of WORKSPACE_TABLES) {
      // The cast is safe: every index in the list starts with businessId.
      const rows = await ctx.db
        .query(table as "drafts")
        .withIndex(index as "by_business", (q) => q.eq("businessId", workspaceId))
        .take(DELETE_ROWS_PER_TABLE);
      for (const row of rows) await ctx.db.delete(row._id);
      deleted += rows.length;
    }
    if (deleted > 0) await ctx.scheduler.runAfter(0, internal.workspace.removeRecords, { workspaceId });
    else await releaseGuestStorage(ctx, workspaceId);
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
