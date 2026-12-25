# Cutroom

> Cutroom, your written content that made the cut.

Cutroom is a lean 1-person content engine MCP server and human-review studio for **`commercial.a11studio.pro`** (a11 Studio, Singapore). It turns existing media, notes, and links into brand-voice drafts with **zero external LLM APIs**.

## Lean MVP Stack

- **Convex (`cutroom-content-engine`) + `@convex-dev/mcp`:** database schema, search indexes, crons, HTTP routes (`/mcp`, `/llms.txt`, `/health`), and built-in OAuth 2.1 MCP endpoint.
  - Cloud URL: `https://colorless-dodo-671.convex.cloud/`
  - Site / HTTP URL: `https://colorless-dodo-671.convex.site/`
- **Anchor Browser (`Free` plan):** external link/page extraction, Contra Community preview capture, and E2E verification script (`scripts/anchor-verify.mjs`). Empty session body `{}` is the default until upgrading to Starter/Growth. Every session deletes in `finally`, and `cdp_url` is never logged.
- **Manual posting only (MVP):** LinkedIn Company Page (`linkedin_company`), X Company Account (`x_company`), and Contra Community Feed (`contra_community`) use copy-ready manual posting kits, checklists, direct compose links, and "Mark posted manually". Box.com watch folder, live channel API publishing, analytics, Sunday winner ranking, and `5–10` voice samples live in `docs/backlog.md`.

## Run Locally

```bash
npm install
npm run build
npm test
npm run test:mcp-e2e
PORT=4317 HOST=127.0.0.1 npm start
```

- **Studio UI:** `http://127.0.0.1:4317/`
- **MCP Streamable HTTP (with `ui://cutroom/studio.html` Artifacts, resources, prompts):** `http://127.0.0.1:4317/mcp`
- **Machine-readable overview:** `http://127.0.0.1:4317/llms.txt`
- **Health check:** `http://127.0.0.1:4317/api/health`
- **Stdio entrypoint:** `node dist/server/stdio.js` (logs strictly to `stderr`)

## Deploy Convex Functions

```bash
# Run from a shell authenticated with Convex or with CONVEX_DEPLOY_KEY exported
npx convex deploy
```

## Anchor Browser Configuration Note (`commercial.a11studio.pro/waitlist`)

- Current plan: **Free** — keep `ANCHORBROWSER_PLAN=free` (empty session body `{}`).
- For `/waitlist` admin flows that need credentials, do **not** store passwords or cookies in code or env vars. Upgrade Anchor to **Starter** and use **Managed Authentication** (applications and identities). Proxy and captcha solving also require **Starter**; `extra_stealth` requires **Growth**.

## MCP Inspector Verification

```bash
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/list
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/call --tool-name build_manual_post_kit --tool-arg draftId=draft-seed-x-1
npx @modelcontextprotocol/inspector@2.20.0 --cli http://127.0.0.1:4317/mcp --transport http --method tools/list
```

## Grok Build Desktop App & `/connect` Consent Page

- Project-level `.cursor/mcp.json` connects Grok Build Desktop to `https://colorless-dodo-671.convex.site/mcp` (zero secrets in git).
- `/connect` renders the `@convex-dev/mcp` consent page wired to `mcp.api()` (`getAuthRequest`, `findAuthRequest`, `authorize`, `listConnections`, `revokeConnection`, `createApiKey`), with iframe clickjacking protection and device-code verification checkbox. It fails closed until a Convex auth provider is configured.
- To mint an owner API key from Convex deploy credentials:

```bash
npx convex run mcp:createApiKeyForUser '{"userId":"owner-han","name":"Grok Build Desktop"}'
```

## CI (Avrea Runners)

- `.github/workflows/ci.yml` runs on **`avrea-ubuntu-latest`**:
  - `verify`: `npm ci`, `npm run build`, `npm test`, `npm run test:mcp-e2e`, and `@modelcontextprotocol/inspector@2.20.0 --cli` `tools/list`.
  - `deploy-convex` (on `main` push / manual dispatch): deploys `convex/` via `npx convex deploy --yes` when GitHub Actions secret `CONVEX_DEPLOY_KEY` is configured, then smoke-checks `/health` and `/llms.txt` on `https://colorless-dodo-671.convex.site`.
- GitHub Actions secret name: `CONVEX_DEPLOY_KEY` (**Settings -> Secrets and variables -> Actions**). Skips deploy cleanly until set.

## Docs

- Backlog (deferred items): `docs/backlog.md`
- Requirements: `docs/brainstorms/2026-12-25-cutroom-content-engine-requirements.md`
- Plan: `docs/plans/2026-12-25-1635-feat-cutroom-content-engine-plan.md`
- Build Break log: `hackathon.md`
