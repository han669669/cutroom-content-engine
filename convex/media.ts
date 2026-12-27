import { internalQuery, internalMutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";

const MAX_LISTED = 100;

export const generateUploadUrl = internalMutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const listByBusiness = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("mediaItems")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .order("desc")
      .take(MAX_LISTED);
  },
});

export const upsert = internalMutation({
  args: {
    externalId: v.string(),
    businessId: v.string(),
    type: v.union(
      v.literal("video"),
      v.literal("audio"),
      v.literal("image"),
      v.literal("text"),
      v.literal("link"),
    ),
    title: v.string(),
    sourceUrl: v.optional(v.string()),
    storageId: v.optional(v.id("_storage")),
    rawText: v.optional(v.string()),
    externalLinks: v.array(v.string()),
    linkDossiersJson: v.string(),
    transcript: v.optional(v.string()),
    wordsJson: v.string(),
    fillerCount: v.number(),
    keptPausesJson: v.string(),
    transcriptionProvider: v.union(
      v.literal("local_parser"),
      v.literal("not_applicable"),
    ),
    status: v.union(
      v.literal("ingested"),
      v.literal("needs_analysis"),
      v.literal("clipped"),
      v.literal("archived"),
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("mediaItems")
      .withIndex("by_externalId", (q) => q.eq("externalId", args.externalId))
      .first();
    const now = new Date().toISOString();
    // An ID from another workspace must look the same as an unknown ID.
    if (existing && existing.businessId !== args.businessId) {
      throw new ConvexError("Source not found.");
    }
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: now });
      return existing._id;
    }
    return await ctx.db.insert("mediaItems", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});
