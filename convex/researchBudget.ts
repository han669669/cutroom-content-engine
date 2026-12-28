import { v } from "convex/values";
import { internalMutation, type MutationCtx } from "./_generated/server";
import { internal } from "./_generated/api";

export const MONTHLY_CREDITS = 1000;
export const WORKSPACE_CREDITS = 30;
export const RUN_CREDITS = 3;
const SHARED = "all";
const CACHE_MS = 30 * 60_000;
const WINDOW_MS = 31 * 24 * 60 * 60_000;

function budget(ctx: MutationCtx, id: string) {
  return ctx.db.query("researchBudgets").withIndex("by_business", q => q.eq("businessId", id)).unique();
}

const identity = { businessId: v.string(), lease: v.string(), cacheKey: v.string() };

export const reserve = internalMutation({
  args: identity,
  handler: async (ctx, { businessId, lease, cacheKey }) => {
    const now = Date.now();
    const own = await budget(ctx, businessId);
    if (own?.cacheKey === cacheKey && own.result && (own.expires ?? 0) > now) {
      return { cached: own.result };
    }
    const shared = await budget(ctx, SHARED);
    if ((shared?.until ?? 0) > now) {
      return { error: "Research is busy. Try again in a minute." };
    }
    const changes = [];
    for (const [row, scope, cap] of [[shared, SHARED, MONTHLY_CREDITS], [own, businessId, WORKSPACE_CREDITS]] as const) {
      const charges = row?.charges.filter(charge => charge.at > now - WINDOW_MS) ?? [];
      if (charges.reduce((sum, charge) => sum + charge.credits, RUN_CREDITS) > cap) {
        return { error: "Not enough research credits. Use a source you already have." };
      }
      const until = now + 60_000;
      charges.push({ at: until, credits: RUN_CREDITS });
      changes.push({ row, values: { businessId: scope, charges, lease, until } });
    }
    for (const { row, values } of changes) {
      if (row) await ctx.db.patch(row._id, values);
      else await ctx.db.insert("researchBudgets", values);
    }
    return { reserved: true };
  },
});

export const settle = internalMutation({
  args: { ...identity, credits: v.number(), result: v.optional(v.string()) },
  handler: async (ctx, { businessId, lease, credits, cacheKey, result }) => {
    const shared = await budget(ctx, SHARED);
    const own = await budget(ctx, businessId);
    if (shared?.lease !== lease || own?.lease !== lease || !Number.isSafeInteger(credits) || credits < 1) return;
    for (const row of [shared, own]) {
      await ctx.db.patch(row._id, {
        lease: undefined, until: undefined,
        charges: [...row.charges.slice(0, -1), { at: Date.now(), credits: credits > RUN_CREDITS ? MONTHLY_CREDITS : credits }],
        ...(row === own && result ? { cacheKey, result, expires: Date.now() + CACHE_MS } : {}),
      });
    }
    if (result) await ctx.scheduler.runAfter(CACHE_MS, internal.researchBudget.expire, { businessId });
  },
});

export const expire = internalMutation({
  args: { businessId: v.string() },
  handler: async (ctx, { businessId }) => {
    const own = await budget(ctx, businessId);
    if (own?.expires && own.expires <= Date.now()) {
      await ctx.db.patch(own._id, { result: undefined, cacheKey: undefined, expires: undefined });
    }
  },
});
