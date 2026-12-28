import { v } from "convex/values";
import { internalMutation, type MutationCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { DEFAULT_BUSINESS_ID } from "./owner";

export const MONTHLY_CREDITS = 1000;
// For everyone together over any 24 hours, so that several networks cannot use all credits in one day.
export const DAY_CREDITS = 100;
export const WORKSPACE_CREDITS = 30;
// Five full workspaces. A home or an office can share it, but one network cannot use most of MONTHLY_CREDITS.
export const NETWORK_CREDITS = 150;
// Over any 24 hours, so that one network cannot use all of DAY_CREDITS and block everyone else.
export const NETWORK_DAY_CREDITS = 30;
export const RUN_CREDITS = 3;
const SHARED = "all";
const LEASE_MS = 60_000;
const CACHE_MS = 30 * 60_000;
const DAY_MS = 24 * 60 * 60_000;
const WINDOW_MS = 31 * DAY_MS;

function budget(ctx: MutationCtx, id: string) {
  return ctx.db.query("researchBudgets").withIndex("by_business", q => q.eq("businessId", id)).unique();
}

// Uses the network that created the workspace. Tool calls come from the assistant's servers, which many people share.
// Workspaces without a known network share one group, so they cannot avoid the limit. The owner has no network limit.
async function networkScope(ctx: MutationCtx, businessId: string) {
  if (businessId === DEFAULT_BUSINESS_ID) return null;
  const workspace = await ctx.db.query("workspaces").withIndex("by_workspaceId", q => q.eq("workspaceId", businessId)).first();
  return `network:${workspace?.networkGroup ?? "unknown"}`;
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
    const limits = [
      { row: own, scope: businessId, cap: WORKSPACE_CREDITS, dayCap: WORKSPACE_CREDITS, whose: "This workspace has" },
      { row: shared, scope: SHARED, cap: MONTHLY_CREDITS, dayCap: DAY_CREDITS, whose: "All Cutroom users together have" },
    ];
    const network = await networkScope(ctx, businessId);
    if (network) limits.push({ row: await budget(ctx, network), scope: network, cap: NETWORK_CREDITS, dayCap: NETWORK_DAY_CREDITS, whose: "Your network group has" });
    const changes = [];
    for (const { row, scope, cap, dayCap, whose } of limits) {
      const charges = row?.charges.filter(charge => charge.at > now - WINDOW_MS) ?? [];
      if (charges.reduce((sum, charge) => sum + charge.credits, RUN_CREDITS) > cap) {
        return { error: `${whose} no research credits left for now. Use a source you already have. The rest of Cutroom still works.` };
      }
      const today = charges.filter(charge => charge.at > now - DAY_MS);
      if (today.reduce((sum, charge) => sum + charge.credits, RUN_CREDITS) > dayCap) {
        return { error: `${whose} no research credits left for today. Try again tomorrow, or use a source you already have. The rest of Cutroom still works.` };
      }
      const until = now + LEASE_MS;
      charges.push({ at: until, credits: RUN_CREDITS });
      changes.push({ row, values: { businessId: scope, charges, lease, until } });
    }
    for (const { row, values } of changes) {
      if (row) await ctx.db.patch(row._id, values);
      else await ctx.db.insert("researchBudgets", values);
    }
    if (network) await ctx.scheduler.runAfter(WINDOW_MS + LEASE_MS, internal.researchBudget.forgetNetwork, { network });
    return { reserved: true };
  },
});

// A network row outlives its workspaces, so it must not keep search times for longer than the limit needs them.
export const forgetNetwork = internalMutation({
  args: { network: v.string() },
  handler: async (ctx, { network }) => {
    const row = await budget(ctx, network);
    if (!row) return;
    const charges = row.charges.filter(charge => charge.at > Date.now() - WINDOW_MS);
    if (charges.length) await ctx.db.patch(row._id, { charges });
    else await ctx.db.delete(row._id);
  },
});

export const settle = internalMutation({
  args: { ...identity, credits: v.number(), result: v.optional(v.string()) },
  handler: async (ctx, { businessId, lease, credits, cacheKey, result }) => {
    const shared = await budget(ctx, SHARED);
    const own = await budget(ctx, businessId);
    const network = await networkScope(ctx, businessId);
    const rows = [shared, own, ...(network ? [await budget(ctx, network)] : [])];
    if (!Number.isSafeInteger(credits) || credits < 1) return;
    const leased = rows.filter(row => row !== null && row.lease === lease) as NonNullable<typeof own>[];
    // The person can delete the workspace during a search. The shared count must still get the real cost.
    if (!leased.some(row => row.businessId === SHARED)) return;
    for (const row of leased) {
      await ctx.db.patch(row._id, {
        lease: undefined, until: undefined,
        charges: [...row.charges.slice(0, -1), { at: Date.now(), credits }],
        ...(row.businessId === businessId && result ? { cacheKey, result, expires: Date.now() + CACHE_MS } : {}),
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
