import type { IntegrationStatus } from "../domain/types.js";

export function getIntegrationStatuses(): IntegrationStatus[] {
  const hasAnchor = Boolean(process.env.ANCHORBROWSER_API_KEY?.trim());
  const anchorPlan = (process.env.ANCHORBROWSER_PLAN ?? "free").trim().toLowerCase();

  return [
    {
      id: "convex",
      label: "Convex + @convex-dev/mcp",
      configured: false,
      mode: "fallback",
      detail: "Local store only. Use the hosted MCP service separately for Convex.",
    },
    {
      id: "anchorbrowser",
      label: "Anchor Browser",
      configured: hasAnchor,
      mode: hasAnchor ? "live" : "fallback",
      detail: hasAnchor
        ? `Ready (plan=${anchorPlan}, empty session body default; deletes sessions in finally, never logs cdp_url).`
        : "External URL retrieval is disabled without a local Anchor key.",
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
