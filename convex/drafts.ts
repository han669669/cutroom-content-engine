import { internalQuery, internalMutation, type QueryCtx } from "./_generated/server";
import { ConvexError, v } from "convex/values";

const MAX_LISTED = 100;

async function findInWorkspace(ctx: QueryCtx, businessId: string, externalId: string) {
  const found = await ctx.db
    .query("drafts")
    .withIndex("by_externalId", (q) => q.eq("externalId", externalId))
    .first();
  return found?.businessId === businessId ? found : null;
}

export const listByBusiness = internalQuery({
  args: { businessId: v.string(), before: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const last = args.before ? await findInWorkspace(ctx, args.businessId, args.before) : null;
    if (args.before && !last) throw new ConvexError("Draft not found.");
    return await ctx.db
      .query("drafts")
      .withIndex("by_business", (q) => {
        const inWorkspace = q.eq("businessId", args.businessId);
        return last ? inWorkspace.lt("_creationTime", last._creationTime) : inWorkspace;
      })
      .order("desc")
      .take(MAX_LISTED);
  },
});

export const getByExternalId = internalQuery({
  args: { businessId: v.string(), externalId: v.string() },
  handler: async (ctx, args) => await findInWorkspace(ctx, args.businessId, args.externalId),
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
    // An ID from another workspace must look the same as an unknown ID.
    if (existing && existing.businessId !== args.businessId) {
      throw new ConvexError("Draft not found.");
    }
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

export const getDocument = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("draftDocuments")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .unique();
    return row?.url ?? null;
  },
});

export const saveDocument = internalMutation({
  args: { businessId: v.string(), url: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("draftDocuments")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .unique();
    if (row) await ctx.db.patch(row._id, args);
    else await ctx.db.insert("draftDocuments", args);
  },
});
