# Cutroom

> Cutroom, your written content that made the cut.

Cutroom turns one video into LinkedIn, X, and Contra drafts in your own voice, powered by your existing Claude or Grok Build subscription over MCP. Zero external LLM APIs, zero BYOK key storage, zero Render, zero AWS.

## Live URLs (Production on Convex)

| Surface | URL | Notes |
|---|---|---|
| Landing page | `https://colorless-dodo-671.convex.site/` | Pexels hero, autoplaying 15s `Make That Two` spot, interactive channel preview |
| Connect page | `https://colorless-dodo-671.convex.site/connect` | One-click `Add to Claude`, inline copy icons, 4-step flow, 13 tools |
| MCP endpoint | `https://colorless-dodo-671.convex.site/mcp` | `@convex-dev/mcp` Streamable HTTP (2026-07-28 + OAuth 2.1) |
| Voice JSON | `https://colorless-dodo-671.convex.site/api/voice` | Fixed public sample, independent of private data |
| Index | `https://colorless-dodo-671.convex.site/llms.txt` | Machine-readable overview |
| Health | `https://colorless-dodo-671.convex.site/health` | Service status JSON |

`/demo` was removed intentionally and returns `404`.

## Production vs Local-Only Split

| Part | Path | Deployed? | Details |
|---|---|---|---|
| Convex backend + MCP | `convex/` | Yes | `13` tools, single-workspace guardrails (`30`/min write limit, payload caps), `get_video_analysis_prompt` free-tier Gemini web handoff, Anchor Browser REST helper |
| Node MCP server | `server/` | No (local only) | `16` tools, `8` resources, `5` prompts, `ui://cutroom/studio.html` Artifacts app, stdio + Streamable HTTP |
| React Studio UI | `web/` | No (local only) | Human review UI served by `server/` on `127.0.0.1:4317` |

## One-Time Setup for a New Machine or AI Agent

No AWS CLI or Render account is needed.

| Tool / Secret | Where it goes | Purpose |
|---|---|---|
| Node.js `>= 22` + `npm` | Local machine | Build, test, E2E, Inspector CLI |
| Git + GitHub CLI (`gh`) | Local auth | Push to `han669669/cutroom-content-engine` (triggers Avrea CI) |
| Convex CLI (`npx convex`) | Local auth or `CONVEX_DEPLOY_KEY` | Deploy `convex/`, inspect logs/data (`cutroom-content-engine`) |
| `CONVEX_DEPLOY_KEY` | GitHub Actions secret | Used by `.github/workflows/ci.yml` (`deploy-convex`) |
| `ANCHORBROWSER_API_KEY` | Convex production env | Used by `convex/anchor.ts` (Free plan, empty `{}` body) |
| `SITE_URL` | Convex production env | Set to `https://colorless-dodo-671.convex.site` so OAuth `consentUrl` does not default to `127.0.0.1:4317` |

## Run and Verify Locally

```bash
npm ci --ignore-scripts
npm audit --audit-level=moderate
npm run check:public
npm run build
npm test
npm run test:mcp-e2e
```

## Local Studio and access

Use Node 24. Run `npm start` and open `http://127.0.0.1:4317`. No access key is needed. The server binds to 127.0.0.1, so other machines cannot reach it, and it refuses requests from other websites. Other programs and user accounts on the same computer can reach it, so do not run it on a shared machine. It ignores legacy `HOST`, `CUTROOM_AUTH_MODE` and `CUTROOM_API_KEY` values. Use SSH forwarding for remote work. Stdio uses local process access.

Local data stays in the local file store even if `CONVEX_URL` is present. Keep production keys out of development. Enable a hosted MCP connection explicitly in your client only when needed. All hosted tools require the verified owner identity, defaulting to the original CLI owner ID `owner-han`. Set `CUTROOM_OWNER_ID` on Convex to change it. Browser consent requires a configured identity provider. The public site is a demonstration and grants no workspace permissions.

Optional local checks

```bash
npm start
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/list
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/call --tool-name build_manual_post_kit --tool-arg draftId=draft-seed-x-1
```

## Video Flow (Zero BYOK)

Claude chat does not accept `.mp4`/`.mov` uploads natively. Instead of storing third-party video API keys in Cutroom:

1. Connect Claude via `/connect` (`Add to Claude` button).
2. Say `"Set up Cutroom"`; Claude calls `get_onboarding_status`.
3. Ask for `get_video_analysis_prompt`, run it with your video in your own free-tier Gemini web app (`gemini.google.com`) or AI Studio, and paste the reply back into Claude.
4. Claude calls `ingest_video_source` and `save_content_drafts` to produce LinkedIn, X, and Contra drafts for manual posting.

## CI and deployment

PR checks use GitHub-hosted runners. The workflow pins checkout and Node setup, disables installation scripts and gates deployment on the public file scan, npm audit, build and tests. Only verified main runs deploy through the production environment on Avrea. The deploy key is scoped to the Convex CLI step. The smoke test checks public responses without printing them. Deployment never seeds records or calls Anchor.

Configure environment review rules and branch protection in GitHub. Keep the deployment runner ephemeral, rotate credentials through provider dashboards and review service activity. The workflow does not configure account settings.

## Docs

- Handover snapshot: `docs/handover.md`
- Deferred backlog: `docs/backlog.md`
- Requirements: `docs/brainstorms/2026-12-25-cutroom-content-engine-requirements.md`
- Plan: `docs/plans/2026-12-25-1635-feat-cutroom-content-engine-plan.md`
- Build Break log: `hackathon.md`
