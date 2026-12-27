# Hackathon log

- **Project:** Cutroom
- **Event:** Build Break
- **What it does:** Cutroom, your written content that made the cut — a free MCP server that turns one video into LinkedIn, X and Contra drafts in the person's own voice. It connects to Claude, ChatGPT, Grok and Muse, gives each person a private workspace, and makes no LLM API calls of its own. Built on Convex, `@convex-dev/mcp` and Anchor Browser.
- **Live app:** https://colorless-dodo-671.convex.site
- **Repo:** https://github.com/han669669/cutroom-content-engine
- **Frontend:** Other
- **Convex deployment:** https://colorless-dodo-671.convex.cloud
- **Components:** @convex-dev/mcp
- **Partner stack:** convex, anchorbrowser
- **Convex features:** schema, tables, indexes, full-text search, queries, mutations, internal mutations, actions, HTTP actions, crons, file storage, registered component
- **Auth:** OAuth 2.1 consent with private workspaces and hashed workspace keys, loopback-only local Studio
- **AI models:** none
- **Started:** 2026-12-25T08:24:18Z
- **Last updated:** 2026-12-27

## Partner evidence

- **Convex:** schema, queries, mutations, Node actions, crons, HTTP actions (public pages, consent and settings pages, `/mcp`, photos, `/llms.txt`, `/sitemap.xml`, `/api/voice`, `/health`), file storage, and `@convex-dev/mcp` component with `mcp.api()` consent functions (`convex/convex.config.ts`, `convex/schema.ts`, `convex/mcp.ts`, `convex/http.ts`, `convex/workspace.ts`, `convex/consent.ts`, `convex/businesses.ts`, `convex/media.ts`, `convex/clips.ts`, `convex/drafts.ts`, `convex/skills.ts`, `convex/notifications.ts`, `convex/crons.ts`, `convex/seed.ts`). Deployed to production (`https://colorless-dodo-671.convex.cloud` / `https://colorless-dodo-671.convex.site`) via Avrea CI.
- **Anchor Browser:** Node Convex actions using Anchor Browser REST API (`convex/anchor.ts`), SDK server adapter (`server/src/adapters/anchorbrowser.ts`), and E2E script (`scripts/anchor-verify.mjs`). Reads brand websites, pages that a video names and published posts, and runs web research for the owner with a credit limit. Reads `ANCHORBROWSER_API_KEY` from env, deletes every session, never logs `cdp_url`, and uses Free-plan options only. The first page read was verified live in Convex production against `commercial.a11studio.pro` via Avrea CI (~3.4s).

## Log

### 2026-12-25 - first version (1c3b7ef)
First commit: a local MCP server with a review Studio, Convex functions, an Anchor Browser adapter and manual posting kits for LinkedIn, X and Contra. Local build, unit tests and MCP end-to-end checks passed. The first two CI runs failed, and nothing was live yet. Evidence: `server/src/mcp/create-server.ts`, `convex/mcp.ts`, `convex/anchor.ts` and `docs/backlog.md`.

