# Cutroom (Working Title) — Requirements Extraction

> **Historical (25 December 2026).** Much of this changed later. For the current product, read `README.md` and `AGENTS.md`.

- **Date:** 2026-12-25
- **Source:** User prompt specifying a 1-person content engine MCP server for `commercial.a11studio.pro`, Build Break hackathon compliance, Claude Web/Desktop MCP Apps + Artifacts integration, zero external LLM APIs, and Emil Kowalski UI craft.
- **Working Name:** `Cutroom` (placeholder — renameable; Han noted the tool has no name yet).

## Problem Frame

Most business owners assume daily posting requires extra time to write, script, and film. Han already records and creates work for his businesses—starting with `commercial.a11studio.pro` (a11 Studio, Singapore)—and wants a reliable, voice-accurate content engine that turns existing media (video, images, text, links) into ready-to-review posts for his exact channels without paying for external LLM APIs. The tool must behave like a Hunter.io-style MCP connector for Claude Web and Claude Desktop: seamless to connect, native to Claude Artifacts/MCP Apps, strictly grounded in Han's writing voice, and safe with human-in-the-loop review before anything goes live.

## Actors

- A1. **Han (Primary Owner & Reviewer):** Connects Cutroom in Claude Web or Claude Desktop, ingests media/text/links, reviews generated copy and clip QA inside the interactive Artifact UI, approves/edits/rejects drafts, triggers routines, and owns publishing approvals and partner credentials.
- A2. **Claude Web / Claude Desktop Host:** Supplies the LLM reasoning using the user's own Claude subscription (zero external LLM APIs on our server), invokes MCP tools/resources/prompts, and renders the `ui://` MCP App Artifact inline, in the side panel, or full screen.
- A3. **External Media & Publishing Partners (optional / env-gated):** Convex (data, files, crons, HTTP), AssemblyAI (transcription, word timing, fillers, pauses), Firecrawl (web/link scraping), Photon 2.0 (daily/weekly reports and approval pings), Anchor Browser (human-approved browser helper for Contra community feed prep/screenshots), WorkOS AuthKit (OAuth 2.1 / CIMD auth), Supermemory (semantic memory for voice and winning hooks), Sentry (error/latency telemetry).

## Requirements

### Core Brand & Business Scope
- R1. Target `commercial.a11studio.pro` as the first pre-seeded business workspace with real extracted positioning, pricing (`$490` founding / `$990` standard / `$1,800` monthly / `$2,800` with static ads), sample films (`Just a Photo`, `This Just In`, `Portrait Day`, `Make That Two` for `heypapa.pro`), short-sentence customer-first storytelling voice, and rejected-work rules (scams, vapes, gambling, prediction markets, harmful products).
- R2. Support multi-business/multi-user extensibility in the schema so the tool can evolve into a reusable Hunter.io-style MCP product beyond Han's first business.

