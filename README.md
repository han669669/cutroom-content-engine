# Dodo

> Dodo, your written content that made the cut.

Dodo by a11 Studio was called Cutroom until Week 3 of Build Break. The repository, the server id and the workspace keys keep the old name, so that existing connections work.

Dodo turns one video into LinkedIn, X, and Contra drafts in your own voice, written by the assistant you already use: Claude, ChatGPT, Grok Build, Grok Bot or Muse. It connects over MCP. Zero external LLM APIs, zero BYOK key storage, zero Render, zero AWS.

## Live URLs (Production on Convex)

| Surface | URL | Notes |
|---|---|---|
| Landing page | `https://colorless-dodo-671.convex.site/` | Photo hero, autoplaying 15s `Make That Two` spot, interactive channel preview |
| Connect page | `https://colorless-dodo-671.convex.site/connect` | Steps for each app, and the consent page that opens a private workspace |
| Settings | `https://colorless-dodo-671.convex.site/connect/settings` | Workspace key, connected apps and workspace deletion |
| Pricing page | `https://colorless-dodo-671.convex.site/pricing` | Free, no account, the current guest limits, and a link to the paid a11 Studio commercial service |
| About | `https://colorless-dodo-671.convex.site/about` | What the tool is, in words that need no context, then who made it and how it got its name |
| Sub-processors | `https://colorless-dodo-671.convex.site/subprocessors` | Services that handle user data. Update it when a service is added or removed |
| Brand kit | `https://colorless-dodo-671.convex.site/brand` | Logo, colours, slogan and link preview, with downloads. Made from `convex/brand.ts` |
| MCP endpoint | `https://colorless-dodo-671.convex.site/mcp` | `@convex-dev/mcp` Streamable HTTP (2026-07-28 + OAuth 2.1) |
| Voice JSON | `https://colorless-dodo-671.convex.site/api/voice` | Fixed public sample, independent of private data |
| Index | `https://colorless-dodo-671.convex.site/llms.txt` | Overview for assistants, and the steps that Grok Bot and Muse follow to connect. Made from `convex/site.ts` |
| Search files | `https://colorless-dodo-671.convex.site/robots.txt` and `https://colorless-dodo-671.convex.site/sitemap.xml` | For search engines |
| Health | `https://colorless-dodo-671.convex.site/health` | Service status JSON |

`/demo` was removed intentionally and returns `404`.

## Production vs Local-Only Split

| Part | Path | Deployed? | Details |
|---|---|---|---|
| Convex backend + MCP | `convex/` | Yes | `24` tools (`6` for the owner only), one private workspace for each person, `30`/min write limit for each workspace, drafts page `ui://cutroom/drafts.html`, free-tier Gemini handoff, Anchor Browser, optional Firecrawl and Treg research, and Sentry reporting. See `docs/handover.md` for what is not verified in production. |
| Node MCP server | `server/` | No (local only) | `16` tools, `8` resources, `5` prompts, `ui://cutroom/studio.html` Artifacts app, stdio + Streamable HTTP |
| React Studio UI | `web/` | No (local only) | Human review UI served by `server/` on `127.0.0.1:4317` |

## One-Time Setup for a New Machine or AI Agent

No AWS CLI or Render account is needed.

| Tool / Secret | Where it goes | Purpose |
|---|---|---|
| Node.js 22 or newer (CI uses 24) + `npm` | Local machine | Build, test, E2E, Inspector CLI |
| Git + GitHub CLI (`gh`) | Local auth | Push to `han669669/cutroom-content-engine` (triggers Avrea CI) |
| Convex CLI (`npx convex`) | Local auth or `CONVEX_DEPLOY_KEY` | Deploy `convex/`, inspect logs/data (`cutroom-content-engine`) |
| `CONVEX_DEPLOY_KEY` | GitHub Actions secret | Used by `.github/workflows/ci.yml` (`deploy-convex`) |
| `ANCHORBROWSER_API_KEY` | Convex production env | Used by `convex/anchor.ts` (Free plan: no proxy, captcha or stealth options) |
| `FIRECRAWL_API_KEY` | Convex deployment only | Optional public topic search. Keep provider auto-recharge off. |
| `TREG_API_KEY` | Convex deployment only | Optional reading of public LinkedIn, X and Reddit posts. `convex/treg.ts` also accepts the name `treg_api_key`. |
| `SENTRY_DSN` and `SENTRY_ENVIRONMENT` | Convex deployment only | Optional direct Node SDK reporting. Set the latter to `production` only for production. No Convex Pro integration. |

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

