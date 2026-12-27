import { ConvexError, v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";

// Longer than the longest run, so a run that lost its last check does not block the next one.
const STALE_MS = 12 * 60_000;

export const begin = internalMutation({
  args: { externalId: v.string(), businessId: v.string(), question: v.string() },
  handler: async (ctx, args) => {
    const last = await ctx.db
      .query("webResearch")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .order("desc")
      .first();
    if (last?.status === "running" && Date.now() - last._creationTime < STALE_MS) {
      throw new ConvexError("A research run is in progress. Call get_web_research for its result first.");
    }
    await ctx.db.insert("webResearch", { ...args, status: "running" });
  },
});

export const finish = internalMutation({
  args: {
    externalId: v.string(),
    resultJson: v.optional(v.string()),
    error: v.optional(v.string()),
    creditsUsed: v.optional(v.number()),
    replayUrl: v.optional(v.string()),
  },
  handler: async (ctx, { externalId, ...outcome }) => {
    const run = await ctx.db
      .query("webResearch")
      .withIndex("by_externalId", (q) => q.eq("externalId", externalId))
      .unique();
    if (run?.status === "running") await ctx.db.patch(run._id, { ...outcome, status: outcome.resultJson ? "done" : "failed" });
  },
});

export const latest = internalQuery({
  args: { businessId: v.string(), externalId: v.optional(v.string()) },
  handler: async (ctx, { businessId, externalId }) => {
    if (!externalId) {
      return await ctx.db
        .query("webResearch")
        .withIndex("by_business", (q) => q.eq("businessId", businessId))
        .order("desc")
        .first();
    }
    const run = await ctx.db
      .query("webResearch")
      .withIndex("by_externalId", (q) => q.eq("externalId", externalId))
      .unique();
    return run?.businessId === businessId ? run : null;
  },
});

const ALL_GUESTS = "all";
export const GUEST_WORKSPACE_DAY_PAGES = 10;
export const GUEST_DAY_PAGES = 50;
// Anchor's pages give 0.00095 and 0.005 credits for one page. At the higher price this is 1.50 credits a month,
// which is the most that the owner approved.
export const GUEST_MONTH_PAGES = 300;

// Guests read pages on the owner's Anchor credits, so all guests together have one limit.
export const reserveGuestPages = internalMutation({
  args: { workspaceId: v.string(), pages: v.number() },
  handler: async (ctx, { workspaceId, pages }) => {
    const day = new Date().toISOString().slice(0, 10);
    const changes = [];
    for (const [scope, max] of [[workspaceId, GUEST_WORKSPACE_DAY_PAGES], [ALL_GUESTS, GUEST_DAY_PAGES]] as const) {
      const row = await ctx.db.query("guestPageReads").withIndex("by_scope", (q) => q.eq("scope", scope)).unique();
      const count = (row?.day === day ? row.count : 0) + pages;
      if (count > max) return false;
      const monthCount = (row?.day.slice(0, 7) === day.slice(0, 7) ? row.monthCount : 0) + pages;
      if (scope === ALL_GUESTS && monthCount > GUEST_MONTH_PAGES) return false;
      changes.push({ id: row?._id, value: { scope, day, count, monthCount } });
    }
    for (const { id, value } of changes) {
      if (id) await ctx.db.patch(id, value);
      else await ctx.db.insert("guestPageReads", value);
    }
    return true;
  },
});
