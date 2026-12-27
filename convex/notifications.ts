import { internalQuery, internalMutation, type MutationCtx } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import { DEFAULT_BUSINESS_ID } from "./owner";

export const enqueue = internalMutation({
  args: {
    externalId: v.string(),
    businessId: v.string(),
    kind: v.union(v.literal("morning_report"), v.literal("review_alert")),
    title: v.string(),
    body: v.string(),
    status: v.union(v.literal("queued_local"), v.literal("recorded")),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("notificationOutbox", {
      ...args,
      createdAt: new Date().toISOString(),
    });
  },
});

export const listByBusiness = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("notificationOutbox")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .collect();
  },
});

export const recordScheduledMorningTick = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = new Date().toISOString();
    await ctx.db.insert("agentRuns", {
      externalId: `cron-morning-${Date.now()}`,
      businessId: "commercial-a11studio-pro",
      operation: "cron.morning_routine",
      status: "ok",
      durationMs: 0,
      summary: "Daily Morning Routine check queued by Convex cron (00:00 UTC / 08:00 SGT).",
      createdAt: now,
    });
    await ctx.db.insert("notificationOutbox", {
      externalId: `notif-morning-${Date.now()}`,
      businessId: "commercial-a11studio-pro",
      kind: "morning_report",
      title: "Morning Routine triggered",
      body: "Scheduled check completed. Open Cutroom Content Studio in Claude to review drafts and grab manual posting kits.",
      status: "recorded",
      createdAt: now,
    });
  },
});

export const logPublish = internalMutation({
  args: {
    externalId: v.string(),
    businessId: v.string(),
    draftId: v.string(),
    channel: v.union(
      v.literal("linkedin_company"),
      v.literal("x_company"),
      v.literal("contra_community"),
    ),
    action: v.union(
      v.literal("kit_built"),
      v.literal("posted_manually"),
      v.literal("anchor_preview"),
    ),
    provider: v.union(
      v.literal("manual_handoff"),
      v.literal("anchor_browser"),
    ),
    idempotencyKey: v.string(),
    externalUrl: v.optional(v.string()),
    screenshotUrl: v.optional(v.string()),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("publishLogs")
      .withIndex("by_idempotencyKey", (q) => q.eq("idempotencyKey", args.idempotencyKey))
      .first();
    if (existing) return existing._id;
    return await ctx.db.insert("publishLogs", {
      ...args,
      createdAt: new Date().toISOString(),
    });
  },
});

const WRITE_LIMIT_WINDOW_MS = 60_000;
const WRITE_LIMIT_MAX_PER_WINDOW = 30;

// Guests share one database with the owner. These limits keep them from filling it.
const MB = 1_000_000;
const ALL_GUESTS = "all";
const GUEST_WORKSPACE_DAY_BYTES = 1 * MB;
const GUEST_WORKSPACE_TOTAL_BYTES = 10 * MB;
const GUEST_DAY_BYTES = 25 * MB;
const GUEST_TOTAL_BYTES = 250 * MB;

// The pricing page shows these, so it always gives the real limits.
export const GUEST_LIMITS = {
  dayMb: GUEST_WORKSPACE_DAY_BYTES / MB,
  totalMb: GUEST_WORKSPACE_TOTAL_BYTES / MB,
  allDayMb: GUEST_DAY_BYTES / MB,
  allTotalMb: GUEST_TOTAL_BYTES / MB,
  writesPerMinute: WRITE_LIMIT_MAX_PER_WINDOW,
};

async function reserveGuestStorage(ctx: MutationCtx, workspaceId: string, bytes: number, nowMs: number): Promise<void> {
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const changes = [];
  for (const [scope, maxDay, maxTotal] of [
    [workspaceId, GUEST_WORKSPACE_DAY_BYTES, GUEST_WORKSPACE_TOTAL_BYTES],
    [ALL_GUESTS, GUEST_DAY_BYTES, GUEST_TOTAL_BYTES],
  ] as const) {
    const row = await ctx.db
      .query("guestUsage")
      .withIndex("by_scope", (q) => q.eq("scope", scope))
      .unique();
    const dayBytes = (row?.day === day ? row.dayBytes : 0) + bytes;
    const totalBytes = (row?.totalBytes ?? 0) + bytes;
    if (totalBytes > maxTotal) {
      throw new ConvexError(
        scope === ALL_GUESTS
          ? "Cutroom storage for guests is full. You can still read and copy your saved drafts."
          : "This workspace is full. You can still read and copy your saved drafts.",
      );
    }
    if (dayBytes > maxDay) throw new ConvexError("The daily storage limit is reached. Try again after 00:00 UTC.");
    changes.push({ id: row?._id, value: { scope, day, dayBytes, totalBytes } });
  }
  for (const { id, value } of changes) {
    if (id) await ctx.db.patch(id, value);
    else await ctx.db.insert("guestUsage", value);
  }
}

// Gives a deleted workspace's space back to the other guests. Its page reads still count for everybody.
export async function releaseGuestStorage(ctx: MutationCtx, workspaceId: string): Promise<void> {
  const reads = await ctx.db
    .query("guestPageReads")
    .withIndex("by_scope", (q) => q.eq("scope", workspaceId))
    .unique();
  if (reads) await ctx.db.delete(reads._id);
  const usage = (scope: string) =>
    ctx.db
      .query("guestUsage")
      .withIndex("by_scope", (q) => q.eq("scope", scope))
      .unique();
  const [own, all] = [await usage(workspaceId), await usage(ALL_GUESTS)];
  if (!own) return;
  if (all) await ctx.db.patch(all._id, { totalBytes: Math.max(0, all.totalBytes - own.totalBytes) });
  await ctx.db.delete(own._id);
}

export const enforceWriteRateLimit = internalMutation({
  args: {
    businessId: v.string(),
    operation: v.string(),
    bytes: v.number(),
  },
  handler: async (ctx, args) => {
    const nowMs = Date.now();
    const cutoffIso = new Date(nowMs - WRITE_LIMIT_WINDOW_MS).toISOString();
    const recent = await ctx.db
      .query("agentRuns")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .order("desc")
      .take(WRITE_LIMIT_MAX_PER_WINDOW + 10);

    const recentWrites = recent.filter(
      (row) => row.operation.startsWith("mcp.write.") && row.createdAt >= cutoffIso,
    );
    if (recentWrites.length >= WRITE_LIMIT_MAX_PER_WINDOW) {
      return {
        allowed: false,
        retryAfterSec: 60,
        count: recentWrites.length,
      };
    }
    // Count the text twice, because the search indexes also store it, and add the log row below.
    if (args.businessId !== DEFAULT_BUSINESS_ID) {
      const workspace = await ctx.db
        .query("workspaces")
        .withIndex("by_workspaceId", (q) => q.eq("workspaceId", args.businessId))
        .first();
      if (!workspace) throw new ConvexError("This workspace was deleted. Connect Cutroom again.");
      await reserveGuestStorage(ctx, args.businessId, args.bytes * 2 + 1_000, nowMs);
    }

    await ctx.db.insert("agentRuns", {
      externalId: `mcp-write-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
      businessId: args.businessId,
      operation: `mcp.write.${args.operation}`,
      status: "ok",
      durationMs: 0,
      summary: `MCP write allowed (${args.operation})`,
      createdAt: new Date(nowMs).toISOString(),
    });
    return { allowed: true, retryAfterSec: 0, count: recentWrites.length + 1 };
  },
});