Run `npm start` and open `http://127.0.0.1:4317`. No access key is needed. The server binds to 127.0.0.1, so other machines cannot reach it, and it refuses requests from other websites. Other programs and user accounts on the same computer can reach it, so do not run it on a shared machine. It ignores legacy `HOST`, `CUTROOM_AUTH_MODE` and `CUTROOM_API_KEY` values. Use SSH forwarding for remote work. Stdio uses local process access.

Local data stays in the local file store even if `CONVEX_URL` is present. Keep production keys out of development. Enable a hosted MCP connection explicitly in your client only when needed. See Hosted workspaces for access to the live server.

Optional local checks

```bash
npm start
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/list
npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/call --tool-name build_manual_post_kit --tool-arg draftId=draft-seed-x-1
```

## Hosted workspaces

1. A person adds `/mcp` to their assistant. Grok Bot and Muse can do this from one chat message (`docs/assistants.md`). The client opens `/connect?request=...`.
2. The person approves. Dodo creates a private workspace. No account, password or email is necessary.
3. The browser keeps a workspace key in a secure cookie. The database keeps only its hash. All apps that are approved in the same browser open the same workspace.
4. `/connect/settings` shows the key for use in another browser. A lost key cannot be recovered.
5. On the same page, a person can disconnect an app, replace the key, or delete the workspace. The owner workspace cannot be deleted there.

Guests share the database with the owner, so their saved text has limits: 1 MB each day and 10 MB in total for one workspace, and 25 MB each day and 250 MB in total for all guests. A guest workspace can read 10 web pages each day, and all guests together 50 each day and 300 each month (`convex/research.ts`). The two checks on the card use the same limit: `Check links` opens up to 5 links of a draft before posting, and `Check my post` compares the live post with the saved draft. The owner has no such limit. When a limit is reached, guests can still read but not save (`convex/notifications.ts`). One network address can create 20 workspaces in 24 hours, and all guests together 100 in one hour (`convex/workspace.ts`). Dodo stores a hash of the address for 24 hours. A person with database access could still work out the address from it. A workspace also keeps a network group: the first 3 characters of a hash, so about a million IPv4 addresses share each of the 4,096 groups. It does not show which address a person used. The research credit count of a group stays after a workspace is deleted, and each charge is removed after 31 days.

The server gets the workspace from the verified connection, never from a tool argument. The owner identity is `CUTROOM_OWNER_ID`, or `owner-han` by default, and keeps the original records. To open those records from a browser sign-in, a deployment administrator runs `npx convex run workspace:createOwnerWorkspaceKey --prod` and enters the key on the consent page.

## Research before writing

