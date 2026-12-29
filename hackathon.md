# Hackathon log

- **Project:** Dodo by a11 Studio (Cutroom until Week 3)
- **Event:** Build Break
- **What it does:** A free MCP server that turns one video into LinkedIn, X and Contra drafts in the person's own voice, inside Claude, ChatGPT, Grok or Muse.
- **Live app:** https://colorless-dodo-671.convex.site
- **Repo:** https://github.com/han669669/cutroom-content-engine
- **Frontend:** Other
- **Convex deployment:** https://colorless-dodo-671.convex.cloud
- **Components:** @convex-dev/mcp
- **Partner stack:** convex, anchorbrowser, firecrawl, sentry, treg
- **Convex features:** schema, tables, indexes, full-text search, queries, mutations, actions, HTTP actions, crons, scheduled functions, file storage, registered component
- **Auth:** Other (@convex-dev/mcp)
- **AI models:** none
- **Started:** 2026-12-25T11:28:50Z
- **Last updated:** 2026-12-29T14:11:19Z

## Partner evidence

- **Firecrawl:** v2 Search and selected Scrape in `convex/firecrawl.ts`, shared reservations in `convex/researchBudget.ts`. One approved local MCP run reached both real endpoints (HTTP 200), used three credits and saved a linked draft locally. `tests/hosted-flow.test.ts` reproduces the flow with a fictional ferry announcement, not the live news item. One approved search on the live site, through guest sign-in, returned a dated news page and saved a draft with its link.
- **Sentry:** `convex/monitoring.ts` reports fixed error categories using the Node SDK, called from `convex/mcpHttp.ts` and `convex/firecrawl.ts`. One approved synthetic event from the local action reached Sentry as `CutroomError: mcp_exception`. `tests/research.test.ts` checks the SDK envelope in memory. One approved test event, started by hand from the production deployment, also reached Sentry with the environment `production`. A report from a real production failure is not verified.

- **Treg:** reads the person's own public LinkedIn or X posts to learn a voice, and searches X and Reddit beside the Firecrawl news search (`convex/treg.ts`). Free addresses only, with usage and limits for each workspace in `convex/tregBudget.ts`. `tests/treg.test.ts` uses mocks; the live check on 29 December 2026 passed for LinkedIn, X and Reddit.

- **Convex:** hosts the MCP server, sign-in, private workspaces, drafts and public pages (`convex/convex.config.ts`, `convex/schema.ts`, `convex/mcp.ts`, `convex/workspace.ts`, `convex/http.ts`, `convex/crons.ts`)
- **Anchor Browser:** reads brand websites, pages that a video names and published posts, and runs web research for the owner (`convex/anchor.ts`, `convex/research.ts`)

## Log

### 2026-12-25 - 2429661
Built the first version and put it live. It had an MCP server, a local review Studio, a Convex backend and manual posting kits for LinkedIn, X and Contra. The first two CI runs failed: the checkout action did not support SHA-256 repositories, and Convex could not bundle `playwright-core`. The Anchor Browser adapter now uses the REST API. A live page read through Anchor Browser took about 3.4 seconds in production. Added the first consent page and sample data. Convex features: schema, queries, mutations, actions, HTTP actions, registered component (`convex/schema.ts`, `convex/mcp.ts`, `convex/anchor.ts`, `convex/seed.ts`).

### 2026-12-26 - 22e4f05
Built the public site around one real sample, the `Make That Two` video, with a `/connect` page for people and `/mcp` for assistants. Raised muted text to WCAG AA contrast. Based the sample brand voice on real writing, and wrote a different draft format for each channel. A `/demo` page that read a local video in the browser was added and removed on the same day (`convex/pages.ts`, `convex/http.ts`, `convex/seed.ts`).

### 2026-12-26 - 697cb87
The hosted server grew from 5 to 13 tools: guided setup, brand voice, video notes, drafts and status. A person runs the video prompt in their own Gemini tab, so Cutroom calls no model API. Drafts follow one strong idea from the video, and a check finds timestamps, codec details and worn phrases. Added write limits, input size limits, an `Add to Claude` button and a hero photo (`convex/mcp.ts`, `convex/notifications.ts`, `convex/pages.ts`).

### 2026-12-27 - 41e9f74
Made access safer. Hosted tools worked only for the verified owner until private workspaces were ready, and backend operations moved to internal Convex functions. The local Studio opens on 127.0.0.1 only and refuses other websites, foreign host names and other machines. Tests cover each refusal (`convex/owner.ts`, `convex/mcp.ts`, `server/src/http.ts`, `tests/security.test.ts`).

