import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { changeSettings, decideConnect, showConnect, showSettings } from "./consent";
import { serveImage } from "./images";
import { registerMcpRoutes } from "./mcpHttp";
import { GUEST_LIMITS } from "./notifications";
import { renderLandingPage, renderPricingPage, renderSubprocessorsPage } from "./pages";
import { GUEST_DAY_PAGES, GUEST_MONTH_PAGES, GUEST_WORKSPACE_DAY_PAGES } from "./research";
import { renderLlmsTxt, renderRobots, renderSitemap } from "./site";

const LIMITS = { ...GUEST_LIMITS, dayPages: GUEST_WORKSPACE_DAY_PAGES, allDayPages: GUEST_DAY_PAGES, allMonthPages: GUEST_MONTH_PAGES };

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
    return new Response(renderPricingPage(LIMITS), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }),
});

http.route({
  path: "/subprocessors",
  method: "GET",
  handler: httpAction(async () => new Response(renderSubprocessorsPage(), { headers: { "Content-Type": "text/html; charset=utf-8" } })),
});

http.route({
  pathPrefix: "/images/",
  method: "GET",
  handler: serveImage,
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
    return new Response(renderLlmsTxt(LIMITS), {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }),
});

http.route({
  path: "/robots.txt",
  method: "GET",
  handler: httpAction(async () => new Response(renderRobots(), { headers: { "Content-Type": "text/plain; charset=utf-8" } })),
});

http.route({
  path: "/sitemap.xml",
  method: "GET",
  handler: httpAction(async () => new Response(renderSitemap(), { headers: { "Content-Type": "application/xml; charset=utf-8" } })),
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
