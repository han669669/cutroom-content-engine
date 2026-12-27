# Cutroom Backlog (Deferred Beyond MVP)

Items intentionally deferred from the lean MVP (**Convex + `@convex-dev/mcp` + Anchor Browser**):

## Deferred Verification & Offers
- **Live Anchor Browser task run (from agent VM):** Deferred until run against live Convex production environment or local machine with `ANCHORBROWSER_API_KEY`.
- **Anchor Browser features not used, and why:** profiles, identities, proxy, captcha solving and code execution need Starter. Extra stealth needs Growth. Automation Tasks cost 0.1 credits a run, and no weekly job needs one yet. Webhooks need a registered endpoint and a stored secret, and Cutroom already checks a run every 15 seconds. Batch sessions, volumes, extensions and OS-level control have no use in the video-to-drafts flow.
- **Anchor Browser `$250` extra credits reminder:** Anchor grants `$250` in credits if Han posts on X or LinkedIn about using Anchor and contacts Anchor support (see `https://docs.anchorbrowser.io/for-agents`) with the post link + project ID. Han noted Anchor is a Browserbase alternative worth considering depending on future scope (public pages already work on Free plan; `/waitlist` admin requires Starter Managed Auth).
- **Anchor Browser Starter/Growth upgrade (for `commercial.a11studio.pro/waitlist`):** Currently on **Free** plan (empty session body `{}`). Managed authentication (identities, no raw passwords/cookies in code), proxy, and captcha solving require **Starter**; `extra_stealth` requires **Growth**.

## Storage / Watch Folder
- **Box.com Developer API watch folder** (`BOX_DEVELOPER_TOKEN`, `BOX_FOLDER_ID`) — deferred; MVP uses Cutroom's direct ingest queue and Claude conversation inputs.

## Publishing & Analytics
- LinkedIn Company Page API publishing (`LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_ORGANIZATION_URN`, Community Management API `w_organization_social`, Standard tier screencast).
- X.com API v2 publishing (`X_ACCESS_TOKEN`, `X_ALLOW_PAID_LINK_POSTS`, pay-per-use `$0.015`/post vs `$0.200`/post with URL handling).
- Analytics ingestion (watch time, shares, impressions, engagements, saves, clicks) from LinkedIn, X, and Contra.
- Sunday Routine winner ranking (`performanceMetrics`, `weeklyRetrospectives`, top 10% ranking, advisory cross-post picks for YouTube Shorts, Facebook, Instagram Feed, automatic updates to `taste_clipping`).

## Media & Brand Voice
- 5–10 real published voice samples for `commercial.a11studio.pro` to sharpen brand voice rules and run the first live Taste Audit.
- Audio/video cloud transcription & filler/pause timestamps (AssemblyAI) — MVP uses local transcript parsing + Claude reasoning.
- Heavy video rendering/cutting (FFmpeg / Daytona / Instabox) for automatic 9:16 vertical exports with burned-in captions.

## Additional Partner Integrations (Paused for MVP Simplicity)
- Photon 2.0 notifications (daily reports over iMessage/WhatsApp/Telegram/SMS/email).
- Firecrawl scraping (replaced by Anchor Browser `fetchWebpage` / `performWebTask` + safe direct fetch fallback).
- Supermemory v5 semantic memory mirror (Convex tables store voice rules and memories natively in MVP).
- Sentry telemetry.
- WorkOS AuthKit (`@convex-dev/mcp` supplies OAuth 2.1 natively; WorkOS can be layered onto the frontend consent page later).

## Hosted Workspaces
- Let a person disconnect an app, replace a leaked workspace key and delete their workspace.
- Guest storage limits are shared: 25 MB each day and 250 MB in total. The total never goes down. Watch the `guestUsage` table, and add a limit for each source of traffic if one script blocks other guests.