### Four Content Engine Skills (from YouTube `N66luPetsOA` Prompts)
- R3. **Taste / Clipping Skill (`taste_clipping`):** Encode the Taste Prompt workflow (analyse up to 10 reference videos: first 3 seconds commonality, standalone clarity, retention drivers, editing principles adapted to Han's style/voice, converted into a clip-finding checklist) and store it as a versioned, editable MCP resource + tool-accessible playbook.
- R4. **Edit Skill (`edit`):** Encode the Edit Prompt checklist and deterministic QA validator: vertical 9:16 crop-to-centre framing spec, strong verbal hook in the first 3 seconds (contrarian take or question) trimming anything before it, remove every `um`/filler word while keeping intentional landing pauses (e.g., ~1s after a reframe), simple captions, top text hook of 5 words or fewer that explains the clip to a stranger, and self-check pass that auto-fixes mechanical issues (whitespace, caption timing drift, simple filler markers, hook trimming) and flags only unfixable issues with clear reasons.
- R5. **Morning Routine Skill (`morning_routine` / Content Engine):** Check configured inbox/watch source (Dropbox Camera Uploads path or Convex/local ingest queue) for new recordings, run Clipping and Edit QA workflows on each, schedule approved posts spaced across the day, and emit a daily learning report of what went live and what was learned (dispatched via Photon 2.0 when configured or persisted in the notification outbox).
- R6. **Sunday Routine Skill (`sunday_publish` / Publish):** Pull the prior week's published posts and metrics, rank them by watch time and shares, select the top 10% (minimum 1 when posts exist) as cross-posting candidates for YouTube Shorts, Facebook, and main Instagram feed (advisory/queue metadata only—not auto-publishing to those channels in v1), analyse shared traits of winners, and propose/write learnings back into the `taste_clipping` skill.

### Media Ingestion & Understanding
- R7. Ingest video URLs, audio URLs, image references, raw text chunks, and optional external links (with or without URLs), extracting grounded source dossiers (no hallucinated facts).
- R8. When `ASSEMBLYAI_API_KEY` is configured, transcribe video/audio via AssemblyAI with word-level timestamps, speaker utterances, and `disfluencies: true` to identify filler words (`um`, `uh`, etc.) and landing pauses. When unconfigured, run a deterministic local transcript/cue parser fallback so workflows remain testable offline.
- R9. When `FIRECRAWL_API_KEY` is configured, scrape external URLs (including `commercial.a11studio.pro` and reference links attached to content) via Firecrawl v4 into clean markdown dossiers. When unconfigured, fall back gracefully to direct safe HTML text extraction (with SSRF guardrails blocking private/loopback IPs) or user-supplied excerpt mode.

### Zero External LLM APIs (User's Own Claude Subscription)
- R10. Never integrate an external LLM completion API key (no OpenAI/Anthropic/Gemini API calls on the server). Power all copywriting, hook generation, clip selection, taste synthesis, and retrospective analysis through the user's own Claude subscription via MCP Prompts, structured tool briefs, Brand Voice resources, and optional MRTR/sampling compatibility.

### Brand Voice & Target Channels (Strictly Scoped)
- R11. Generate copywriting strictly tailored to Han's `commercial.a11studio.pro` writing voice: plain, sharp, short sentences, concrete customer moment first, product last, zero hype/corporate clichés, zero prohibited verticals. Include a deterministic brand-voice lint check (banned cliché words, sentence length cadence, prohibited verticals, channel limits).
- R12. Restrict active v1 publishing targets **only** to these three channels:
  1. **LinkedIn Company Brand Page** (`linkedin_company`) — Community Management API (`w_organization_social`, Development -> Standard tier notice).
  2. **X.com Professional Business Account Company Brand Page** (`x_company`) — X API v2 pay-per-use cost awareness (`$0.015` per post vs `$0.200` per post with URL — flag URL cost!).
  3. **Contra.com Personal Profile Community Feed** (`contra_community`) — tags, "Add work to profile" flag, and honest integration boundary noting Contra's public API is read-only and official Contra MCP feed-write needs live verification, with Anchor Browser prepare/screenshot helper behind human approval.

### MCP Specification & Claude Web/Desktop Integration
- R13. Build against the current **MCP `2026-07-28` specification** using `@modelcontextprotocol/server` v2.6.0, `@modelcontextprotocol/node` v2.1.3, `@modelcontextprotocol/express` v2.0.3, and `@modelcontextprotocol/ext-apps` v2.2.0 (`createMcpHandler` serving both `2026-07-28` stateless core and 2025-era stateless compatibility over Streamable HTTP).
- R14. Expose **both** Streamable HTTP (`/mcp` for Claude Web and Claude Desktop custom remote connectors) and `stdio` (`StdioServerTransport` for local desktop testing and MCP Inspector CLI). Ignore Claude Code CLI specifics.
- R15. Enforce **strict stdio cleanliness**: all logs go to `stderr`; `stdout` is strictly reserved for JSON-RPC messages.
- R16. Expose **MCP Apps (`ui://cutroom/studio.html`)** bundled as a single-file interactive React HTML app with:
  - `_meta.ui.resourceUri` and `_meta["openai/ui"].entrypoints: [{ type: "global" }]` so Claude Web/Desktop lists the studio on the **Artifacts** page.
  - All input arguments optional on `open_content_studio` so opening from Artifacts with `{}` shows a useful starting state.
  - Tool `title` <= 60 chars, no `"Claude"`/`"Anthropic"` in titles or connector names, clean tool `name` (no `__`, `..`, `._`).
  - Inline base64 PNG server icon (64–128px, <10 KB, no SVG in `serverInfo.icons`).
  - Computed `_meta.ui.domain` when `CUTROOM_PUBLIC_URL` is configured.
  - In-view App tools (`app.registerTool`) so Claude can filter/select drafts inside the live Artifact.
  - Safe display modes (`inline` and `fullscreen`) and host CSS variables for light/dark native Claude theming.
- R17. Support seamless MCP authentication modes: `none` (local/dev demo), `static_token` (bearer header), and `workos_oauth` (OAuth 2.1 / WorkOS AuthKit JWKS verification via `jose`, RFC 9728 `/.well-known/oauth-protected-resource` + `/mcp` suffix, and **Lazy Authentication** returning HTTP `401` with `WWW-Authenticate` before the MCP SDK runs on protected tools).
- R18. Validate inputs with Zod v4, emit `outputSchema` + `structuredContent`, return graceful `isError: true` MCP errors on bad input or unconfigured external writes (never crash or hang), and require **two-step `prepare_publish` -> `confirm_publish`** safety before any external write.

### Human Review UI & Emil Kowalski Design Standards
- R19. Design the human review studio (both inside Claude Artifacts MCP App and standalone browser dashboard) following `aiforui.dev/skills/ask-emil` routing (`emil-design-eng`, `choreograph`, `break-ui`, `review-animations`, `mobile-native`):
  - Custom easing (`cubic-bezier(0.23, 1, 0.32, 1)`), no `transition: all`, no `ease-in`, no `scale(0)`.
  - Tactile button press (`scale(0.97)` on `:active`, `160ms`).
  - GPU-only properties (`transform`, `opacity`, `clip-path`).
  - Hover effects gated behind `@media (hover: hover) and (pointer: fine)`.
  - `prefers-reduced-motion: reduce` support and zero animation on keyboard actions.
  - Skeleton loading states, `44px` minimum mobile touch targets, 320px+ responsive layout, no nested scrolling inline, visible segmented controls instead of clipped popovers.
  - Worst-case resilience (`break-ui`): long URLs/titles, empty queues, huge metric counts with `tabular-nums`, explicit error/retry states.

### Build Break Competition & OpSec Rules
- R20. Install Build Break skill (`SKILL.md`, `references/log-format.md`, `references/partners.md`) in `.agents/skills/buildbreak/` only after verifying contents are safe.
- R21. Build on **Convex** as primary backend architecture (`convex/schema.ts`, queries, mutations, actions, crons, HTTP actions, search indexes, file storage, `auth.config.ts`) plus genuinely integrated Build Break partners (WorkOS, Firecrawl, Photon 2.0, AssemblyAI, Supermemory, Sentry, Anchor Browser) with clean env-gated local fallbacks so everything runs locally before credentials arrive.
- R22. Create/update `hackathon.md` strictly from repository evidence with zero secrets, zero email addresses (`[redacted inbox]`), zero fabricated deployments, and honest labeling of optional/env-gated integrations.
- R23. **Do not commit or push anything** until Han reviews `hackathon.md` and approves git/GitHub repo setup.
- R24. Strong OpSec: never commit secrets, never request secrets pasted in chat, block SSRF private hosts in URL fetchers, enforce CSRF protection (`Sec-Fetch-Site` check on state-changing HTTP requests), never compare `Origin` vs `Host` behind proxies, redact sensitive fields from Sentry/logs/hackathon.md.

### Verification & Testing Rules
- R25. Unit tests covering domain logic, voice linter, Edit Skill QA validator, Taste/Sunday top-10% ranking, two-step publish guardrails, SSRF guards, stdio cleanliness, and partner fallbacks.
- R26. End-to-end MCP verification against the **built real server entrypoint** (`dist/server/stdio.js` and `dist/server/http.js`) using `@modelcontextprotocol/inspector --cli` AND an `@modelcontextprotocol/client` v2 test script verifying `tools/list`, `tools/call` (happy + `isError: true` invalid input), `resources/list`/`read` (`ui://cutroom/studio.html`), `prompts/list`/`get`, stdio stdout cleanliness, and lazy-auth HTTP `401` behavior.

## Key Flows

- F1. **Ingest -> Brief -> Claude Draft -> Human Review -> Publish:**
  **Covers R7–R12, R16, R18.** User supplies media/text/link via Claude -> `ingest_media` builds source dossier (AssemblyAI/Firecrawl or fallback) -> `get_copywriting_brief` returns dossier + voice pack + channel playbooks -> Claude writes drafts using user's subscription -> `save_content_drafts` validates and opens `ui://cutroom/studio.html` Artifact -> Han edits/approves/rejects -> `prepare_publish` generates exact preview & cost/API warnings -> `confirm_publish` executes or records manual-assist package.
- F2. **Video Clip -> Edit QA -> Self-Check:**
  **Covers R3, R4, R8.** User pastes reference videos or ingests raw recording -> `analyse_taste_and_clips` saves clip candidates against checklist -> `prepare_edit_clip_qa` trims pre-hook lead-in, flags filler words vs kept landing pauses, validates <=5-word top hook and 9:16 centre-crop metadata, auto-fixes deterministic issues, and flags unfixable issues with reasons.
- F3. **Morning Routine:**
  **Covers R5, R21.** Cron (or manual `run_morning_routine`) checks configured watch source -> runs Clipping + Edit QA checklist -> queues approved posts spaced through the day -> writes daily report into `notificationOutbox` and dispatches via Photon 2.0 when `PHOTON_API_KEY` is configured.
- F4. **Sunday Retrospective:**
  **Covers R6, R10, R21.** Cron (or manual `run_sunday_retrospective`) ranks last 7 days by watch time and shares -> picks top 10% candidates -> surfaces shared winning traits -> writes learnings back into `taste_clipping` skill (requiring explicit confirmation or `applyUpdate: true`) and dispatches summary via Photon 2.0.

## Acceptance Examples

- AE1. **X URL Cost Warning (Covers R12):** When a draft for `x_company` contains an external URL, `save_content_drafts` succeeds and attaches a cost warning noting `$0.200` vs `$0.015` per post under X API v2 pay-per-usage pricing.
- AE2. **Prohibited Vertical Rejection (Covers R1, R11):** When a draft pitches vapes, scams, gambling, or prediction markets for `commercial.a11studio.pro`, the voice linter flags a hard violation and prevents approval unless overridden.
- AE3. **Edit QA <=5-Word Top Hook (Covers R4):** When a clip's top text hook has 7 words, `prepare_edit_clip_qa` flags it as exceeding the 5-word rule (never silently drops meaning) and explains why.
- AE4. **Filler Word Auto-Fix vs Unfixable Flag (Covers R4, R8):** When a transcript has `um`/`uh` markers, QA strips them from cleaned captions while keeping marked intentional pauses (`>=0.8s` after a reframe). When a clip has a cut-off opening word or audio sync drift >80ms, QA leaves the clip flagged with reason rather than faking a pass.
- AE5. **Two-Step Publish Gate (Covers R18):** Calling `confirm_publish` on a `draft` (not `approved` or missing `prepareId` token) returns `isError: true` with no external call.
- AE6. **Stdio Cleanliness (Covers R15, R26):** Launching `node dist/server/stdio.js` emits zero non-JSON-RPC bytes on `stdout`; all startup and error logs write to `stderr`.
- AE7. **Artifact Global Entry Point (Covers R16):** `tools/list` returns `open_content_studio` with `_meta.ui.resourceUri = "ui://cutroom/studio.html"`, `_meta["openai/ui"].entrypoints = [{ "type": "global" }]`, empty-object-compatible `inputSchema`, and `resources/read` returns valid single-file HTML (`text/html;profile=mcp-app`).
- AE8. **Sunday Top 10% Ranking (Covers R6):** Given 10 published posts with watch time and shares, `run_sunday_retrospective` returns the top 1 (10%) ranked deterministically by normalized watch time + shares score and produces an advisory cross-post list (YouTube Shorts, Facebook, IG Feed).
- AE9. **Lazy Auth 401 (Covers R17):** When `CUTROOM_AUTH_MODE=workos_oauth`, `tools/list` and public `list_businesses_and_voice` return HTTP `200`, while calling `confirm_publish` without a valid Bearer JWT returns HTTP `401` with `WWW-Authenticate: Bearer ... resource_metadata="..."` before reaching the MCP SDK.

## Scope Boundaries

### In Scope (v1)
- Complete Convex backend (`convex/`), dual-mode local persistent store for credential-free execution, Cutroom MCP server (stdio + Streamable HTTP `2026-07-28`), interactive MCP App + standalone web review studio, all 4 skills, 8 thin real-SDK Build Break partner adapters, unit + MCP Inspector E2E tests, `hackathon.md`, `README.md`.

### Deferred / Explicitly Out of Scope (v1)
- Automated video FFmpeg rendering/transcoding pipeline in-repo (v1 produces exact edit decision lists, framing specs, cleaned caption tracks, and QA audits; heavy video rendering can plug into Daytona/Instabox/Hedra in v2).
- Auto-publishing to YouTube Shorts, Facebook, and Instagram main feed (Sunday routine only **schedules/recommends** them as advisory candidates; active publishing targets are strictly LinkedIn Company, X Company, and Contra Community Feed).
- External LLM API keys inside the server (explicitly excluded by Han).
- Direct Claude Code CLI configuration features (explicitly ignored by Han).
- Creating a GitHub repository, committing, pushing, or deploying production (held until Han supplies Convex deploy key and approves).

## Dependencies / Assumptions

- **Assumption 1:** Working name `Cutroom` is temporary and easy to rename.
- **Assumption 2:** Pre-seeded voice profile for `commercial.a11studio.pro` is derived from the live site copy fetched on 2026-12-25 (`Story Commercials for Brands & Apps | a11 Studio`, `heypapa.pro` examples, `$490` founding price).
- **Assumption 3:** Contra's official API is read-only (`contra.com/public-api`), and its official MCP server (`contra.com/mcp`) community-feed-write support requires live authenticated inspection; Cutroom ships honest `prepare -> confirm` handoff + optional Anchor Browser helper rather than guessing undocumented Contra mutations.
- **Assumption 4:** All external partner integrations degrade gracefully to local/dry-run modes when API keys are absent, so Han can test immediately before adding keys.
- **Assumption 5:** X API v2 pay-per-usage pricing (`$0.015` post / `$0.200` post with URL) and LinkedIn Community Management API (`w_organization_social` vetted tiers) reflect live docs fetched on 2026-12-25.

## Outstanding Questions

### Resolve Before Live Launch (Owner-Provided)
- **OQ1 (Product Name):** Confirm final name (currently working title `Cutroom`).
- **OQ2 (Convex Prod Deploy Key & Public URL):** Supply new Convex project URL / deploy key so we deploy `convex/` live and compute the final `_meta.ui.domain` for Claude custom connector registration.
- **OQ3 (GitHub Repo & Commit Approval):** Decide when to create the public GitHub repo (required for Build Break submission by Sunday Dec 27, 2026, 11:59 PM PT for Week 2!) and approve committing/pushing.
- **OQ4 (Partner Credits & Channel OAuth):** Provide env secrets via Cursor Secrets / Convex env (never in chat!) for Photon 2.0, Anchor Browser, AssemblyAI, Firecrawl, WorkOS, Supermemory, Sentry, plus LinkedIn Company Page (`w_organization_social`) and X API v2 credentials.
- **OQ5 (Dropbox Watch Source):** Confirm how Dropbox Camera Uploads should trigger Morning Routine (Dropbox webhook/Composio/local synced path) in live deployment.
- **OQ6 (Brand Voice Samples):** Supply 5–10 real published posts/videos to sharpen the `commercial.a11studio.pro` voice profile and run the first live Taste Audit.

### Deferred to Future Iterations (v2)
- **OQ7:** FFmpeg/Daytona headless video cutting & burning captions onto 9:16 exports.
- **OQ8:** Direct OAuth multi-tenant onboarding & billing if Cutroom opens to external users like Hunter.io.
- **OQ9:** Automated Dropbox polling via Composio / Dropbox API.
