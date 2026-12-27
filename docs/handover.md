# Cutroom Handover Snapshot

Last updated: **2026-12-27** (SGT / UTC+8).
Repo: `https://github.com/han669669/cutroom-content-engine` (public, SHA-256, default branch `main`).
Production commit verified before this handover doc commit: **`697cb87`** (Avrea CI run `51953307636`, success).

## Starter Prompt for the Next AI Agent

```text
Read AGENTS.md, README.md, and docs/handover.md. Check git status, run npm run check:public && npm run build && npm test, verify live Convex endpoints, and continue Cutroom from the open checklist.
```

## Security changes on 27 December

Use the README for local access and CI. Studio uses a local-only store and requires a local key. Hosted tools require the verified workspace owner. Connect clients manually. Production seeding is disabled in CI. Keep the Build Break log at the repository root. Check the latest main workflow before making deployment claims.

## Previous live snapshot

- **Convex project:** `cutroom-content-engine`
  - Cloud URL: `https://colorless-dodo-671.convex.cloud`
  - Site URL: `https://colorless-dodo-671.convex.site`
- **Public routes:**
  - `GET /` (`200`): Mobbin + Fluid Functionalism monochrome landing page, Pexels `31934685` hero with high-contrast mist scrim, autoplaying 15s `Make That Two` spot (`https://commercial.a11studio.pro/media/make-that-two.mp4`, `1280x720`, `1.27 MB`), click-only tab pill, 2026 idea-led LinkedIn/X/Contra drafts.
  - `GET /connect` (`200`): human MCP setup page with `Add to Claude` deep link, inline copy-icon-to-tick buttons inside both code boxes, 4-step flow, and 13-tool list.
  - `GET /mcp` (`200` markdown / JSON-RPC): `@convex-dev/mcp` 2026-07-28 endpoint (`13` tools, single workspace, zero BYOK, `30`/min write rate limit, payload caps, `get_video_analysis_prompt`).
  - `GET /api/voice` (`200`): public distilled brand voice JSON (zero em dashes, zero private-note quotes, zero UEN).
  - `GET /llms.txt` (`200`), `GET /health` (`200`).
  - `GET /demo` (`404`): intentionally deleted.
- **Local-only:** `server/` (`16` tools, `8` resources, `5` prompts, `ui://cutroom/studio.html`) and `web/` (React Studio with resized `StudioSkeleton`). Not deployed to production.
- **Unused / explicitly declined:** AWS / AWS CLI, Render, external LLM/video API keys (Gemini/AssemblyAI BYOK), multi-tenant auth, and Grok Build `publish-app`.

## Pending Verification Checklist (Do These First)

1. **Confirm `SITE_URL` in Convex production env:** set `SITE_URL=https://colorless-dodo-671.convex.site` if missing; otherwise `convex/mcp.ts` falls back to `http://127.0.0.1:4317/connect` for `consentUrl`.
2. **Run the AFTER slow-3G no-cache Playwright CLS check (previously aborted):**
   - Check `/` at `1280x800`, `768x1024`, and `390x844` (confirm load/interaction CLS near `0`, live `<video>` autoplay playback, zero tab-switch jump, zero `Copy post` width jump).
   - Check `/connect` at `1280x800` and `390x844` (confirm load CLS `0` down from `0.02281`, no top buttons, `Add to Claude` inside card, copy-icon -> tick toggle).
   - Check local `http://127.0.0.1:4317` `StudioSkeleton` pixel alignment against loaded Review tab.
   - Save comparison `.webm` videos if needed (BEFORE videos lived in `/opt/cursor/artifacts/cls-before-*.webm` on the prior VM).
3. **End-to-end Claude connector smoke test:** click `Add to Claude` on `/connect`, say `"Set up Cutroom"`, request `get_video_analysis_prompt`, run with a real video in free-tier Gemini web app (`gemini.google.com`), paste output back, and confirm `ingest_video_source` -> `save_content_drafts`.
4. **Build Break Week 2 submission check:** closes **Monday, 28 Dec 2026, 15:59 SGT**. Review `hackathon.md` before submitting.

## Key Decisions and Caveats

- **Zero secrets in repo:** `CONVEX_DEPLOY_KEY` lives in GitHub Actions secrets; `ANCHORBROWSER_API_KEY` lives in Convex prod env. Run `npm run check:public` before every push.
- **Public git history note:** commit `c1c602d` in `han669669/cutroom-content-engine` contains 6 short sentences closely derived from Han's notes (removed at `HEAD` in `22e4f05`). Han explicitly chose to keep git history unchanged (`keep_history`). Do not rewrite history unless asked.
- **Dual-repo note (historical):** earlier work also pushed to an internal Origin repo; `han669669/cutroom-content-engine` on GitHub is the public CI/CD source of truth.
- **Deferred work:** see `docs/backlog.md` (Anchor Starter Managed Auth for `/waitlist`, `$250` Anchor credits offer reminder, Box.com watch folder, auto-posting, analytics, Sunday winner ranking).
- **Working style preference:** plain technical English (British spelling), short sentences, no emojis, no em dashes, and use `gemini-helium` for general subagents when supported.