### 2026-12-27 - 0919201
Opened Cutroom to any person, with OAuth consent and one private workspace each. The first tool returns the full guide, a drafts card updates in place in the chat, and Claude can keep one Claude Doc updated. A settings page disconnects apps, replaces the workspace key or deletes the workspace. Anchor Browser reads websites, public posts and pages that a video names, with shared guest limits. The owner can also run web research with sources and a credit limit. Tests use a stand-in for the Anchor API; these newer Anchor features and the real Claude and ChatGPT apps are not verified. Convex features: scheduled functions, crons, file storage (`convex/workspace.ts`, `convex/consent.ts`, `convex/draftsApp.ts`, `convex/anchor.ts`, `convex/research.ts`, `tests/hosted-flow.test.ts`, `tests/anchor.test.ts`).

### 2026-12-27 - 3842f3e
The card in the chat now leads the whole journey: a person clicks and pastes, and does not type in the chat. One website or one pasted post sets the brand voice. Drafts follow one copy guide, and the save step warns about weak openings, machine-writing patterns and numbers that the video does not support. LinkedIn drafts aim for 80 to 120 words and Contra drafts for 40 to 60. No engagement result is measured yet, and the card is not verified in the real apps (`convex/draftsApp.ts`, `convex/mcpHttp.ts`, `server/src/domain/copy-craft.ts`, `tests/copy-craft.test.ts`).

### 2026-12-27 - 191b545
Added Grok Bot, Grok Build and Muse, with a one-message setup for Grok Bot and Muse. Redesigned the public pages for screens from 320 to 2560 pixels wide, with setup steps for each app, a pricing page with the real guest limits, 13 answered questions, structured data and `/llms.txt`. The sample card fits each post without text overlap. Added a new logo, "the cut C", and a link preview picture. Tests use stand-in clients; the real Grok and Muse apps, real phones and real link previews are not verified (`convex/pages.ts`, `convex/site.ts`, `convex/logos.ts`, `convex/mcpHttp.ts`, `docs/assistants.md`, `tests/hosted-flow.test.ts`).

### 2026-12-27 - e4cbce4
Added a public brand kit page with the logo, app icon, colours, slogan, background, link preview and example LinkedIn and X posts. Logos download as SVG or PNG, and a click copies a colour. The name, slogan, logo and colours now come from one file, which the header, footer, browser icon and chat card also read. Every download was checked on the live page in Chromium; Safari and real phones are not verified (`convex/brand.ts`, `convex/pages.ts`, `convex/http.ts`, `tests/docs.test.ts`).

### 2026-12-28 - 4c3136d
Review follow-up: excluded provider-routed domains before page reads, corrected unexpected charge accounting and queued error delivery outside the request. Regression cases in `tests/research.test.ts` use mocks. The earlier live checks did not exercise these follow-up changes.

Added topic research alongside video intake, with dates when available and links on each draft. Anchor Browser still handles known pages. Added a direct Sentry Node action and updated the site, privacy disclosures and assistant guide. Verified Firecrawl and Sentry from a local harness, then made the budget span calendar boundaries because provider months can start mid-month. Released to production, where the public pages, sign-in discovery and `/mcp` sign-in check respond correctly. A guest sign-in on the live site ran one topic search, saved a draft with its source and deleted the workspace. One test event, started by hand, reached Sentry from production; a report from a real failure is not verified (`convex/mcp.ts`, `convex/draftsApp.ts`, `convex/pages.ts`, `convex/site.ts`, `tests/research.test.ts`).

### 2026-12-28 - 1f879ef
Removed the topic examples from the home and Connect pages, because they distracted from the video flow. Topic research itself still works (`convex/pages.ts`).

### 2026-12-28 - 55c3a06
Made topic research fair. A test showed that one network could take 600 of the 1,000 shared credits in a day by creating new workspaces. One network now shares 150 credits over any 31 days, including after a key change or a deletion. In any 24 hours, one network shares at most 30 and all users together 100. Each workspace keeps only a coarse network group, not an address. Tests use mocks and no live credits (`convex/researchBudget.ts`, `convex/workspace.ts`, `tests/research.test.ts`, `tests/hosted-flow.test.ts`).

### 2026-12-28 - working tree
Refined the card after a recorded run in the real Claude app, which went from connection to three saved drafts. In that run, a late rewrite replaced an edit made by hand. The server now refuses a write that did not read the newest text, and `Undo` brings the previous text back. The card shows progress, takes one request at a time, gives a way out when the chat takes no more messages, and says when the Claude Doc is behind. One button copies the video prompt and opens Gemini. Checked with the MCP client and with the card in Chromium inside a stand-in chat app; the new card is not verified in the real apps (`convex/drafts.ts`, `convex/draftsApp.ts`, `convex/mcp.ts`, `tests/hosted-flow.test.ts`, `tests/card-e2e.ts`).

