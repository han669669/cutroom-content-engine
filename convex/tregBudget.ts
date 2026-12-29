import { v } from "convex/values";
import { internalMutation, internalQuery, type MutationCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { networkScope } from "./researchBudget";

// Counted in calls. Treg gives the whole account 200 free social calls a day and 6,000 a month, and its day starts at
// 00:00 UTC, so these limits use the same day. The rest stays free for the owner's own use of the account.
export const SOCIAL_LIMITS = {
  workspace: { day: 10, month: 100 },
  // Three full workspaces a day. A home or an office can share it, but one network cannot block everyone else.
  network: { day: 30, month: 300 },
  everyone: { day: 180, month: 5000 },
};
// Free calls cost nothing. If Treg ever charges this much in 31 days (0.10 USD), every call stops.
export const MAX_COST_MICRO = 100_000;
const SHARED = "all";
const DAY_MS = 24 * 60 * 60_000;
const WINDOW_DAYS = 31;

const dayOf = (time: number) => new Date(time).toISOString().slice(0, 10);
const oldestDay = () => dayOf(Date.now() - (WINDOW_DAYS - 1) * DAY_MS);

function usage(ctx: MutationCtx, scope: string) {
  return ctx.db.query("tregUsage").withIndex("by_business", (q) => q.eq("businessId", scope)).unique();
}

// Counts the calls before they are sent. A call that fails still counts, because Treg counts it too.
export const reserve = internalMutation({
  args: { businessId: v.string(), calls: v.number() },
  handler: async (ctx, { businessId, calls }): Promise<{ day: string; network: string | null } | { error: string }> => {
    const day = dayOf(Date.now());
    const network = await networkScope(ctx, businessId);
    const scopes = [
      { scope: businessId, limit: SOCIAL_LIMITS.workspace, whose: "This workspace has" },
      ...(network ? [{ scope: network, limit: SOCIAL_LIMITS.network, whose: "Your network group has" }] : []),
      { scope: SHARED, limit: SOCIAL_LIMITS.everyone, whose: "All Dodo users together have" },
    ];
    const changes = [];
    for (const { scope, limit, whose } of scopes) {
      const row = await usage(ctx, scope);
      const days = row?.days.filter((d) => d.day >= oldestDay()) ?? [];
      if (scope === SHARED && days.reduce((sum, d) => sum + d.costMicro, 0) >= MAX_COST_MICRO) {
        return { error: "Social search is off for now. Paste the text instead. The rest of Dodo still works." };
      }
      const today = days.find((d) => d.day === day) ?? { day, calls: 0, costMicro: 0 };
      if (today.calls + calls > limit.day) {
        return { error: `${whose} no social searches left for today. Try again after 00:00 UTC, or paste the text. The rest of Dodo still works.` };
      }
      if (days.reduce((sum, d) => sum + d.calls, calls) > limit.month) {
        return { error: `${whose} no social searches left for now. Paste the text instead. The rest of Dodo still works.` };
      }
      changes.push({ row, value: { businessId: scope, days: [...days.filter((d) => d.day !== day), { ...today, calls: today.calls + calls }] } });
    }
    for (const { row, value } of changes) {
      if (row) await ctx.db.patch(row._id, value);
      else await ctx.db.insert("tregUsage", value);
    }
    if (network) await ctx.scheduler.runAfter(WINDOW_DAYS * DAY_MS, internal.tregBudget.forgetNetwork, { network });
    return { day, network };
  },
});

// One row for each answered call, with Treg's own id and cost, so that a bill can be checked or passed on later.
export const record = internalMutation({
  args: { businessId: v.string(), day: v.string(), network: v.union(v.string(), v.null()), tool: v.string(), callId: v.string(), costMicro: v.number() },
  handler: async (ctx, { day, network, ...call }) => {
    await ctx.db.insert("tregCalls", call);
    if (!call.costMicro) return;
    for (const scope of [call.businessId, SHARED, ...(network ? [network] : [])]) {
      const row = await usage(ctx, scope);
      if (row) await ctx.db.patch(row._id, { days: row.days.map((d) => (d.day === day ? { ...d, costMicro: d.costMicro + call.costMicro } : d)) });
    }
  },
});

// A network row outlives its workspaces, so it must not stay longer than the limit needs it.
export const forgetNetwork = internalMutation({
  args: { network: v.string() },
  handler: async (ctx, { network }) => {
    const row = await usage(ctx, network);
    if (!row) return;
    const days = row.days.filter((d) => d.day >= oldestDay());
    if (days.length) await ctx.db.patch(row._id, { days });
    else await ctx.db.delete(row._id);
  },
});

// Usage for the 100 busiest customers over 31 days, for the owner. Deleted workspaces are only in the total.
export const report = internalQuery({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("tregUsage").take(5000);
    const shared = (await ctx.db.query("tregUsage").withIndex("by_business", (q) => q.eq("businessId", SHARED)).unique())?.days ?? [];
    const total = (days: { day: string; calls: number; costMicro: number }[]) => {
      const recent = days.filter((d) => d.day >= oldestDay());
      return { calls: recent.reduce((sum, d) => sum + d.calls, 0), costUsd: recent.reduce((sum, d) => sum + d.costMicro, 0) / 1_000_000 };
    };
    const today = shared.find((d) => d.day === dayOf(Date.now()));
    return {
      days: WINDOW_DAYS,
      callsToday: today?.calls ?? 0,
      callsTodayLimit: SOCIAL_LIMITS.everyone.day,
      everyone: total(shared),
      workspaces: rows
        .filter((row) => row.businessId !== SHARED && !row.businessId.startsWith("network:"))
        .map((row) => ({ workspaceId: row.businessId, ...total(row.days) }))
        .filter((row) => row.calls > 0)
        .sort((a, b) => b.calls - a.calls)
        .slice(0, 100),
    };
  },
});
