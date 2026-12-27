---
title: Cutroom 1-Person Content Engine MCP - Plan
type: feat
date: 2026-12-25
topic: cutroom-content-engine
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# Cutroom 1-Person Content Engine MCP - Plan

> **Historical (25 December 2026).** Much of this changed later. For the current product, read `README.md` and `AGENTS.md`.

> **MVP Scope Update (2026-12-25):** Per owner direction, the active MVP was simplified to **Convex + `@convex-dev/mcp` + Anchor Browser + Box.com Developer API** with manual posting kits only and our own `/llms.txt`. Deferred items (LinkedIn/X API publishing, analytics, Sunday top-10% ranking, 5–10 voice samples, and extra partner SDKs) moved to `docs/backlog.md`. Tagline locked: **"Cutroom, your written content that made the cut."**

## Goal Capsule

- **Objective:** Deliver a working, locally verified 1-person content engine MCP server and interactive review studio (Claude MCP App Artifact + standalone web app) tailored to `commercial.a11studio.pro`, backed by Convex architecture and real-SDK Build Break partner adapters, with zero external LLM APIs and full MCP `2026-07-28` compliance.
- **Product Authority:** `docs/brainstorms/2026-12-25-cutroom-content-engine-requirements.md` (R1–R26, F1–F4, AE1–AE9).
- **Open Blockers (External / Owner-Only):** Final product name (OQ1), Convex production deploy key (OQ2), public GitHub repo + commit/push permission (OQ3), live partner/channel credentials (OQ4), Dropbox live connector choice (OQ5), additional voice samples (OQ6). None block local build and E2E verification.

## Architecture Overview

Single clean TypeScript repository (no monorepo sprawl):

```text
convex/                        Convex backend (schema, queries, mutations, actions, crons, HTTP, auth, seed)
server/src/
  domain/                      Pure types, voice linter, edit QA checker, channel rules, ranking, SSRF guard
  data/                        Storage interface + ConvexStore (live) + LocalFileStore (offline fallback)
  adapters/                    Thin real-SDK partner adapters (AssemblyAI, Firecrawl, Photon, Anchor Browser,
                               WorkOS/jose, Supermemory, Sentry)
  mcp/                         MCP 2026-07-28 server factory: tools, resources, prompts, UI app registrations, icon
  stdio.ts                     StdioServerTransport entrypoint (stderr-only logging)
  http.ts                      Express + NodeStreamableHTTP/createMcpHandler + RFC 9728 + lazy auth + web static host
web/                           React 19 + Vite + Tailwind v4 + @modelcontextprotocol/ext-apps/react
  src/                         Review Studio (Queue, Ingest & Clips, Voice & Skills, Routines & Winners, Connect)
  vite.config.ts               Builds both standalone web app (`dist/web/`) and single-file MCP App (`dist/mcp-app/studio.html`)
tests/                         Vitest unit/integration tests + MCP Inspector / SDK Client v2 E2E test scripts
docs/brainstorms/              Requirements extraction
docs/plans/                    This unified plan
.agents/skills/buildbreak/     Verified Build Break hackathon skill + references
hackathon.md                   Evidence-based Build Break build log (no secrets, no PII)
AGENTS.md                      Repo workflow, MCP, and testing guardrails
```

## Build Break Partner Stack Selection (Evaluated All 17 Partners)