Added a section to the pricing page for people who have no video yet. It shows stills from the a11 Studio commercials and links to that paid service. It takes no input and makes no script (`convex/pages.ts`, `tests/hosted-flow.test.ts`).

Used Anchor Browser in the drafts step. `Check links` opens the links of a draft before posting and shows which ones do not work. After posting, `Check my post` compares the live post with the saved draft. A sign-in page gives "could not check", never "different". Both use the guest page limits that already exist. A run on the live site with real Anchor credits gave the right answer for one LinkedIn post, one Contra post, a good link and a missing page. X showed Anchor Browser an empty page, so X posts now come from X's free public embed address; that route was checked on the live site on 29 December 2026 and works (`convex/draftsApp.ts`, `convex/mcp.ts`, `convex/pageText.ts`, `tests/card-e2e.ts`, `tests/anchor.test.ts`).

Added two draft warnings. One finds a quote whose words are not in the video notes or the brand voice. The other finds almost the same post on two channels for one video, and it ends when either draft changes. Both are warnings and never block a save. A trial of 11 sample drafts showed that the older checks missed both faults (`server/src/domain/copy-craft.ts`, `convex/mcp.ts`, `tests/copy-craft.test.ts`, `tests/hosted-flow.test.ts`).

Centred the words in every button on the pages and on the card. The font kept more space below the letters than above them, and an arrow pushed the words sideways. One shared rule now centres the letters, buttons have no arrow, and a test checks each new button (`convex/brand.ts`, `tests/docs.test.ts`, `tests/card-e2e.ts`).

Made the text beside the a11 Studio stills shorter: a heading, one sentence and the button (`convex/pages.ts`).

Added an About page that explains the tool in plain words, then says who made it and how it got its name (`convex/pages.ts`, `convex/http.ts`, `convex/site.ts`).

Renamed the product from Cutroom to Dodo by a11 Studio, with a mascot, a dodo that holds a pencil, on the home and About pages. The logo, the icon and the address did not change. The server id, the permissions, the workspace keys and the old start prompt name still work, so existing connections do not need a new setup; tests cover the old prompt name. A reconnect in each real app is not verified (`convex/brand.ts`, `convex/pages.ts`, `convex/mcp.ts`, `convex/mcpHttp.ts`, `tests/hosted-flow.test.ts`).

Added Treg beside Firecrawl. A person can give a LinkedIn or X profile in place of pasted posts, and topic research can also show what people say on X and Reddit. Each call is saved with its workspace and cost. Limits apply for each workspace, each network and everyone together. Only free addresses are used. Tests use mocks. Released, but the first live checks gave no posts: Treg refuses a free call that has a customer tag. The tag is now removed, and the live check passed (`convex/treg.ts`, `convex/tregBudget.ts`, `convex/mcp.ts`, `tests/treg.test.ts`).

Cut the words that a new person reads, after a second recorded run in the real Claude app. All steps in that run worked, but Claude answered the first question with two tables of functions and costs, although Dodo asked for one line. The tool results now give the reason, one line that says what Dodo is, and the next action. The messages that a person approves in the chat are now short and have no tool names. A save of the Claude Doc link must now say which drafts it holds, so an old document cannot look current. The Claude steps on the Connect page are shorter. Tests cover the texts; how the real Claude app follows the new texts is not verified (`convex/mcp.ts`, `convex/draftsApp.ts`, `convex/pages.ts`, `tests/hosted-flow.test.ts`, `tests/card-e2e.ts`).

Gave the card one action on each screen, because the recorded run showed too many choices at once. A new person sees one line on what Dodo does and one box, then one question about the voice, then the prompt for Gemini, then the paste box. Other ways to set the voice, the voice rules and the rewrites are behind one small link or button. A person can now take back a wrong "I posted it", and its saved address goes too. An independent review found four faults, now fixed: the paste box was hidden after a reload, unsent answers held the card back, a rewrite could remove the address of a posted draft, and a switch to Gemini deleted a pasted transcript. Tests cover each screen; the real Claude and ChatGPT apps are not verified (`convex/draftsApp.ts`, `convex/drafts.ts`, `convex/mcp.ts`, `tests/card-e2e.ts`, `tests/hosted-flow.test.ts`).
