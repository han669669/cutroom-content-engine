import type { IntegrationStatus } from "../domain/types.js";

export function getIntegrationStatuses(): IntegrationStatus[] {
  const hasConvex = Boolean(process.env.CONVEX_URL?.trim());
  const hasAnchor = Boolean(process.env.ANCHORBROWSER_API_KEY?.trim());
  const anchorPlan = (process.env.ANCHORBROWSER_PLAN ?? "free").trim().toLowerCase();

  return [
    {
      id: "convex",
      label: "Convex + @convex-dev/mcp",
      configured: hasConvex,
      mode: hasConvex ? "live" : "fallback",
      detail: hasConvex
        ? "Connected to Convex project cutroom-content-engine (colorless-dodo-671)."
        : "Project cutroom-content-engine created (https://colorless-dodo-671.convex.cloud); using local fallback store until convex/ is deployed.",
    },
    {
      id: "anchorbrowser",
      label: "Anchor Browser",
      configured: hasAnchor,
      mode: hasAnchor ? "live" : "fallback",
      detail: hasAnchor
        ? `Ready (plan=${anchorPlan}, empty session body default; deletes sessions in finally, never logs cdp_url).`
        : "Key saved in Convex production env (Free plan, empty session body default). Local runtime uses SSRF-safe direct fetch fallback; live Anchor verification deferred to backlog.",
    },
    {
      id: "linkedin",
      label: "LinkedIn Company Page",
      configured: true,
      mode: "manual_kit",
      detail: "Manual posting kit only (API publishing & analytics in backlog).",
    },
    {
      id: "x",
      label: "X Company Account",
      configured: true,
      mode: "manual_kit",
      detail: "Manual posting kit only (API publishing & analytics in backlog).",
    },
    {
      id: "contra",
      label: "Contra Community Feed",
      configured: true,
      mode: "manual_kit",
      detail: "Manual posting kit with tags, 'Add work to profile' toggle reminder, and optional Anchor Browser preview.",
    },
  ];
}