### 2026-12-25 - first production deployment (84304a7)
Deployed Cutroom lean MVP to Convex production (`https://colorless-dodo-671.convex.cloud`) via Avrea GitHub Actions runners (`avrea-ubuntu-latest`, Run #51778552617 passed in 46s). Fixed SHA-256 checkout (`actions/checkout@v7`) and switched `convex/anchor.ts` to Anchor Browser's documented REST API so Convex bundles cleanly without `playwright-core`. Verified live HTTP endpoints: `GET /health` (`200`), `GET /llms.txt` (`200`), and `GET /mcp` (`200`, `@convex-dev/mcp` 2026-07-28 + OAuth device-flow instructions).

### 2026-12-25 - connect page and first seed data (2429661)
Added `/connect` OAuth consent page wired to `mcp.api()` (`web/src/ConnectConsentPage.tsx`, `convex/mcp.ts`), Grok Build Desktop MCP config (`.cursor/mcp.json`), and idempotent production seeding (`convex/seed.ts`) running in Avrea CI. Run #51780668684 passed both `verify` and `deploy-convex`: seeded `commercial-a11studio-pro` voice profile, 3 skills, and 3 starter drafts (`GET /api/voice` returned `200 OK`), and verified live Anchor Browser `anchor:fetchWebpageHtml` against `commercial.a11studio.pro` on the Free plan (~3.4s).

### 2026-12-26 - first landing page (b80166e)
Added a live HTML page at `/`, so that a browser shows Cutroom and not an error. Evidence: `convex/http.ts`.

### 2026-12-26 - redesigned landing page and a demo page (2a0ccaa)
Redesigned `/` around one real sample, the `Make That Two` video, and added a `/demo` page that read a local video file in the browser without an upload. The demo page was removed later the same day. Evidence: `convex/pages.ts`.

### 2026-12-26 - neutral design and rewritten drafts (345fd4f)
Rebuilt the pages and the local Studio with one neutral, high-contrast style, and raised muted text to WCAG AA contrast (db9cdfc). Rewrote the sample drafts with a different format for each channel. Evidence: `convex/pages.ts`, `convex/seed.ts` and `web/src/styles.css`.

### 2026-12-26 - brand voice from real writing (c1c602d)
Based the brand voice on real writing samples and on classic copywriting rules, and reduced the home page to a headline and one sample. Evidence: `convex/seed.ts` and `server/src/domain/seed-data.ts`.

### 2026-12-26 - a setup page for people, and no demo page (22e4f05)
Added a `/connect` page for people, kept `/mcp` for assistants and removed `/demo`. Replaced direct quotes from private notes with general voice rules. Evidence: `convex/pages.ts` and `convex/http.ts`.

### 2026-12-26 - photo hero and drafts from one idea (c33d820)
Added a hero photo and rewrote the samples and the draft prompt around one strong idea from the video, not a list of shots. Evidence: `convex/pages.ts` and `server/src/mcp/create-server.ts`.

### 2026-12-26 - guided setup tools and Add to Claude (310d9b3)
The hosted server grew from 5 to 12 tools: guided setup, brand voice, video notes, drafts and status. Drafts are checked for timestamps, codec details and worn phrases. Added an `Add to Claude` button. Evidence: `convex/mcp.ts` and `convex/pages.ts`.

### 2026-12-26 - Gemini video prompt and write limits (697cb87)
Added a prompt that a person runs with the video in their own Gemini tab, so Cutroom needs no video or model API. Added a write limit and input size limits. The home page plays the 15-second sample video. Evidence: `convex/mcp.ts` (13 tools), `convex/notifications.ts` and `convex/pages.ts`.

### 2026-12-26 - handover documents and a public file check (aafc560)
Added agent-agnostic handover docs (`docs/handover.md`), refreshed `AGENTS.md` and `README.md` to match the live 13-tool zero-BYOK Convex architecture (no AWS, no Render, `/demo` deleted, `/connect` with `Add to Claude` and inline copy icons), and added `npm run check:public` (`scripts/check-public.mjs`) to catch secrets, tokens, emails, UEN patterns, `/demo` links, and em dashes before pushes.

### 2026-12-27 - owner-only access and separate local storage (#1)
Restricted hosted MCP operations to the verified workspace owner and moved backend operations to internal Convex functions. Kept the public demo independent of private records. Retained the Anchor Browser integration for owner-led research. Isolated local Studio storage and added authentication checks. Updated test dependencies and CI. Removed automatic client configuration and the setup skill. This public log is maintained directly from repository evidence.

Evidence includes `convex/owner.ts`, `convex/mcp.ts`, `convex/anchor.ts`, `convex/http.ts`, `server/src/http.ts`, `tests/security.test.ts` and `tests/mcp-e2e.ts`. Local verification passed 21 tests, the MCP transport checks and the dependency audit.

Production run 52041366044 deployed the owner restrictions and verified the public pages and sample voice response.

### 2026-12-27 - owner changes and expired Studio sessions (#2)
Updated the desktop key helper to follow the configured owner. Studio drops private state when access expires. Local file storage now checks older workspace permissions before reading data and preserves unreadable records. See `convex/mcp.ts`, `web/src/App.tsx`, `server/src/data/local-store.ts` and `tests/security.test.ts`.

### 2026-12-27 - no access key for the local Studio (#3)
Removed the access key from the local Studio. It opens directly on 127.0.0.1 and still refuses other websites, foreign host names and other machines. Tests cover each refusal. Checked the live landing and connect pages and the local Studio on a throttled connection; the highest load layout shift was 0.0016. See `server/src/http.ts`, `web/src/App.tsx` and `tests/mcp-e2e.ts`.

### 2026-12-27 - private workspaces and live drafts page (#4)
Opened hosted Cutroom to any person through OAuth consent, with one private workspace each. Added guided setup for brand voice, video and drafts, and one MCP Apps page for Claude and ChatGPT that updates in place. Kept Anchor Browser calls for the owner. Evidence: `convex/workspace.ts`, `convex/consent.ts`, `convex/mcpHttp.ts`, `convex/draftsApp.ts` and `tests/hosted-flow.test.ts`. The real Claude and ChatGPT apps are not yet verified.

### 2026-12-27 - guided flow in tool results and one Claude Doc (#5)
Claude chat does not pass server instructions to the model, so the first tool now returns the full guide. The drafts page can ask Claude to keep one Claude Doc updated, and Cutroom remembers its link for later chats. Claude and ChatGPT use the same Gemini video prompt on every plan. Guest storage has daily and total limits. Evidence: `convex/mcp.ts`, `convex/drafts.ts`, `convex/draftsApp.ts`, `convex/notifications.ts` and `tests/hosted-flow.test.ts`.

### 2026-12-27 - Anchor Browser through the whole flow (#6)
Anchor Browser now supports each stage. It reads a brand's website and public posts for the brand voice, reads pages that a video names, and compares a published post with its saved draft. Guests share a daily and a monthly page limit. The owner can also run web research with quotes, sources, a watch-only live view, a replay and a credit limit, capture page images and see credit usage. Tests use a stand-in for the Anchor API; the live API is not yet verified. Evidence: `convex/anchor.ts`, `convex/research.ts`, `convex/pageText.ts`, `convex/mcp.ts` and `tests/anchor.test.ts`.

### 2026-12-27 - workspace settings and fairer guest limits (#7)
Added a settings page where a person sees connected apps, disconnects one, replaces the workspace key or deletes the workspace. Each guest now has a smaller storage share, and one network address can create only a few workspaces each day. Evidence: `convex/consent.ts`, `convex/workspace.ts`, `convex/notifications.ts` and `tests/hosted-flow.test.ts`.

### 2026-12-27 - copy guide and opening checks (#8)
Drafts now follow one copy guide, based on classic advertising books, headline field tests and 2026 LinkedIn studies. The Gemini prompt also collects exact facts, strong lines, the reader and what changes. The save step warns about weak openings, machine-writing patterns and numbers that the video does not support, and asks for one correction. No engagement result is measured yet. Evidence: `server/src/domain/copy-craft.ts`, `convex/mcp.ts`, `docs/copywriting.md` and `tests/copy-craft.test.ts`.

### 2026-12-27 - shorter drafts and new samples (#9)
LinkedIn drafts aim for 80 to 120 words and Contra drafts for 40 to 60. A longer draft gets a warning and can still be saved. The `Make That Two` samples follow this. Evidence: `server/src/domain/copy-craft.ts`, `convex/pages.ts` and `tests/copy-craft.test.ts`.

### 2026-12-27 - a card that leads the whole journey (#10)
The Cutroom card in the chat now leads each step, so a person clicks and pastes and does not type in the chat. The person can give a website address or answer 3 questions, paste the Gemini reply, and change a draft with one click. Saves go straight to Convex, and only work for the assistant passes through the chat. Claude can list a start prompt in its menu. The owner can run the Anchor Browser check from the card. Evidence: `convex/draftsApp.ts`, `convex/mcpHttp.ts`, `convex/mcp.ts` and `tests/hosted-flow.test.ts`. The real Claude and ChatGPT apps are not yet verified.

### 2026-12-27 - shorter text on the card (#12)
Cut the words in the labels, buttons and notes of the in-chat card. Its behaviour did not change. Evidence: `convex/draftsApp.ts`.

### 2026-12-27 - a brand voice from one post (#13)
On the card, a person can now give a website, a post they wrote, or both. Before, a post needed a website too. The person still checks the voice before the video step. The real Claude and ChatGPT apps are not verified. Evidence: `convex/draftsApp.ts`.

### 2026-12-27 - redesigned pages and pricing (#11)
Rebuilt the connection page with one tab for each app and one main action, and added a pricing page that says why Cutroom is free, what a person needs and the real guest limits. The consent, settings and drafts pages and the local Studio now fit screens from 320 to 2560 pixels wide. Evidence: `convex/pages.ts`, `convex/consent.ts`, `convex/draftsApp.ts`, `web/src/StudioShell.tsx` and `tests/hosted-flow.test.ts`.

### 2026-12-27 - questions, search and llms.txt (#11)
The pricing page answers 13 questions that creators ask about voice, editing, facts, video length, cost and privacy. The public pages now have canonical links, share images and structured data, and the site serves `/robots.txt`, `/sitemap.xml` and a rewritten `/llms.txt` from the same facts. Convex now also serves the photos, and `/subprocessors` lists the services that handle user data. Evidence: `convex/site.ts`, `convex/images.ts`, `convex/pages.ts`, `convex/http.ts` and `tests/hosted-flow.test.ts`.

### 2026-12-27 - sign-in for Grok and Muse (#14)
Grok Bot, Grok Build and Muse can connect. Muse can sign in with the public client ID `muse`, and browser sign-in returns only to its two known addresses. The card shows Claude Doc controls only in Claude, and apps without the card run each step in the chat. Tests use stand-in clients; the real apps are not tested. Evidence: `convex/mcpHttp.ts`, `convex/consent.ts`, `convex/draftsApp.ts`, `docs/assistants.md` and `tests/hosted-flow.test.ts`.

### 2026-12-27 - taller photos, Grok and Muse steps (#15)
The home, pricing and Connect photos now have one height, and the home and Connect photos show more of the land with a sharper file for wide screens. The Connect page has steps for Grok Bot, Grok Build and Muse, from the vendors' documents. The real Grok and Muse apps are not tested.

### 2026-12-27 - one-message setup for Grok Bot and Muse (#16)
A person can connect Grok Bot or Muse with one chat message. `/llms.txt` tells each app how to add Cutroom. A stand-in client signed in with the Muse client ID; the real apps are not tested. Evidence: `convex/site.ts`, `convex/mcpHttp.ts` and `docs/assistants.md`.

### 2026-12-27 - centred headlines and a designed footer (#17)
The headline block on the home, Connect and pricing pages now sits in the middle of the visible photo at every screen size. The footer shows the logo, the name and the slogan with all site links.

### 2026-12-27 - a GitHub link that shows it leaves the site (#18)
The header link to GitHub is now the GitHub mark with an outward arrow and an "Opens GitHub" label on hover and keyboard focus. The footer link has the same mark and arrow. Evidence: `convex/pages.ts`.

### 2026-12-27 - a sample card that fits each post (#19)
The sample card on the home page now fits the length of each post. On narrow screens the channel tabs sit directly above the post that they change, and the Contra sample shows its 4 tags. Evidence: `convex/pages.ts`.

### 2026-12-27 - one set of steps for each Grok app (#21)
On the Connect page, a person first picks Grok Bot, the Grok Build app or the terminal, and then sees only that app's 3 steps. Each code block says what it is. The Grok Bot and Muse logos are on the home, pricing and Connect pages. The real Grok and Muse apps are not tested. Evidence: `convex/pages.ts`, `convex/logos.ts`, `docs/assistants.md` and `tests/hosted-flow.test.ts`.

### 2026-12-27 - documents that are checked against the code (#22)
Brought the README, agent rules, handover and local `llms.txt` up to date. Tests now compare addresses, pages, apps, limits, tool lists and file paths in the documents with the code. Evidence: `tests/docs.test.ts` and `tests/mcp-e2e.ts`.

### 2026-12-27 - no text overlap on the sample card (#20)
A longer post no longer covers the line below it while the sample card grows. Measured frame by frame in a browser at phone and desktop widths. Real phones are not tested. Evidence: `convex/pages.ts`.

### 2026-12-27 - a link preview picture (#23)
A shared Cutroom link now shows the logo, the name and the headline on a green and blue gradient drawn for Cutroom. All public pages use it. A test checks the tags and the size of the picture. Evidence: `convex/pages.ts`, `convex/imageData.ts` and `tests/hosted-flow.test.ts`.

### 2026-12-27 - a complete log in time order (#24)
Compared this log with the git history. On 26 December one entry had been replaced again and again, so its earlier steps were missing. Restored them, added the missing pull requests, and put all entries in time order with a commit or pull request number. Evidence: `tests/docs.test.ts`.

### 2026-12-27 - the cut C logo (#25)
Han chose a new logo, "the cut C". It is now in the site header and footer, the sign-in pages, the browser icon, the card in the chat and the local Studio. The link preview shows it too, with the Claude, ChatGPT, Grok Bot and Muse logos and the line "Connects over MCP". Evidence: `convex/logos.ts`, `convex/pages.ts`, `convex/draftsApp.ts`, `convex/imageData.ts` and `web/src/StudioShell.tsx`.
