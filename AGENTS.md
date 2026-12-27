# Project Instructions: Cutroom

Tagline: **Cutroom, your written content that made the cut.**

## Architecture Split (Do Not Confuse)
- **Production (live):** `convex/` deployed to `cutroom-content-engine` (`https://colorless-dodo-671.convex.site`).
  - `convex/mcp.ts`: zero-BYOK MCP server with one private workspace for each person (OAuth 2.1, a write rate limit for each workspace, payload caps, `get_video_analysis_prompt` free-tier Gemini web handoff).
  - `convex/pages.ts` + `convex/http.ts`: public `/` landing page (photo hero + autoplaying `Make That Two` spot) human-facing `/connect` setup page (steps for each app; facts and sources for each app are in `docs/assistants.md`) and `/pricing` (free, no account; its limits come from the code that applies them). `convex/site.ts` holds the public facts and questions once; the pages, structured data, `/llms.txt`, `/robots.txt` and `/sitemap.xml` read it. Consent and settings pages send `noindex`. `/subprocessors` lists the services that handle user data: update it when `convex/` calls a new one. App logos and the Cutroom logo (`BRAND_MARK`, "the cut C", which Han chose on 27 December 2026) are in `convex/logos.ts`. Keep its green: `#3c9a22` on light and `#7fd64a` on dark. Page copy is very short: Han asked for text for a low attention span. Photos are in `convex/imageData.ts` and served from `/images/`: do not link to a photo site. Every public page shares one link preview, `/images/share-cut.jpg`. Han chose its gradient for the preview only: the pages use photos. Give a changed picture a new file name, because browsers and social sites keep the old one.
  - `convex/consent.ts` + `convex/workspace.ts`: sign-in consent and workspace keys. `convex/mcpHttp.ts` + `convex/draftsApp.ts`: the live drafts page for apps that support MCP Apps. `/demo` was intentionally deleted (`404`).
  - `convex/anchor.ts`: Anchor Browser REST calls only (no `playwright-core` SDK import): Web Unlocker page reads, research tasks, screenshots and billing. `convex/research.ts` holds research runs and guest page limits.
- **Local-only (not deployed):** `server/` (`server/src/mcp/create-server.ts`, `ui://cutroom/studio.html`) and `web/` (React Studio + `StudioSkeleton`). Keep documented; do not claim these run in production.

## Non-Negotiable Product Rules
- **No AWS, no Render, no BYOK, no third-party sign-in service, no external LLM APIs:** keep Cutroom 100% Convex + Anchor Browser Free plan. Users run heavy video watching in their own signed-in free-tier Gemini browser tab using `get_video_analysis_prompt`, then paste the structured output back. Use this path in every assistant, on free and paid plans.
- **Private workspaces:** every hosted tool must get its records from `workspaceFor(user.userId)` or call `requireOwner`. Never take a workspace from a tool argument. Guests can use `read_web_pages` and `check_published_post` within one shared limit of 50 pages a day and 300 a month (10 a day for each workspace), which Han approved on 27 December 2026. All other tools that spend Han's Anchor credits are for the owner only.
- **Manual posting only:** LinkedIn Company, X Company, and Contra Community use copy-ready manual kits. Deferred items live in `docs/backlog.md`.
- **Copy and voice rules:** use `video` (not `film`), zero em dashes (`—`), zero hashtags on LinkedIn or X, never commit raw private notes or tax IDs verbatim. Draft around the single strongest idea/tension from the video and transcript; do not dump timestamps (`00:07`), shot lists, frame rates, or export specs (`1920x1080`, `24fps`) into social posts.
- **Copy craft:** `server/src/domain/copy-craft.ts` holds the one guide for openings and posts, and the checks. The hosted and local servers both use it. Do not copy its rules elsewhere. Sources are in `docs/copywriting.md`. The person's brand voice leads, and a draft never states a fact that the video, the person or the brand voice does not support.
- **UI rules:** Fluid Functionalism + Mobbin monochrome surface ladder (`#fafafa`/`#f4f4f4`/`#ffffff` light; `#141414`/`#1b1b1b`/`#1f1f1f` dark), WCAG AA contrast (`#595959`+ muted light / `#a3a3a3`+ dark), click-only tab pill (never follows mouse hover), system geometric sans stack (avoid remote font-swap CLS), reserved `aspect-ratio` dimensions for media, and `tabular-nums`.

## Workflow, Security, and Verification Guardrails
- **Keep the documents true:** a pull request that changes behaviour, setup steps, pages, limits or a decision updates the matching documents in that same pull request. A reviewer treats an out-of-date document as a finding.
  - Pages, tools, limits, setup and access: `README.md`. Rules and decisions for agents: this file. Open checks and caveats: `docs/handover.md`. Assistants: `docs/assistants.md`. Draft rules: `docs/copywriting.md`. Deferred work: `docs/backlog.md`. Public log: `hackathon.md`.
  - The live `/llms.txt`, `/robots.txt` and `/sitemap.xml` come from `convex/site.ts`. Edit that file. `web/public/llms.txt` describes only the local Studio.
  - `tests/docs.test.ts` and `tests/mcp-e2e.ts` compare the documents with the code. They cannot check meaning, so read the text too. Do not add a second copy of a number unless a test checks both copies.
  - `docs/brainstorms/` and `docs/plans/` are historical. Do not update them.
- Stdio cleanliness (`server/`): all logs write to `stderr`; `stdout` is strictly reserved for JSON-RPC.
- Anchor Browser safety: never hardcode or print `ANCHORBROWSER_API_KEY`, never log `cdp_url`, always check task `status`, always delete sessions in `finally`, and use no proxy, captcha or stealth option until Starter/Growth is confirmed. Set a credit limit and a maximum duration on each research session. Never store raw passwords or cookies in code or env; use Anchor Managed Auth after upgrading to Starter.
- GitHub CI uses pinned checkout v7 on this SHA-256 repository. Only verified main builds deploy via the production environment. Never seed production from CI.
- Before pushing: run `npm run check:public && npm run build && npm test && npm run test:mcp-e2e`.
- Do not rewrite git history or force-push without Han's explicit approval.
- Maintain the root `hackathon.md` from public repository evidence after material changes. Keep partner evidence accurate. Do not download remote skills, publish private data or submit entries automatically.
