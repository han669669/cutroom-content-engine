import { internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";

const skillIdValidator = v.union(
  v.literal("taste_clipping"),
  v.literal("edit"),
  v.literal("morning_routine"),
);

export const listByBusiness = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("tasteSkills")
      .withIndex("by_business_skill", (q) => q.eq("businessId", args.businessId))
      .collect();
  },
});

export const upsert = internalMutation({
  args: {
    skillId: skillIdValidator,
    businessId: v.string(),
    title: v.string(),
    version: v.number(),
    summary: v.string(),
    checklist: v.array(v.string()),
    instructions: v.string(),
    learnings: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("tasteSkills")
      .withIndex("by_business_skill", (q) =>
        q.eq("businessId", args.businessId).eq("skillId", args.skillId),
      )
      .first();
    const updatedAt = new Date().toISOString();
    if (existing) {
      await ctx.db.patch(existing._id, { ...args, updatedAt });
      return existing._id;
    }
    return await ctx.db.insert("tasteSkills", { ...args, updatedAt });
  },
});
