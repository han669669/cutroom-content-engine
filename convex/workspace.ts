import { v } from "convex/values";
import { components, internal } from "./_generated/api";
import { internalAction, internalMutation, internalQuery, type MutationCtx, type QueryCtx } from "./_generated/server";
import { releaseGuestStorage } from "./notifications";
import { ownerId, splitAccess } from "./owner";

const HOUR_MS = 60 * 60_000;
const DAY_MS = 24 * HOUR_MS;
export const MAX_NEW_WORKSPACES_PER_HOUR = 100;
export const MAX_NEW_WORKSPACES_PER_SOURCE_DAY = 20;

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
  ["webResearch", "by_business"],
  ["researchBudgets", "by_business"],
  ["tregUsage", "by_business"],
  ["tregCalls", "by_business"],
] as const;
const DELETE_ROWS_PER_TABLE = 20;
const DISCONNECT_BATCH = 50;
// Clears anything that was still being written when the person deleted the workspace.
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

// Internal addresses belong to a proxy, not to a person. Limiting them would block everybody.
function isPublicAddress(source: string): boolean {
  return !/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|f[cd]|fe[89ab]|0:0:0:0$)/.test(source);
}

// Research credits count for each group of networks. The three characters give 4,096 groups, so about a million IPv4
// addresses share one. That is too coarse to identify a person, so it can stay with the workspace.
// One IPv6 site can hold a whole /48, so a new /64 inside it stays in the same group.
async function networkGroup(source: string): Promise<string> {
  return (await sha256Hex(source.split(":").slice(0, 3).join(":"))).slice(0, 3);
}

function rowForKey(ctx: QueryCtx, keyHash: string) {
  return ctx.db
    .query("workspaces")
    .withIndex("by_keyHash", (q) => q.eq("keyHash", keyHash))
    .unique();
}

async function deleteKeys(ctx: MutationCtx, workspaceId: string): Promise<void> {
  const rows = await ctx.db
    .query("workspaces")
    .withIndex("by_workspaceId", (q) => q.eq("workspaceId", workspaceId))
    .collect();
  for (const row of rows) await ctx.db.delete(row._id);
}

export function identity({ workspaceId, access }: { workspaceId: string; access?: string }): string {
  return access ? `${workspaceId}.${access}` : workspaceId;
}

// Returns the identity that new app connections get.
export const findByKeyHash = internalQuery({
  args: { keyHash: v.string() },
  handler: async (ctx, { keyHash }) => {
    const row = await rowForKey(ctx, keyHash);
    return row ? identity(row) : null;
  },
});

export const create = internalMutation({
  args: { workspaceId: v.string(), keyHash: v.string(), access: v.string() },
  handler: async (ctx, args) => {
    // Public sign-ups must not lock the owner out.
    if (args.workspaceId === ownerId()) {
      // All keys of one workspace share its access value.
      const other = await ctx.db
        .query("workspaces")
        .withIndex("by_workspaceId", (q) => q.eq("workspaceId", args.workspaceId))
        .first();
      await ctx.db.insert("workspaces", other ? { ...args, access: other.access } : args);
      return true;
    }
    const { ip } = await ctx.meta.getRequestMetadata();
    const network = ip ? networkSource(ip) : "";
    const known = network !== "" && isPublicAddress(network);
    const source = known ? await sha256Hex(network) : "unknown";
    if (known) {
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
    await ctx.db.insert("workspaces", known ? { ...args, networkGroup: await networkGroup(network) } : args);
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

// Every identity that an app of this workspace may have used.
export function appIdentities(userId: string): string[] {
  const { workspaceId, access } = splitAccess(userId);
  return access ? [userId, workspaceId] : [userId];
}

// Whether a connection still belongs to its workspace.
export const hasAccess = internalQuery({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const { workspaceId, access } = splitAccess(userId);
    // Administrators create owner API keys without a workspace key.
    if (userId === ownerId()) return true;
    const row = await ctx.db
      .query("workspaces")
      .withIndex("by_workspaceId", (q) => q.eq("workspaceId", workspaceId))
      .first();
    return !!row && row.access === access;
  },
});

// Every older key of the workspace stops working. The old key must still be valid here,
// so that of two replacements at the same time only one succeeds.
export const replaceKey = internalMutation({
  args: { oldKeyHash: v.string(), keyHash: v.string(), access: v.string(), disconnect: v.boolean() },
  handler: async (ctx, { oldKeyHash, keyHash, access, disconnect }) => {
    const current = await rowForKey(ctx, oldKeyHash);
    if (!current || (await rowForKey(ctx, keyHash))) return false;
    await deleteKeys(ctx, current.workspaceId);
    await ctx.db.insert("workspaces", {
      workspaceId: current.workspaceId,
      keyHash,
      access: disconnect ? access : current.access,
      networkGroup: current.networkGroup,
    });
    if (disconnect) {
      await ctx.scheduler.runAfter(0, internal.workspace.disconnectApps, { userIds: appIdentities(identity(current)) });
    }
    return true;
  },
});

// Access stops at once. The records go in small batches, because one transaction cannot hold them all.
export const remove = internalMutation({
  args: { keyHash: v.string() },
  handler: async (ctx, { keyHash }) => {
    const current = await rowForKey(ctx, keyHash);
    if (!current) return false;
    const { workspaceId } = current;
    if (workspaceId === ownerId()) throw new Error("The owner workspace cannot be deleted here.");
    await deleteKeys(ctx, workspaceId);
    const userIds = appIdentities(identity(current));
    for (const delay of [0, SECOND_PASS_MS]) {
      await ctx.scheduler.runAfter(delay, internal.workspace.disconnectApps, { userIds });
      await ctx.scheduler.runAfter(delay, internal.workspace.removeRecords, { workspaceId });
    }
    return true;
  },
});

export const disconnectApps = internalMutation({
  args: { userIds: v.array(v.string()) },
  handler: async (ctx, { userIds }) => {
    let found = 0;
    for (const userId of userIds) {
      const grants = await ctx.runQuery(components.mcp.grants.list, { userId });
      for (const grant of grants.slice(0, DISCONNECT_BATCH)) {
        await ctx.runMutation(components.mcp.grants.revoke, { userId, grantId: grant._id });
      }
      found += grants.length;
    }
    if (found > 0) await ctx.scheduler.runAfter(0, internal.workspace.disconnectApps, { userIds });
  },
});

export const removeRecords = internalMutation({
  args: { workspaceId: v.string() },
  handler: async (ctx, { workspaceId }) => {
    // The owner's records use another ID, so this can never match them.
    if (!workspaceId.startsWith("ws_")) throw new Error("Only guest workspaces can be deleted.");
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
      access: randomHex(16),
    });
    return { workspaceKey };
  },
});