| Partner | Decision | Why (First-Principles Fit) |
|---|---|---|
| **Convex** | **Integrated (Core)** | Required infra: reactive DB, file storage, search indexes, crons, scheduled functions, HTTP actions, `auth.config.ts`. |
| **WorkOS** | **Integrated (Auth)** | Native Convex AuthKit integration + OAuth 2.1 JWKS resource server for MCP `2026-07-28` Claude remote connectors. |
| **Firecrawl** | **Integrated (Ingest)** | Scrapes `commercial.a11studio.pro` and external reference links attached to media/text into clean markdown dossiers. |
| **AssemblyAI** | **Integrated (Media)** | Transcribes video/audio with word-level timestamps and `disfluencies: true` (`um`/`uh` + pause detection for Edit Skill!). |
| **Photon** | **Integrated (Credits: $100)** | Photon 2.0 (`@photon-ai/api`) sends Morning Routine daily reports, Sunday winner digests, and review alerts. |
| **Anchor Browser** | **Integrated (Credits: $100)** | Human-approved cloud browser helper for Contra Community Feed prep & verification screenshots (since public API is read-only). |
| **Supermemory** | **Integrated (Memory)** | Namespace-scoped v5 semantic memory storing brand voice rules, taste principles, and winning hooks alongside Convex. |
| **Sentry** | **Integrated (Ops)** | `@sentry/node` error and latency telemetry for reliable server operation (PII-scrubbed, activates only with `SENTRY_DSN`). |
| Daytona | Deferred (v2) | Heavy sandboxed FFmpeg video cutting/rendering belongs in v2 once real Dropbox clips flow. |
| Treg | Skipped (v1) | Tool marketplace not needed for a focused 3-channel MCP server. |
| Composio | Deferred (v2) | Useful later for Dropbox/OAuth connectors once live user accounts are connected; avoids extra key overhead in v1. |
| Mastra | Skipped (v1) | Explicitly excluded external LLM orchestration—Claude's own subscription powers reasoning. |
| Revyl | Skipped (v1) | Mobile/E2E SaaS not needed; we test locally with Vitest + MCP Inspector CLI + Playwright/browser checks. |
| Entire | Skipped (v1) | Developer workflow tool unrelated to runtime content engine. |
| Instabox | Deferred (v2) | Alternative to Daytona for future cloud FFmpeg workers. |
| Hedra | Skipped (v1) | Video *generation* tool; Han generates footage separately and ingests it here. |
| Git Cafe | Skipped (v1) | Git host alternative; Han explicitly targets GitHub. |

## Implementation Milestones (Verifiable Units)

### U1. Project Scaffold, OpSec Baseline & Domain Core
- **Covers:** R1–R6, R11, R12, R20, R24, R25.
- **Files:** `package.json`, `tsconfig.json`, `tsconfig.server.json`, `.gitignore`, `.env.example`, `AGENTS.md`, `server/src/domain/*`, `tests/domain.test.ts`.
- **Deliverables:**
  - Pre-seeded `commercial.a11studio.pro` brand profile (real positioning, offers, Papa. films, tone rules, prohibited verticals).
  - The 4 versioned skill definitions (`taste_clipping`, `edit`, `morning_routine`, `sunday_publish`).
  - Deterministic brand voice linter, Edit Skill QA validator (<=5-word top hook, filler strip, landing pause preservation, unfixable flag), channel constraint validator (including X `$0.200` URL cost warning!), Sunday top-10% ranker, SSRF-safe URL validator, and CSRF `Sec-Fetch-Site` check.
- **Verification:** `npm run test` (domain unit tests written and verified red->green) + `npm run typecheck`.

### U2. Convex Backend & Dual-Mode Storage Layer
- **Covers:** R1, R2, R21, R24.
- **Files:** `convex/schema.ts`, `convex/auth.config.ts`, `convex/businesses.ts`, `convex/media.ts`, `convex/clips.ts`, `convex/drafts.ts`, `convex/skills.ts`, `convex/analytics.ts`, `convex/notifications.ts`, `convex/crons.ts`, `convex/http.ts`, `convex/seed.ts`, `server/src/data/store.ts`, `server/src/data/local-store.ts`, `server/src/data/convex-store.ts`.
- **Deliverables:**
  - Full Convex schema with indexes & full-text search indexes (`businesses`, `voiceProfiles`, `tasteSkills`, `mediaItems`, `clips`, `drafts`, `publishLogs`, `performanceMetrics`, `weeklyRetrospectives`, `notificationOutbox`, `memoryEntries`, `agentRuns`).
  - Convex crons (`morning_routine` daily + `sunday_publish` weekly) calling internal mutations/actions.
  - Persistent `LocalFileStore` fallback so the full MCP server & Studio work offline immediately while awaiting Han's Convex deploy key, plus live `ConvexStore` (`ConvexHttpClient`) automatically active when `CONVEX_URL` is configured.
- **Verification:** Unit tests on `LocalFileStore` CRUD + idempotent seeding + state transitions + two-step publish guard; `tsc --noEmit` covering `convex/` cleanly (and `npx convex dev --once` check if local auth/backend allows).

