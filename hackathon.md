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
- **Last updated:** 2026-12-26T10:55:00Z

## Partner evidence

- **Convex:** schema, queries, mutations, Node actions, crons, HTTP actions (including live `/` landing status page, `/mcp`, `/api/voice`, `/llms.txt`, `/health`), file storage, and `@convex-dev/mcp` component with `mcp.api()` consent functions (`convex/convex.config.ts`, `convex/schema.ts`, `convex/mcp.ts`, `convex/http.ts`, `convex/businesses.ts`, `convex/media.ts`, `convex/clips.ts`, `convex/drafts.ts`, `convex/skills.ts`, `convex/notifications.ts`, `convex/crons.ts`, `convex/seed.ts`, `server/src/data/convex-store.ts`). Deployed to production (`https://colorless-dodo-671.convex.cloud` / `https://colorless-dodo-671.convex.site`) via Avrea CI.
- **Anchor Browser:** Node Convex actions using Anchor Browser REST API (`convex/anchor.ts`), SDK server adapter (`server/src/adapters/anchorbrowser.ts`), and E2E script (`scripts/anchor-verify.mjs`). Reads `ANCHORBROWSER_API_KEY` from env, deletes every session in `finally`, never logs `cdp_url`, checks task `status`, and defaults to Free-plan empty session body `{}`. Verified live in Convex production against `commercial.a11studio.pro` via Avrea CI (~3.4s).

## Log

### 2026-12-25 - 84304a7
Deployed Cutroom lean MVP to Convex production (`https://colorless-dodo-671.convex.cloud`) via Avrea GitHub Actions runners (`avrea-ubuntu-latest`, Run #51778552617 passed in 46s). Fixed SHA-256 checkout (`actions/checkout@v7`) and switched `convex/anchor.ts` to Anchor Browser's documented REST API so Convex bundles cleanly without `playwright-core`. Verified live HTTP endpoints: `GET /health` (`200`), `GET /llms.txt` (`200`), and `GET /mcp` (`200`, `@convex-dev/mcp` 2026-07-28 + OAuth device-flow instructions).

### 2026-12-25 - 2429661
Added `/connect` OAuth consent page wired to `mcp.api()` (`web/src/ConnectConsentPage.tsx`, `convex/mcp.ts`), Grok Build Desktop MCP config (`.cursor/mcp.json`), and idempotent production seeding (`convex/seed.ts`) running in Avrea CI. Run #51780668684 passed both `verify` and `deploy-convex`: seeded `commercial-a11studio-pro` voice profile, 3 skills, and 3 starter drafts (`GET /api/voice` returned `200 OK`), and verified live Anchor Browser `anchor:fetchWebpageHtml` against `commercial.a11studio.pro` on the Free plan (~3.4s).

### 2026-12-26 - working tree
Rebuilt `/` and `/demo` (`convex/pages.ts`) and aligned `web/src/styles.css` with **Fluid Functionalism** and Mobbin monochrome restraint, then stripped `/` down to a minimalist hero (`One film in. Three drafts you'd actually post.`), interactive `Make That Two` artifact, and 1-line footer. Ingested Han's real voice samples (omitting UEN and private identifiers) into `convex/seed.ts`, `server/src/domain/seed-data.ts`, `convex/pages.ts`, and `server/src/mcp/create-server.ts`, guided by Ogilvy, Schwartz, Hopkins, Halbert, Sugarman, Harry Dry, and Paul Graham copywriting rules. Extended `seed:refreshSeedDrafts` to sync the updated voice profile and drafts in Convex on deploy. Zero em dashes.
