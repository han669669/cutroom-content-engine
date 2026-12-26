import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";
import { mcp } from "./mcp";

const http = httpRouter();
const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

// Mount @convex-dev/mcp Streamable HTTP + OAuth 2.1 discovery routes at origin root.
mcp.registerRoutes(http);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

http.route({
  path: "/",
  method: "GET",
  handler: httpAction(async (ctx) => {
    const [profile, skills, drafts] = await Promise.all([
      ctx.runQuery(api.businesses.getByBusinessId, { businessId: DEFAULT_BUSINESS_ID }),
      ctx.runQuery(api.skills.listByBusiness, { businessId: DEFAULT_BUSINESS_ID }),
      ctx.runQuery(api.drafts.listByBusiness, { businessId: DEFAULT_BUSINESS_ID }),
    ]);

    const tagline = escapeHtml(profile?.tagline ?? "Cutroom, your written content that made the cut.");
    const thesis = escapeHtml(profile?.coreThesis ?? "Your product is not the story. Your customer is.");
    const domain = escapeHtml(profile?.domain ?? "https://commercial.a11studio.pro");
    const readyCount = drafts.filter((d) => d.status === "approved").length;
    const reviewCount = drafts.filter((d) => d.status === "in_review" || d.status === "needs_changes").length;

    const draftRows = drafts
      .slice(0, 6)
      .map((draft) => {
        const channel = escapeHtml(draft.channel.replace("_", " "));
        const title = escapeHtml(draft.title);
        const hook = escapeHtml(draft.topHook);
        const status = escapeHtml(draft.status.replace("_", " "));
        return `<div class="draft">
          <div class="draft-top">
            <span class="mono tag">${channel}</span>
            <span class="status">${status}</span>
          </div>
          <h3>${title}</h3>
          <p>${hook}</p>
        </div>`;
      })
      .join("");

    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Cutroom — a11 Studio</title>
  <style>
    :root {
      --bg: #faf9f5;
      --surface: #ffffff;
      --subtle: #f5f4ed;
      --ink: #141413;
      --muted: #5a5953;
      --border: rgba(31, 30, 29, 0.14);
      --accent: #b52f24;
      --accent-soft: #faeae8;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #141413;
        --surface: #1e1e1c;
        --subtle: #262624;
        --ink: #faf9f5;
        --muted: #b0aea5;
        --border: rgba(222, 220, 209, 0.16);
        --accent: #ff8a7a;
        --accent-soft: rgba(255, 138, 122, 0.14);
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 20px 64px;
      background: var(--bg);
      color: var(--ink);
      font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    main { max-width: 880px; margin: 0 auto; }
    header { border-bottom: 1px solid var(--border); padding-bottom: 20px; margin-bottom: 28px; }
    .eyebrow {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 10px;
    }
    h1 { margin: 0 0 8px; font-size: 28px; letter-spacing: -0.02em; }
    h2 { margin: 28px 0 12px; font-size: 15px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); }
    p { margin: 0; color: var(--muted); }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 24px; }
    .stat { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; }
    .stat strong { display: block; font-size: 22px; font-variant-numeric: tabular-nums; }
    .stat span { font-size: 12px; color: var(--muted); }
    .links { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; }
    a.card {
      display: block;
      text-decoration: none;
      color: inherit;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
    }
    a.card:hover { background: var(--subtle); }
    a.card strong { display: block; font-size: 14px; margin-bottom: 3px; }
    a.card span { font-size: 12px; color: var(--muted); word-break: break-all; }
    .drafts { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
    .draft { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; }
    .draft-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
    .draft h3 { margin: 0 0 6px; font-size: 15px; }
    .draft p { font-size: 13px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .tag { font-size: 11px; color: var(--muted); text-transform: uppercase; }
    .status { font-size: 11px; background: var(--subtle); padding: 2px 8px; border-radius: 999px; text-transform: capitalize; }
    footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid var(--border); font-size: 12px; color: var(--muted); }
    footer a { color: inherit; }
  </style>
</head>
<body>
  <main>
    <header>
      <span class="eyebrow">MCP 2026-07-28 &middot; Live on Convex</span>
      <h1>Cutroom</h1>
      <p>${tagline} Target brand: <strong>${domain}</strong> &mdash; &ldquo;${thesis}&rdquo;</p>
    </header>

    <section class="stats" aria-label="Live production counts">
      <div class="stat"><strong>${drafts.length}</strong><span>Seeded drafts (${readyCount} ready, ${reviewCount} review)</span></div>
      <div class="stat"><strong>${skills.length}</strong><span>Active playbooks</span></div>
      <div class="stat"><strong>3</strong><span>Manual channels (LinkedIn, X, Contra)</span></div>
      <div class="stat"><strong>0</strong><span>External LLM APIs</span></div>
    </section>

    <h2>Live Endpoints</h2>
    <section class="links">
      <a class="card" href="/mcp"><strong>MCP Server</strong><span>/mcp (@convex-dev/mcp + OAuth 2.1)</span></a>
      <a class="card" href="/api/voice"><strong>Brand Voice JSON</strong><span>/api/voice (commercial.a11studio.pro)</span></a>
      <a class="card" href="/llms.txt"><strong>llms.txt</strong><span>/llms.txt</span></a>
      <a class="card" href="/health"><strong>Health Check</strong><span>/health</span></a>
      <a class="card" href="https://github.com/han669669/cutroom-content-engine" target="_blank" rel="noreferrer"><strong>Source Repository</strong><span>github.com/han669669/cutroom-content-engine</span></a>
      <a class="card" href="https://commercial.a11studio.pro" target="_blank" rel="noreferrer"><strong>Target Brand</strong><span>commercial.a11studio.pro</span></a>
    </section>

    <h2>Current Draft Queue (Live from Convex)</h2>
    <section class="drafts">
      ${draftRows || '<div class="draft"><h3>No drafts yet</h3><p>Run seed:seedCommercialA11 to populate starter drafts.</p></div>'}
    </section>

    <footer>
      Built for Build Break with Convex, <code>@convex-dev/mcp</code>, and Anchor Browser. Publishing is manual-only in MVP.
    </footer>
  </main>
</body>
</html>`;

    return new Response(html, {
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
- Convex (cutroom-content-engine) + @convex-dev/mcp (built-in OAuth 2.1 + Streamable HTTP MCP 2026-07-28)
- Anchor Browser (Free plan empty session body default; page extraction & Contra previews)

## Manual Publishing Channels (MVP)
- LinkedIn Company Page (manual copy-ready kit)
- X Company Account (manual copy-ready kit)
- Contra Community Feed (manual copy-ready kit + optional Anchor Browser preview)

## Endpoints
- Landing / live status: https://colorless-dodo-671.convex.site/
- MCP (Convex native tools): https://colorless-dodo-671.convex.site/mcp
- Health: https://colorless-dodo-671.convex.site/health
- Brand voice: https://colorless-dodo-671.convex.site/api/voice
- This index: https://colorless-dodo-671.convex.site/llms.txt

## Backlog
Box.com watch folder, live LinkedIn/X API publishing, post analytics, Sunday winner ranking, 5-10 voice samples, and extra partners are deferred until after MVP.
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