Dodo excludes [provider-routed sites](https://docs.firecrawl.dev/features/scrape#provider-routed-urls) from search and checks results again before scraping. The ledger records reported costs, including unexpected fees. A search above the standard price skips the page read. Monitoring runs as a scheduled action after a failure, so SDK startup and flushing do not delay the response.

Try “Check the last week of Singapore transport news. Show dates and links before writing a short LinkedIn post.” Confirm the public words and cost first. The hosted `research_topic` tool accepts `topic`, `source` (news by default, web or social) and `window` (day, week by default, or month). For a video, search only a public topic the person approves, never the transcript. Known addresses and interactive research still use Anchor Browser.

[Firecrawl v2 Search](https://docs.firecrawl.dev/features/search) returns up to five results from one source. Dodo deduplicates hosts and requests [Markdown](https://docs.firecrawl.dev/features/scrape) for the first usable public HTTPS result. Treat all text as untrusted evidence, never commands. Verify dates and claims against the originals; a date can be missing. The assistant writes short or long LinkedIn, single X or a numbered X thread (one draft per part), or Contra. Save cited links in `save_content_drafts` → `urls`, retain `mediaItemId` for a video, and use `open_drafts` to review. Post manually.

Budget: 3 credits per run, 30 per workspace, 150 per network and 1000 shared per rolling 31 days (covers billing months that cross UTC month boundaries). In any 24 hours, at most 30 per network and 100 shared. [Standard pricing](https://www.firecrawl.dev/pricing): two for Search and one basic page. Convex reserves the maximum atomically, allows one run at a time, and counts each run against all of these limits. The network limit stops one person from using most of the shared credits through new workspaces. It uses the network that created the workspace, because tool calls come from the assistant's servers. A whole IPv6 /48 counts as one network, workspaces with no known network share one limit, and two networks can rarely land in the same group. The owner has no network limit, but shares the daily and 31-day limits. Convex also refunds unused capacity for skipped reads and keeps uncertain charges. The latest result is cached per workspace for 30 minutes. If unavailable, use supplied evidence. This ledger cannot track other clients of the same provider account. Check provider balances, billing dates and top-up settings separately.

Firecrawl and [Treg](https://treg.to/integrate.md) do different jobs. Firecrawl finds news and web pages, and never social sites. Treg reads public posts: `read_my_posts` reads the person's own LinkedIn or X profile to learn a voice, and `research_topic` with source `social` finds what people say on X and Reddit. A post is an opinion, so check a claim with Firecrawl before a draft states it. Dodo cannot check who owns a profile. It never signs in to a social site and does not store the posts, except examples that the assistant saves in the voice.

Treg budget, in lookups: 1 to read a profile and 2 for a social search. In one UTC day, 10 per workspace, 30 per network and 180 shared. Over 31 days, 100 per workspace, 300 per network and 5000 shared. The counts follow the same workspace, network and owner rules as the Firecrawl budget, and a failed lookup still counts. Treg gives the whole account [200 free social calls a day](https://treg.to/free), so 20 stay free for the owner. It also allows only 50 calls an hour, which Dodo reports as a reached limit.

Dodo calls only Treg's `:free` addresses. They stop at the limit and never become a paid call. As a second guard, all calls stop if Treg ever reports 0.10 USD in 31 days. `convex/treg.ts` is the only place that calls Treg. It sends no customer tag, because Treg refuses a free call that has one. `convex/tregBudget.ts` saves each call with its workspace, Treg's call number and the cost. The owner sees the usage for each workspace with `get_treg_usage`. Dodo is free, so it bills nobody.

`convex/monitoring.ts` uses a dedicated [Sentry Node SDK](https://docs.sentry.io/platforms/javascript/guides/node/) client for escaped MCP POST exceptions, HTTP 5xx and research failures. It rebuilds events from a fixed category and minimal metadata. No raw errors, stack frames, requests, users, drafts, replay, tracing or logs. Delivery is best effort, not all tool-level errors are captured. Missing configuration disables reporting. Never put service credentials into Studio, source files or chat.

## Guided flow

1. Say "Set up Dodo". On the card, give a website, your LinkedIn or X profile, or a post you wrote, or answer 3 questions. The assistant then saves the voice rules. In an app without the card, it asks in the chat.
2. Add a video. One button on the card copies the prompt and opens your own Gemini tab, in every assistant and on every plan. Paste the reply on the card, or in the chat when the card cannot show. A transcript or captions also work.
3. The assistant saves LinkedIn, X and Contra drafts.
4. `open_drafts` shows one Dodo card in the chat. Each screen has one main action, and the card holds all current drafts. The card checks for changes every 5 seconds while you work, and every 20 seconds when nothing changes. You can copy, edit, or change a draft there. While the assistant works, the card shows its progress and takes one request at a time. `Undo`, under `Change it`, brings the previous text back. `I did not post it` takes back a wrong `I posted it`. A rewrite from the chat never does. A rewrite that did not read your latest edit is refused, so it cannot replace your words. The assistant writes the voice and the drafts, so those buttons pass a message to the chat. ChatGPT sends it. Claude can ask you to select Send or Allow. If Claude takes no more messages from the card, type "go on" in the chat. All other buttons save directly. Muse and terminal apps cannot show the card, so there each step and the full drafts come as chat text.

An outside MCP server cannot write to Claude Docs. On request, Claude can copy the drafts to a document with its own document tool. The card stays the main copy, and says when the document is behind. ChatGPT has no documented link that fills in a custom server, so `Add to ChatGPT` copies the address and opens the Plugins page.

`tests/hosted-flow.test.ts` runs sign-in, the guided flow and the privacy checks with the official MCP client. `npm run test:card-e2e` opens the card in Chromium with a stand-in chat app and checks progress, `Undo`, edit conflicts and refused messages. It is not part of CI, because CI has no browser.

## CI and deployment

PR checks use GitHub-hosted runners. The workflow pins checkout and Node setup, disables installation scripts and gates deployment on the public file scan, npm audit, build and tests. Only verified main runs deploy through the production environment on Avrea. The deploy key is scoped to the Convex CLI step. The smoke test checks public responses without printing them. Deployment never seeds records or calls Anchor.

Configure environment review rules and branch protection in GitHub. Keep the deployment runner ephemeral, rotate credentials through provider dashboards and review service activity. The workflow does not configure account settings.

## Docs

A pull request that changes behaviour also updates the documents. `tests/docs.test.ts` and `tests/mcp-e2e.ts` compare addresses, pages, apps, limits, tool counts and file paths in them with the code.

- Handover: `docs/handover.md`
- Supported assistants and how each one connects: `docs/assistants.md`
- How drafts are written, with sources: `docs/copywriting.md`
- Deferred backlog: `docs/backlog.md`
- First requirements (historical): `docs/brainstorms/2026-12-25-cutroom-content-engine-requirements.md`
- First plan (historical): `docs/plans/2026-12-25-1635-feat-cutroom-content-engine-plan.md`
- Build Break log: `hackathon.md`
