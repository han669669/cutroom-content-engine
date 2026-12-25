"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";

const ANCHOR_API_BASE = "https://api.anchorbrowser.io";

function getAnchorKey(): string {
  const apiKey = process.env.ANCHORBROWSER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ANCHORBROWSER_API_KEY is not set in this Convex deployment.");
  }
  return apiKey;
}

function buildSessionBody(): Record<string, unknown> {
  // Free-plan safe default: empty session body.
  // Enable paid options only when ANCHORBROWSER_PLAN explicitly confirms the plan.
  const plan = (process.env.ANCHORBROWSER_PLAN ?? "free").trim().toLowerCase();
  if (plan === "growth" || plan === "enterprise") {
    return {
      session: { proxy: { active: true, type: "anchor_proxy", country_code: "us" } },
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
      session: { proxy: { active: true, type: "anchor_proxy", country_code: "us" } },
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

async function deleteSessionSafely(apiKey: string, sessionId: string): Promise<void> {
  try {
    await fetch(`${ANCHOR_API_BASE}/v1/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
      headers: { "anchor-api-key": apiKey },
    });
  } catch {
    // Best-effort cleanup; never log credentials or cdp_url.
  }
}

// Calls Anchor Browser's documented REST API directly inside Convex Node actions
// to avoid bundling playwright-core (a transitive dep of the SDK's local browser helper).
export const extractPageTitle = action({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    const apiKey = getAnchorKey();
    let sessionId: string | undefined;
    try {
      const createRes = await fetch(`${ANCHOR_API_BASE}/v1/sessions`, {
        method: "POST",
        headers: {
          "anchor-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildSessionBody()),
      });
      if (!createRes.ok) {
        const reqId = createRes.headers.get("x-request-id") ?? "unknown";
        const body = await createRes.text();
        throw new Error(`Anchor createSession failed (${createRes.status}, x-request-id=${reqId}): ${body.slice(0, 300)}`);
      }
      const created = (await createRes.json()) as { data?: { id?: string } };
      sessionId = created.data?.id;
      // Never log cdp_url.
      const taskUrl = sessionId
        ? `${ANCHOR_API_BASE}/v1/tools/perform-web-task?sessionId=${encodeURIComponent(sessionId)}`
        : `${ANCHOR_API_BASE}/v1/tools/perform-web-task`;
      const taskRes = await fetch(taskUrl, {
        method: "POST",
        headers: {
          "anchor-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: `Go to ${args.url} and return the page title and a 2-sentence summary.`,
        }),
      });
      if (!taskRes.ok) {
        const reqId = taskRes.headers.get("x-request-id") ?? "unknown";
        const body = await taskRes.text();
        throw new Error(`Anchor perform-web-task failed (${taskRes.status}, x-request-id=${reqId}): ${body.slice(0, 300)}`);
      }
      const payload = (await taskRes.json()) as { data?: { status?: string; result?: unknown } };
      if (payload.data?.status && payload.data.status !== "success") {
        throw new Error(String(payload.data.result ?? "Anchor task returned non-success status"));
      }
      return { ok: true, result: payload.data?.result ?? payload };
    } finally {
      if (sessionId) {
        await deleteSessionSafely(apiKey, sessionId);
      }
    }
  },
});

export const fetchWebpageHtml = action({
  args: { url: v.string() },
  handler: async (_ctx, args) => {
    const apiKey = getAnchorKey();
    const res = await fetch(`${ANCHOR_API_BASE}/v1/tools/fetch/webpage`, {
      method: "POST",
      headers: {
        "anchor-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ url: args.url }),
    });
    if (!res.ok) {
      const reqId = res.headers.get("x-request-id") ?? "unknown";
      const body = await res.text();
      throw new Error(`Anchor fetchWebpage failed (${res.status}, x-request-id=${reqId}): ${body.slice(0, 300)}`);
    }
    const html = await res.text();
    return { ok: true, html: html.slice(0, 50000) };
  },
});
