import { internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const getByBusinessId = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("voiceProfiles")
      .withIndex("by_businessId", (q) => q.eq("businessId", args.businessId))
      .first();
  },
});

export const list = internalQuery({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("voiceProfiles").collect();
  },
});

export const upsert = internalMutation({
  args: {
    businessId: v.string(),
    slug: v.string(),
    name: v.string(),
    domain: v.string(),
    founderName: v.string(),
    location: v.string(),
    tagline: v.string(),
    coreThesis: v.string(),
    toneTraits: v.array(v.string()),
    writingRules: v.array(v.string()),
    bannedCliches: v.array(v.string()),
    prohibitedVerticals: v.array(v.string()),
    maxAvgSentenceWords: v.number(),
    proofPoints: v.array(v.string()),
    offers: v.array(
      v.object({
        name: v.string(),
        price: v.string(),
        summary: v.string(),
        ctaUrl: v.optional(v.string()),
      }),
    ),
    examplePosts: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("voiceProfiles")
      .withIndex("by_businessId", (q) => q.eq("businessId", args.businessId))
      .first();
    const updatedAt = new Date().toISOString();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt });
      return existing._id;
    }
    return await ctx.db.insert("voiceProfiles", { ...args, updatedAt });
  },
});
