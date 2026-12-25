# Hackathon log

- **Project:** Cutroom
- **Event:** Build Break
- **What it does:** Cutroom, your written content that made the cut — a lean 1-person content engine MCP server (Convex + `@convex-dev/mcp` + Anchor Browser + MCP Apps Artifacts studio) for `commercial.a11studio.pro` with manual copy-ready posting kits and zero external LLM APIs.
- **Live app:** https://colorless-dodo-671.convex.site
- **Repo:** https://github.com/han669669/cutroom-content-engine
- **Frontend:** Other
- **Convex deployment:** https://colorless-dodo-671.convex.cloud
- **Components:** @convex-dev/mcp
- **Partner stack:** convex, anchorbrowser
- **Convex features:** schema, tables, indexes, full-text search, queries, mutations, internal mutations, actions, HTTP actions, crons, file storage, registered component
- **Auth:** none
- **AI models:** none
- **Started:** 2026-12-25T08:24:18Z
- **Last updated:** 2026-12-25T11:35:26Z

## Partner evidence

- **Convex:** schema, queries, mutations, Node actions, crons, HTTP actions, file storage, and `@convex-dev/mcp` component (`convex/convex.config.ts`, `convex/schema.ts`, `convex/mcp.ts`, `convex/http.ts`, `convex/businesses.ts`, `convex/media.ts`, `convex/clips.ts`, `convex/drafts.ts`, `convex/skills.ts`, `convex/notifications.ts`, `convex/crons.ts`, `convex/seed.ts`, `server/src/data/convex-store.ts`). Deployed to production (`https://colorless-dodo-671.convex.cloud` / `https://colorless-dodo-671.convex.site`) via Avrea CI.
- **Anchor Browser:** Node Convex actions (REST API to avoid bundling `playwright-core`), server adapter, Contra preview helper, and E2E verification script (`convex/anchor.ts`, `server/src/adapters/anchorbrowser.ts`, `scripts/anchor-verify.mjs`). Reads `ANCHORBROWSER_API_KEY` from env, deletes every session in `finally`, never logs `cdp_url`, checks task `status`, and defaults to Free-plan empty session body `{}`. Live Anchor task run is deferred to backlog.

## Log

### 2026-12-25 - 84304a7
Deployed Cutroom lean MVP to Convex production (`https://colorless-dodo-671.convex.cloud`) via Avrea GitHub Actions runners (`avrea-ubuntu-latest`, Run #51778552617 passed in 46s). Fixed SHA-256 checkout (`actions/checkout@v7`) and switched `convex/anchor.ts` to Anchor Browser's documented REST API so Convex bundles cleanly without `playwright-core`. Verified live HTTP endpoints: `GET /health` (`200`), `GET /llms.txt` (`200`), and `GET /mcp` (`200`, `@convex-dev/mcp` 2026-07-28 + OAuth device-flow instructions). `GET /api/voice` returns `404` (`null`) until `seed:seedCommercialA11` is run on production.
