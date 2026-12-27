# Cutroom

> Cutroom, your written content that made the cut.

Cutroom turns one video into LinkedIn, X, and Contra drafts in your own voice, powered by your existing Claude or Grok Build subscription over MCP. Zero external LLM APIs, zero BYOK key storage, zero Render, zero AWS.

## Live URLs (Production on Convex)

| Surface | URL | Notes |
|---|---|---|
| Landing page | `https://colorless-dodo-671.convex.site/` | Photo hero, autoplaying 15s `Make That Two` spot, interactive channel preview |
| Connect page | `https://colorless-dodo-671.convex.site/connect` | `Add to Claude` link, `Add to ChatGPT` steps, and the consent page that opens a private workspace |
| Pricing page | `https://colorless-dodo-671.convex.site/pricing` | Free, no account, and the current guest limits |
| Sub-processors | `https://colorless-dodo-671.convex.site/subprocessors` | Services that handle user data. Update it when a service is added or removed |
| MCP endpoint | `https://colorless-dodo-671.convex.site/mcp` | `@convex-dev/mcp` Streamable HTTP (2026-07-28 + OAuth 2.1) |
| Voice JSON | `https://colorless-dodo-671.convex.site/api/voice` | Fixed public sample, independent of private data |
| Index | `https://colorless-dodo-671.convex.site/llms.txt` | Machine-readable overview |
| Health | `https://colorless-dodo-671.convex.site/health` | Service status JSON |

`/demo` was removed intentionally and returns `404`.

## Production vs Local-Only Split

| Part | Path | Deployed? | Details |
|---|---|---|---|
| Convex backend + MCP | `convex/` | Yes | `20` tools (`5` for the owner only), one private workspace for each person, `30`/min write limit for each workspace, live drafts page `ui://cutroom/drafts.html`, free-tier Gemini handoff, Anchor Browser REST helper |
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
| `ANCHORBROWSER_API_KEY` | Convex production env | Used by `convex/anchor.ts` (Free plan: no proxy, captcha or stealth options) |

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

Local data stays in the local file store even if `CONVEX_URL` is present. Keep production keys out of development. Enable a hosted MCP connection explicitly in your client only when needed. See Hosted workspaces for access to the live server.

Optional local checks

```bash
npm start
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/list
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/call --tool-name build_manual_post_kit --tool-arg draftId=draft-seed-x-1
```

## Hosted workspaces

1. A person adds `/mcp` to Claude or ChatGPT. The client opens `/connect?request=...`.
2. The person approves. Cutroom creates a private workspace. No account, password or email is necessary.
3. The browser keeps a workspace key in a secure cookie. The database keeps only its hash. Claude and ChatGPT in the same browser open the same workspace.
4. `/connect/settings` shows the key for use in another browser. A lost key cannot be recovered.
5. On the same page, a person can disconnect an app, replace the key, or delete the workspace. The owner workspace cannot be deleted there.

Guests share the database with the owner, so their saved text has limits: 1 MB each day and 10 MB in total for one workspace, and 25 MB each day and 250 MB in total for all guests. The owner has no such limit. When a limit is reached, guests can still read but not save (`convex/notifications.ts`). One network address can create 20 workspaces in 24 hours, and all guests together 100 in one hour (`convex/workspace.ts`). Cutroom stores a hash of the address for 24 hours. A person with database access could still work out the address from it.

The server gets the workspace from the verified connection, never from a tool argument. The owner identity is `CUTROOM_OWNER_ID`, or `owner-han` by default, and keeps the original records. To open those records from a browser sign-in, a deployment administrator runs `npx convex run workspace:createOwnerWorkspaceKey --prod` and enters the key on the consent page.

## Guided flow

1. Say "Set up Cutroom". The assistant asks about the brand and 3 to 5 writing samples, then saves the voice rules.
2. Add a video. Cutroom gives a prompt for your own Gemini tab, in every assistant and on every plan. Paste the reply in the chat. A transcript or captions also work.
3. The assistant saves LinkedIn, X and Contra drafts.
4. `open_drafts` shows one Cutroom card in the chat. It leads each step with buttons and paste boxes, and it holds all current drafts. The card checks for changes every 5 seconds while you work, and every 20 seconds when nothing changes. You can copy, edit, or change a draft with one click there. The assistant writes the voice and the drafts, so those buttons pass a message to the chat. ChatGPT sends it. Claude can ask you to select Send or Allow. All other buttons save directly.

An outside MCP server cannot write to Claude Docs. On request, Claude can copy the drafts to a document with its own document tool. ChatGPT has no documented link that fills in a custom server, so `Add to ChatGPT` copies the address and opens the Plugins page.

`tests/hosted-flow.test.ts` runs sign-in, the guided flow and the privacy checks with the official MCP client.

## CI and deployment

PR checks use GitHub-hosted runners. The workflow pins checkout and Node setup, disables installation scripts and gates deployment on the public file scan, npm audit, build and tests. Only verified main runs deploy through the production environment on Avrea. The deploy key is scoped to the Convex CLI step. The smoke test checks public responses without printing them. Deployment never seeds records or calls Anchor.

Configure environment review rules and branch protection in GitHub. Keep the deployment runner ephemeral, rotate credentials through provider dashboards and review service activity. The workflow does not configure account settings.

## Docs

- Handover snapshot: `docs/handover.md`
- Deferred backlog: `docs/backlog.md`
- Requirements: `docs/brainstorms/2026-12-25-cutroom-content-engine-requirements.md`
- Plan: `docs/plans/2026-12-25-1635-feat-cutroom-content-engine-plan.md`
- Build Break log: `hackathon.md`
