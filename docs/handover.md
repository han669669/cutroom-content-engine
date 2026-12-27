# Cutroom Handover Snapshot

Last updated: **2026-12-27** (SGT / UTC+8).
Repo: `https://github.com/han669669/cutroom-content-engine` (public, SHA-256, default branch `main`).
Production commit verified before this handover doc commit: **`697cb87`** (Avrea CI run `51953307636`, success).

## Starter Prompt for the Next AI Agent

```text
Read AGENTS.md, README.md, and docs/handover.md. Check git status, run npm run check:public && npm run build && npm test, verify live Convex endpoints, and continue Cutroom from the open checklist.
```

## Security changes on 27 December

Use the README for local access and CI. Studio uses a local-only store and binds to 127.0.0.1. It needs no access key. Each person who connects gets a private workspace. Two hosted tools stay owner-only. Connect clients manually. Production seeding is disabled in CI. Keep the Build Break log at the repository root. Check the latest main workflow before making deployment claims.

## Previous live snapshot

- **Convex project:** `cutroom-content-engine`
  - Cloud URL: `https://colorless-dodo-671.convex.cloud`
  - Site URL: `https://colorless-dodo-671.convex.site`
- **Public routes:**
  - `GET /` (`200`): Mobbin + Fluid Functionalism monochrome landing page, photo hero (`/images/hills-*.webp`, served by Convex) with high-contrast scrim, autoplaying 15s `Make That Two` spot (`https://commercial.a11studio.pro/media/make-that-two.mp4`, `1280x720`, `1.27 MB`), click-only tab pill, 2026 idea-led LinkedIn/X/Contra drafts.
  - `GET /pricing` (`200`): free, no email or account, what a person needs, and the guest limits from `convex/notifications.ts` and `convex/research.ts`. Han has not decided on paid plans, so the page makes no promise about future prices.
  - `GET /connect` (`200`): human MCP setup page with one tab for each app, `Add to Claude` deep link, inline copy-icon-to-tick buttons inside both code boxes, `Add to ChatGPT` steps, and the consent page for sign-in.
  - `GET /mcp` (`200` markdown / JSON-RPC): `@convex-dev/mcp` 2026-07-28 endpoint (`20` tools, one private workspace for each person, zero BYOK, `30`/min write rate limit, payload caps, `get_video_analysis_prompt`).
  - `GET /api/voice` (`200`): public distilled brand voice JSON (zero em dashes, zero private-note quotes, zero UEN).
  - `GET /llms.txt` (`200`), `GET /health` (`200`).
  - `GET /demo` (`404`): intentionally deleted.
- **Local-only:** `server/` (`16` tools, `8` resources, `5` prompts, `ui://cutroom/studio.html`) and `web/` (React Studio with resized `StudioSkeleton`). Not deployed to production.
- **Unused / explicitly declined:** AWS / AWS CLI, Render, external LLM/video API keys (Gemini/AssemblyAI BYOK), third-party sign-in services, and Grok Build `publish-app`.

## Pending Verification Checklist (Do These First)

1. **`SITE_URL`: not necessary.** The consent page always uses the deployment's own address (`CONVEX_SITE_URL`).
2. **Slow-3G no-cache layout check: done on 27 December 2026.** Throttle was 400 ms latency and 50 KB/s.
   - Live `/`: load CLS `0.0006` at `1280x800`, `0` at `768x1024`, `0.0016` at `390x844`. `Copy post` stays `96px` wide at `1280x800`.
   - Live `/connect`: load CLS `0` at `1280x800` and `390x844`. Both copy icons change to a tick.
   - Local Studio: load CLS `0` from skeleton to loaded view at `1280x800` and `390x844`.
   - The video autoplays on a normal connection. Under the throttle it had loaded but was still paused 3 seconds after page load. Autoplay on a slow connection is not verified.
3. **End-to-end Claude and ChatGPT test: ready.** On 27 December 2026 a guest sign-in on the live site saved a voice, a source and three drafts, and updated one draft in place. The real Claude and ChatGPT apps are not verified. Connect from `/connect`, say "Set up Cutroom", add one real video, and confirm that the card in the chat leads each step, shows three drafts and updates after a change. Count the Send or Allow clicks in Claude: the plan is one for a voice from a website, one for the drafts and one for each change. In Claude, also confirm that one Claude Doc updates after a save.
4. **Live Anchor Browser check: not done.** Tests use a stand-in for the Anchor API. After deployment, connect as the owner, open the Voice step on the card and use the three buttons under "Anchor Browser check". Or ask: "Show my Anchor usage, read commercial.a11studio.pro, then research one question." Confirm that the research ends with sources, `creditsUsed` and a replay link.
5. **Build Break Week 2 submission check:** closes **Monday, 28 Dec 2026, 15:59 SGT**. Review `hackathon.md` before submitting.

## Key Decisions and Caveats

- **Zero secrets in repo:** `CONVEX_DEPLOY_KEY` lives in GitHub Actions secrets; `ANCHORBROWSER_API_KEY` lives in Convex prod env. Run `npm run check:public` before every push.
- **Public git history note:** commit `c1c602d` in `han669669/cutroom-content-engine` contains 6 short sentences closely derived from Han's notes (removed at `HEAD` in `22e4f05`). Han explicitly chose to keep git history unchanged (`keep_history`). Do not rewrite history unless asked.
- **Dual-repo note (historical):** earlier work also pushed to an internal Origin repo; `han669669/cutroom-content-engine` on GitHub is the public CI/CD source of truth.
- **Owner key:** if an owner workspace key from before 27 December 2026 leaks, replace it at `/connect/settings`, wait 10 minutes, then replace it again. The first replacement cannot end a device sign-in that was approved just before it. "Disconnect every app" also removes the administrator API keys.
- **Workspace limit:** after a release, check that `yourAddress` in `GET /health` is your real address. If it is one public proxy address for all visitors, the limit for each network blocks real people.
- **Deferred work:** see `docs/backlog.md` (Anchor Starter Managed Auth for `/waitlist`, `$250` Anchor credits offer reminder, Box.com watch folder, auto-posting, analytics, Sunday winner ranking).
- **Working style preference:** plain technical English (British spelling), short sentences, no emojis, no em dashes, and use `gemini-helium` for general subagents when supported.
