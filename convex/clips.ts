import { internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const listByBusiness = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("clips")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .collect();
  },
});

export const upsert = internalMutation({
  args: {
    externalId: v.string(),
    businessId: v.string(),
    mediaItemId: v.string(),
    title: v.string(),
    startMs: v.number(),
    endMs: v.number(),
    trimmedLeadInMs: v.number(),
    openingVerbalHook: v.string(),
    topTextHook: v.string(),
    standaloneReason: v.string(),
    retentionDriver: v.string(),
    aspectRatio: v.literal("9:16"),
    framing: v.literal("centre_crop"),
    rawCaptionsJson: v.string(),
    cleanedCaptionsJson: v.string(),
    removedFillers: v.array(v.string()),
    keptPausesJson: v.string(),
    cutOffWordDetected: v.boolean(),
    audioSyncDriftMs: v.number(),
    qaIssuesJson: v.string(),
    qaStatus: v.union(v.literal("pass"), v.literal("auto_fixed"), v.literal("flagged")),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("clips")
      .withIndex("by_externalId", (q) => q.eq("externalId", args.externalId))
      .first();
    const now = new Date().toISOString();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: now });
      return existing._id;
    }
    return await ctx.db.insert("clips", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});
