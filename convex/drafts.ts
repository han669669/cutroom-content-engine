import { internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const listByBusiness = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("drafts")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .collect();
  },
});

export const searchBody = internalQuery({
  args: {
    businessId: v.string(),
    searchQuery: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("drafts")
      .withSearchIndex("search_drafts", (q) =>
        q.search("body", args.searchQuery).eq("businessId", args.businessId),
      )
      .take(20);
  },
});

export const upsert = internalMutation({
  args: {
    externalId: v.string(),
    businessId: v.string(),
    channel: v.union(
      v.literal("linkedin_company"),
      v.literal("x_company"),
      v.literal("contra_community"),
    ),
    mediaItemId: v.optional(v.string()),
    clipId: v.optional(v.string()),
    title: v.string(),
    topHook: v.string(),
    body: v.string(),
    urls: v.array(v.string()),
    tags: v.array(v.string()),
    addWorkToProfile: v.optional(v.boolean()),
    mediaAttachmentUrl: v.optional(v.string()),
    status: v.union(
      v.literal("draft"),
      v.literal("in_review"),
      v.literal("approved"),
      v.literal("scheduled"),
      v.literal("published"),
      v.literal("rejected"),
      v.literal("needs_changes"),
    ),
    voiceLintJson: v.string(),
    channelValidationJson: v.string(),
    humanFeedback: v.optional(v.string()),
    scheduledFor: v.optional(v.string()),
    publishedUrl: v.optional(v.string()),
    publishedAt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("drafts")
      .withIndex("by_externalId", (q) => q.eq("externalId", args.externalId))
      .first();
    const now = new Date().toISOString();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt: now });
      return existing._id;
    }
    return await ctx.db.insert("drafts", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});
