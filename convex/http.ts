import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";
import { mcp } from "./mcp";
import { renderConnectPage, renderLandingPage } from "./pages";

const http = httpRouter();
const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

// Mount @convex-dev/mcp Streamable HTTP + OAuth 2.1 discovery routes at origin root.
mcp.registerRoutes(http);

async function loadLandingContext(ctx: Parameters<Parameters<typeof httpAction>[0]>[0]) {
  const [profile, skills, drafts] = await Promise.all([
    ctx.runQuery(api.businesses.getByBusinessId, { businessId: DEFAULT_BUSINESS_ID }),
    ctx.runQuery(api.skills.listByBusiness, { businessId: DEFAULT_BUSINESS_ID }),
    ctx.runQuery(api.drafts.listByBusiness, { businessId: DEFAULT_BUSINESS_ID }),
  ]);
  return {
    tagline: profile?.tagline ?? "Cutroom, your written content that made the cut.",
    coreThesis: profile?.coreThesis ?? "Your product is not the story. Your customer is.",
    domain: profile?.domain ?? "https://commercial.a11studio.pro",
    bannedCliches: profile?.bannedCliches ?? ["game-changer", "revolutionary", "supercharge", "leverage"],
    prohibitedVerticals: profile?.prohibitedVerticals ?? ["scam", "vape", "gambling", "prediction market"],
    maxAvgSentenceWords: profile?.maxAvgSentenceWords ?? 14,
    draftCount: drafts.length,
    skillCount: skills.length,
  };
}

http.route({
  path: "/",
  method: "GET",
  handler: httpAction(async (ctx) => {
    const data = await loadLandingContext(ctx);
    return new Response(renderLandingPage(data), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }),
});

http.route({
  path: "/connect",
  method: "GET",
  handler: httpAction(async (_ctx, req) => {
    const origin = new URL(req.url).origin;
    return new Response(renderConnectPage(`${origin}/mcp`), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }),
});

http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async () => {
    return new Response(
      JSON.stringify({
        ok: true,
        service: "cutroom-convex",
        tagline: "Cutroom, your written content that made the cut.",
        mcpSpec: "2026-07-28",
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  }),
});

http.route({
  path: "/llms.txt",
  method: "GET",
  handler: httpAction(async () => {
    const body = `# Cutroom

> Cutroom, your written content that made the cut.

1-person content engine MCP server for commercial.a11studio.pro (a11 Studio, Singapore).

## Active MVP Stack
- Convex (cutroom-content-engine) + @convex-dev/mcp (13 native tools, abuse guardrails, zero BYOK, OAuth 2.1 + Streamable HTTP MCP 2026-07-28)
- Anchor Browser (Free plan empty session body default; page extraction & Contra previews)

## Manual Publishing Channels (MVP)
- LinkedIn Company Page (manual copy-ready kit)
- X Company Account (manual copy-ready kit)
- Contra Community Feed (manual copy-ready kit + optional Anchor Browser preview)

## Endpoints
- Landing page: https://colorless-dodo-671.convex.site/
- Connect guide (human): https://colorless-dodo-671.convex.site/connect
- MCP (Convex native tools): https://colorless-dodo-671.convex.site/mcp
- Health: https://colorless-dodo-671.convex.site/health
- Brand voice: https://colorless-dodo-671.convex.site/api/voice
- This index: https://colorless-dodo-671.convex.site/llms.txt

## Backlog
Box.com watch folder, live LinkedIn/X API publishing, post analytics, Sunday winner ranking, and extra partners are deferred until after MVP.
`;
    return new Response(body, {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }),
});

http.route({
  path: "/api/voice",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const url = new URL(req.url);
    const businessId = url.searchParams.get("businessId") ?? DEFAULT_BUSINESS_ID;
    const profile = await ctx.runQuery(api.businesses.getByBusinessId, { businessId });
    return new Response(JSON.stringify(profile ?? null), {
      status: profile ? 200 : 404,
      headers: { "Content-Type": "application/json" },
    });
  }),
});

export default http;
