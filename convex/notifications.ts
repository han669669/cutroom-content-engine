import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const enqueue = mutation({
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

export const listByBusiness = query({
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

export const logPublish = mutation({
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
