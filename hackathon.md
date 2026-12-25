# Hackathon log

- **Project:** Cutroom
- **Event:** Build Break
- **What it does:** Cutroom, your written content that made the cut — a lean 1-person content engine MCP server (Convex + `@convex-dev/mcp` + Anchor Browser + MCP Apps Artifacts studio) for `commercial.a11studio.pro` with manual copy-ready posting kits and zero external LLM APIs.
- **Live app:** not deployed
- **Repo:** https://github.com/han669669/cutroom-content-engine
- **Frontend:** Other
- **Convex deployment:** https://colorless-dodo-671.convex.cloud
- **Components:** @convex-dev/mcp
- **Partner stack:** convex, anchorbrowser
- **Convex features:** schema, tables, indexes, full-text search, queries, mutations, internal mutations, actions, HTTP actions, crons, file storage, registered component
- **Auth:** none
- **AI models:** none
- **Started:** 2026-12-25T08:24:18Z
- **Last updated:** 2026-12-25T11:20:00Z

## Partner evidence

- **Convex:** schema, queries, mutations, Node actions, crons, HTTP actions, file storage, and `@convex-dev/mcp` component (`convex/convex.config.ts`, `convex/schema.ts`, `convex/mcp.ts`, `convex/http.ts`, `convex/businesses.ts`, `convex/media.ts`, `convex/clips.ts`, `convex/drafts.ts`, `convex/skills.ts`, `convex/notifications.ts`, `convex/crons.ts`, `convex/seed.ts`, `server/src/data/convex-store.ts`). Project `cutroom-content-engine` exists at `https://colorless-dodo-671.convex.cloud` (site URL `https://colorless-dodo-671.convex.site`); HTTP actions are not pushed to that deployment yet.
- **Anchor Browser:** Node Convex actions, server adapter, Contra preview helper, and E2E verification script using `anchorbrowser` (`convex/anchor.ts`, `server/src/adapters/anchorbrowser.ts`, `scripts/anchor-verify.mjs`). Reads `ANCHORBROWSER_API_KEY` from env (stored in Convex production env), deletes every session in `finally`, never logs `cdp_url`, checks task `status`, and defaults to Free-plan empty session body `{}`. Live Anchor task run is deferred to backlog.

## Log

### 2026-12-25 - working tree
Initial Cutroom implementation refocused to the minimal MVP. Deferred Box.com watch folder, live LinkedIn/X API publishing, analytics/Sunday winner ranking, 5-10 voice samples, live Anchor task run, and extra partner SDKs into `docs/backlog.md`. Kept active stack to Convex + `@convex-dev/mcp` (`convex/convex.config.ts`, `convex/mcp.ts`) and Anchor Browser (`convex/anchor.ts`, `server/src/adapters/anchorbrowser.ts`, `scripts/anchor-verify.mjs`, Free-plan empty session body). Added `/llms.txt` (`web/public/llms.txt`, `convex/http.ts`), manual copy-ready posting kits for LinkedIn Company, X Company, and Contra Community, Avrea GitHub Actions workflow (`.github/workflows/ci.yml` on `avrea-ubuntu-latest` with optional `CONVEX_DEPLOY_KEY` deploy job), and recorded Convex project `cutroom-content-engine` deployment URL (`https://colorless-dodo-671.convex.cloud`). Verified locally with `npm run build`, `npm test`, `npm run test:mcp-e2e` (16 tools, 8 resources, 5 prompts, `/llms.txt`, CSRF), and `@modelcontextprotocol/inspector@2.20.0 --cli`. HTTP actions are not deployed to `colorless-dodo-671` yet.
