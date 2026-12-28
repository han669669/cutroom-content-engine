import type { ToolCtx } from "@convex-dev/mcp";
import { internal } from "./_generated/api";

export async function reportFailure(
  ctx: Pick<ToolCtx, "scheduler">,
  category: "mcp_exception" | "mcp_5xx" | "research_failed",
) {
  if (!process.env.SENTRY_DSN) return;
  try {
    await ctx.scheduler.runAfter(0, internal.monitoring.capture, { category });
  } catch {
    return;
  }
}
