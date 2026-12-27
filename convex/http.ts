import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { changeSettings, decideConnect, showConnect, showSettings } from "./consent";
import { registerMcpRoutes } from "./mcpHttp";
import { GUEST_LIMITS } from "./notifications";
import { renderLandingPage, renderPricingPage } from "./pages";
import { GUEST_DAY_PAGES, GUEST_MONTH_PAGES, GUEST_WORKSPACE_DAY_PAGES } from "./research";

const http = httpRouter();

// Mount @convex-dev/mcp Streamable HTTP + OAuth 2.1 discovery routes at origin root.
registerMcpRoutes(http);

http.route({
  path: "/",
  method: "GET",
  handler: httpAction(async () => {
    return new Response(renderLandingPage(), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }),
});

http.route({
  path: "/pricing",
  method: "GET",
  handler: httpAction(async () => {
    return new Response(renderPricingPage({ ...GUEST_LIMITS, dayPages: GUEST_WORKSPACE_DAY_PAGES, allDayPages: GUEST_DAY_PAGES, allMonthPages: GUEST_MONTH_PAGES }), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }),
});

http.route({ path: "/connect", method: "GET", handler: httpAction(showConnect) });
http.route({ path: "/connect", method: "POST", handler: httpAction(decideConnect) });
http.route({ path: "/connect/settings", method: "GET", handler: httpAction(showSettings) });
http.route({ path: "/connect/settings", method: "POST", handler: httpAction(changeSettings) });
// Older links.
http.route({ path: "/connect/key", method: "GET", handler: httpAction(showSettings) });

http.route({
  path: "/health",
  method: "GET",
  handler: httpAction(async (ctx) => {
    // The caller's own address, to confirm which one the workspace limit sees.
    const { ip } = await ctx.meta.getRequestMetadata();
    return new Response(
      JSON.stringify({
        ok: true,
        yourAddress: ip,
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

Turns one video into LinkedIn, X, and Contra drafts in your own voice, inside Claude or ChatGPT. Each person gets a private workspace. By a11 Studio, Singapore.

## Active MVP Stack
- Convex (cutroom-content-engine) + @convex-dev/mcp (guided tools, one live drafts page, private workspaces, zero BYOK, OAuth 2.1 + Streamable HTTP MCP 2026-07-28)
- Anchor Browser (reads brand websites and pages, checks published posts, researches questions with sources)

## Manual Publishing Channels (MVP)
- LinkedIn Company Page (manual copy-ready kit)
- X Company Account (manual copy-ready kit)
- Contra Community Feed (manual copy-ready kit)

## Endpoints
- Landing page: https://colorless-dodo-671.convex.site/
- Connect guide (human): https://colorless-dodo-671.convex.site/connect
- Pricing (free, no account): https://colorless-dodo-671.convex.site/pricing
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
  // Public demo content is independent of all live workspace records.
  handler: httpAction(async () => {
    return Response.json({
      tagline: "Cutroom, your written content that made the cut.",
      coreThesis: "Your product is not the story. Your customer is.",
      domain: "https://commercial.a11studio.pro",
    });
  }),
});

export default http;
