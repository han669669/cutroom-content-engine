"use node";

import { Sessions, Tools, client } from "anchorbrowser";
import { v } from "convex/values";
import { action } from "./_generated/server";

function configureAnchor(): string {
  const apiKey = process.env.ANCHORBROWSER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ANCHORBROWSER_API_KEY is not set in this Convex deployment.");
  }
  client.setConfig({ auth: () => apiKey });
  return apiKey;
}

function buildSessionBody() {
  // Free-plan safe default: empty session body.
  // Enable paid options only when ANCHORBROWSER_PLAN explicitly confirms the plan.
  const plan = (process.env.ANCHORBROWSER_PLAN ?? "free").trim().toLowerCase();
  if (plan === "growth" || plan === "enterprise") {
    return {
      session: { proxy: { active: true, type: "anchor_proxy" as const, country_code: "us" as const } },
      browser: {
        captcha_solver: { active: true },
        extra_stealth: { active: true },
        keep_http_cache: { active: true },
        adblock: { active: false },
        popup_blocker: { active: false },
      },
    };
  }
  if (plan === "starter" || plan === "team") {
    return {
      session: { proxy: { active: true, type: "anchor_proxy" as const, country_code: "us" as const } },
      browser: {
        captcha_solver: { active: true },
        keep_http_cache: { active: true },
        adblock: { active: false },
        popup_blocker: { active: false },
      },
    };
  }
  return {};
}

export const extractPageTitle = action({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    configureAnchor();
    let sessionId: string | undefined;
    try {
      const created = await Sessions.createSession({ body: buildSessionBody() });
      sessionId = created.data?.id;
      // Never log cdp_url.
      const response = await Tools.performWebTask({
        query: sessionId ? { sessionId } : undefined,
        body: {
          prompt: `Go to ${args.url} and return the page title and a 2-sentence summary.`,
        },
      });
      const resultData =
        response && typeof response === "object" && "data" in response
          ? (response as { data?: { result?: unknown; status?: string } }).data
          : undefined;
      if (resultData?.status && resultData.status !== "success") {
        throw new Error(String(resultData.result ?? "Anchor task failed"));
      }
      return { ok: true, result: resultData?.result ?? response };
    } finally {
      if (sessionId) {
        await Sessions.deleteSession({ path: { session_id: sessionId } });
      }
    }
  },
});

export const fetchWebpageHtml = action({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    configureAnchor();
    const html = await Tools.fetchWebpage({
      body: { url: args.url },
    });
    return { ok: true, html: typeof html === "string" ? html.slice(0, 50000) : String(html ?? "") };
  },
});