### U3. Build Break Partner Adapters (Thin Real-SDK Modules)
- **Covers:** R7–R9, R12, R17, R21, R24.
- **Files:** `server/src/adapters/{assemblyai,firecrawl,photon,anchorbrowser,supermemory,workos,sentry}.ts`, `tests/adapters.test.ts`.
- **Deliverables:**
  - Each adapter uses its official npm SDK (`assemblyai`, `@mendable/firecrawl-js`, `@photon-ai/api`, `anchorbrowser`, `supermemory`, `jose`, `@sentry/node`) with strict timeouts, zero secret logging, and honest status reporting (`configured` vs `fallback`).
  - SSRF protection on direct HTML fallback in `firecrawl.ts`.
  - Honest LinkedIn (`w_organization_social` vetted tiers), X (`$0.015` / `$0.200` URL cost), and Contra (`prepare -> confirm` + Anchor Browser helper) publish adapters.
- **Verification:** Unit tests confirming fallback behavior when env vars absent, SSRF blocking of `127.0.0.1` / `169.254.169.254` / `10.x`, JWT verification rejection paths in `workos.ts`, and PII redaction.

### U4. Interactive MCP App & Standalone Review Studio (Emil + Claude Design System)
- **Covers:** R16, R19.
- **Files:** `web/index.html`, `web/mcp-app.html`, `web/vite.config.ts`, `web/vite.mcp.config.ts`, `web/src/styles.css`, `web/src/App.tsx`, `web/src/McpStudioApp.tsx`, `web/src/components/*`.
- **Deliverables:**
  - Single shared React component suite rendered in **two targets**:
    1. `dist/mcp-app/studio.html` — single-file bundle (`vite-plugin-singlefile`) wired to `@modelcontextprotocol/ext-apps/react` (`useApp`, `useViewState`, host CSS variables, `app.registerTool` for `select_draft` and `filter_queue`, `ui/request-display-mode` fullscreen toggle, `safeAreaInsets` padding).
    2. `dist/web/` — standalone browser review studio backed by REST `/api/*` endpoints with live polling/refresh, identical craft & responsiveness.
  - All 5 focused views: Review Queue (LinkedIn/X/Contra realistic previews, edit, approve/changes/reject, two-step prepare->confirm publish), Ingest & Clips (media dossier, transcript, fillers/pauses, Edit QA self-check), Brand Voice & Skills (4 live editable skills), Routines & Winners (Morning Routine report + Photon status + Sunday Top 10% ranking), Claude Connect (copyable remote URL, stdio Inspector snippet, Artifacts entry-point status, Partner Stack status).
  - Applies `emil-design-eng`, `choreograph`, `break-ui`, `review-animations`, `mobile-native`: custom `cubic-bezier(0.23, 1, 0.32, 1)`, `scale(0.97)` press, zero `transition: all`, zero `scale(0)`, reduced-motion handling, `hover: hover` gating, `tabular-nums`, skeleton loading, 44px touch targets, 320px responsive layout, zero clipped popovers.
- **Verification:** `npm run build:web && npm run build:mcp-app`, confirm `dist/mcp-app/studio.html` is self-contained single-file HTML and `dist/web/` builds cleanly with zero warnings/TS errors.

### U5. MCP `2026-07-28` Server (`stdio` + `Streamable HTTP` + `Artifacts` + `Lazy Auth`)
- **Covers:** R10, R13–R18, R24, R26.
- **Files:** `server/src/mcp/icon.ts` (valid 64x64 inline PNG base64 < 10KB, generated cleanly), `server/src/mcp/create-server.ts`, `server/src/stdio.ts`, `server/src/http.ts`, `server/src/logger.ts`.
- **Deliverables:**
  - All 15 tools (Zod v4 `inputSchema` + `outputSchema`, `structuredContent`, annotations, clear descriptions, graceful `isError: true` errors).
  - `open_content_studio` registered with `registerAppTool` + `_meta.ui.resourceUri: "ui://cutroom/studio.html"` + `_meta["openai/ui"].entrypoints: [{ type: "global" }]` + optional `{}` args + title `"Cutroom Content Studio"`.
  - All 7 MCP resources (`ui://cutroom/studio.html` with `_meta.ui.domain` when public URL set + CSP, brand voice pack, 4 skills, channel playbooks, system status).
  - All 6 MCP prompts (zero-LLM-API execution using user's Claude subscription).
  - `stdio.ts` using `StdioServerTransport` (`@modelcontextprotocol/server/stdio`) with strict `stderr`-only logging.
  - `http.ts` using `createMcpHandler` (`2026-07-28` stateless + `legacy: 'stateless'` 2025-era compatibility) + `toNodeHandler` / Express + `GET /.well-known/oauth-protected-resource` & `/mcp` + Lazy Auth `401` gate before SDK runs + `/api/*` REST API for standalone Studio + CSRF `Sec-Fetch-Site` check + static hosting of `dist/web/` on port `4317` (bound to `0.0.0.0:$PORT`).
- **Verification:** `npm run build` + `tests/mcp-e2e.test.ts` + real `@modelcontextprotocol/inspector --cli` commands against `dist/server/stdio.js` AND `http://127.0.0.1:4317/mcp` verifying `tools/list`, `tools/call` (happy + `isError: true`), `resources/list`, `resources/read`, `prompts/list`, `prompts/get`, stdout purity, and lazy-auth HTTP `401`.

### U6. Documentation, `hackathon.md` & Full Quality Verification
- **Covers:** R22, R23, R25, R26.
- **Files:** `hackathon.md`, `README.md`.
- **Deliverables:**
  - `hackathon.md` generated strictly from verified repo evidence following `.agents/skills/buildbreak/references/log-format.md` and `partners.md` (zero secrets, zero emails, honest `not deployed` and optional-adapter notes).
  - `README.md` with clear architecture summary, local start, Claude Web/Desktop custom connector setup, Artifacts entry-point checklist, Build Break partner credits env-var reference (names only!), and copy-paste MCP Inspector E2E verification commands.
  - Leave live dev server running on port `4317` for manual testing, inspect UI cleanly (Playwright screenshot / `computerUseV2` if available), and **do not commit or push anything**.

## Zero Silent Omissions Cross-Check Matrix

| User Prompt Section | Mapped Requirement(s) | Milestone(s) | Status |
|---|---|---|---|
| YouTube `N66luPetsOA` Taste prompt | R3 | U1, U2, U4, U5 | Covered |
| YouTube `N66luPetsOA` Edit prompt + self-check | R4 | U1, U2, U4, U5 | Covered |
| YouTube `N66luPetsOA` Morning routine + Dropbox + daily report | R5 | U1, U2, U3, U4, U5 | Covered |
| YouTube `N66luPetsOA` Sunday routine + top 10% + Shorts/FB/IG + Clipping update | R6 | U1, U2, U3, U4, U5 | Covered |
| Target business `commercial.a11studio.pro` | R1 | U1, U2, U4 | Covered |
| Build Break competition + 17 partner docs read | R21 | Partner Matrix | Covered |
| Photon `$100` credits | R5, R6, R21 | U3, U4, U5 | Covered |
| Anchor Browser `$100` credits | R12, R21 | U3, U4, U5 | Covered |
| Convex infra (hold deploy key & GitHub repo) | R21, OQ2, OQ3 | U2, U6 | Covered |
| Build Break skill saved + opsec reviewed + `hackathon.md` + no commit/push | R20, R22, R23, R24 | Done + U6 | Covered |
| Hunter.io-style Claude Web/Desktop MCP connector (ignore Claude Code CLI) | R2, R13, R14 | U5, U6 | Covered |
| Heavy Claude native Artifacts / MCP Apps integration | R16 | U4, U5 | Covered |
| Latest production MCP spec (`2026-07-28`) | R13, R17, R18 | U5 | Covered |
| Zero external LLM APIs (user's own Claude subscription) | R10 | U5 | Covered |
| Brand voice copywriting + media/image/text/link ingest | R7–R11 | U1, U3, U5 | Covered |
| Strictly 3 channels (LinkedIn company, X company, Contra community) | R12 | U1, U3, U4, U5 | Covered |
| Seamless MCP connection + AuthKit / lazy auth / static token / none | R17 | U3, U5, U6 | Covered |
| Human review UI designed via `aiforui.dev/skills/ask-emil` | R19 | U4 | Covered |
| Parallel MCP used for all research | Research Phase | Done | Covered |
| MCP E2E rules + Inspector CLI + stdio cleanliness | R15, R25, R26 | U5, U6 | Covered |
| `AGENTS.md` workflow/guardrails | All | All | Covered |
