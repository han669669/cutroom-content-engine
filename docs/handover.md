# Dodo Handover Snapshot

Last updated: **2026-12-29** (SGT / UTC+8).
Repo: `https://github.com/han669669/cutroom-content-engine` (public, SHA-256, default branch `main`).
Every merge to `main` deploys to production. For the live commit, read the latest `CI` run on `main`.

## Starter Prompt for the Next AI Agent

```text
Read AGENTS.md, README.md, and docs/handover.md. Check git status, run npm run check:public && npm run build && npm test && npm run test:mcp-e2e, verify live Convex endpoints, and continue Dodo from the open checklist.
```

## What is live

`README.md` lists the live pages, the tools, the limits and the local-only parts. In short:

- Any person can connect Claude, ChatGPT, Grok Build, Grok Bot or Muse, and gets a private workspace with no email or account.
- One card in the chat leads the steps from brand voice to finished LinkedIn, X and Contra drafts. Apps without the card do the same steps in the chat.
- Drafts are posted by hand. Tools that spend Anchor credits on research, images or usage are for the owner only.
- Han has not decided on paid plans, so the pricing page makes no promise about future prices.
- **Declined:** AWS, Render, external LLM or video API keys, third-party sign-in services, and Grok Build `publish-app`.

## Open checklist

**Fewer words for a new person, LAB-7:** a recorded run in the real Claude app passed each step, but Claude answered the first question with a long page. Tool results now carry one line and its reason (`chatReplyFor` in `convex/mcp.ts`). Messages that a person approves have no tool names; the details are in the tool descriptions. This is live since 29 December 2026 (PR 47). The card then got one action on each screen: start, check the voice, get the prompt, paste the reply, posts. The tabs show only after the first video. Other choices are behind one small link, or behind `Change it`. `I did not post it` takes back a wrong `I posted it`, and the server then removes the saved address and time. `save_content_drafts` keeps a posted draft posted, whatever status it sends. Not verified: both changes in the real Claude app.

**Firecrawl and Sentry, live since 28 December 2026 (PR 29):** Firecrawl and Sentry are hosted additions, not Studio features. One approved Firecrawl run returned a source and saved a linked draft locally. One development event reached Sentry. The provider billing cycle crosses a calendar boundary, so the ledger uses a rolling window. One approved guest search on the live site also returned a source and saved a linked draft. Before another live search, check the remaining provider credits and disable top-ups. The ledger is deployment-local and cannot see the test spend or other clients. Production has `SENTRY_DSN` and `SENTRY_ENVIRONMENT`, and one approved test event, started by hand, reached Sentry. A report from a real production failure is not verified. Get approval before further live use, merge or deployment. A merge to `main` deploys.

Partner marks in `convex/partnerMarks.ts` are embedded copies of the official [Convex](https://www.convex.dev/favicon.ico), [Anchor Browser](https://anchorbrowser.io/), [Firecrawl](https://www.firecrawl.dev/favicon.png), [Treg](https://treg.to/favicon.svg) and [Sentry](https://sentry.io/favicon.ico) site icons, for identification only. No endorsement or third-party image requests.

**Treg, LAB-16, live and checked:** it was released on 29 December 2026 as c2a1524. The first two live checks gave no posts, because Treg refuses a free call that carries a customer tag (`400 sponsored_unsupported`). Release c40b49c removed the tag. The live check then passed: 9 LinkedIn posts, 10 X posts, and 10 results for a one-week social search, 5 from X and 5 from Reddit. Usage for each workspace is only in Dodo's own tables. If `sponsored_unsupported` comes back, the Treg key has pinned tags: make a key without them. `sponsored_over_cap` means that one request can cost more than a free call covers, so ask for fewer posts. After a failed call, the Convex logs show a line that starts with `Treg`, with the status and Treg's one-word reason. Not verified: the cost of these calls. The owner can confirm with `get_treg_usage` that it is 0. The time is not sent to Treg, so older posts are dropped after the call. If a social search is often empty, try Reddit's `sort` field. The exact name of the key in Convex is not known, so the code accepts `TREG_API_KEY` and `treg_api_key`.

1. **Real app tests (Han).** Han ran the full flow in the real Claude app on 28 December 2026, from connection to three saved drafts. It showed that a late rewrite could replace a hand edit, and that Claude stops taking card messages after about 10 in a row. LAB-7 changes the card for both. The other apps are not tested.
   - Claude again, after LAB-7 is live: select `Change it`, change a draft, then select `Undo`. Edit a draft and confirm that the card says the Claude Doc is behind. Then delete that Doc in Claude, select `Update Doc`, and confirm that Claude makes one new Doc. Tests check only the instruction, not Claude's behaviour.
   - ChatGPT: connect from `/connect`, say "Set up Dodo", add one real video, and confirm that the card leads each step, shows three drafts and updates after a change.
   - Grok Bot and Muse: send the one-message setup from `/connect` and confirm that the connection opens. See `docs/assistants.md`.
2. **Live Anchor Browser check (Han, as owner).** Tests use a stand-in for the Anchor API. Open the Voice step on the card and use the three buttons under "Anchor check". Or ask: "Show my Anchor usage, read commercial.a11studio.pro, then research one question." Confirm that the research ends with sources, `creditsUsed` and a replay link.
   - Then, on the Posts step, select `Check links` on a draft with links. After you post, select `I posted it`, paste the address and select `Check my post`. On 28 December 2026 a guest workspace on the live site ran both checks with real Anchor credits. One LinkedIn post and one Contra post gave the right answer for the same text and for a changed text, and `Check links` told a good page from a missing one. X gave Anchor Browser an empty page, so X posts now come from X's free public embed address (`publish.x.com/oembed`), which cuts a long post. On 29 December 2026 this X route was checked on the live site and works. The card is not verified in the real apps.
3. **Build Break Week 2 entry.** Han submitted it on 28 December 2026. It waits for the organiser.
4. **Not verified:** layout on real phones, and video autoplay on a slow connection.

## Key Decisions and Caveats

- **Zero secrets in repo:** `CONVEX_DEPLOY_KEY` lives in GitHub Actions secrets; `ANCHORBROWSER_API_KEY` lives in Convex prod env. Run `npm run check:public` before every push.
- **Public git history note:** commit `c1c602d` in `han669669/cutroom-content-engine` contains 6 short sentences closely derived from Han's notes (removed at `HEAD` in `22e4f05`). Han explicitly chose to keep git history unchanged (`keep_history`). Do not rewrite history unless asked.
- **Dual-repo note (historical):** earlier work also pushed to an internal Origin repo; `han669669/cutroom-content-engine` on GitHub is the public CI/CD source of truth.
- **Owner key:** if an owner workspace key from before 27 December 2026 leaks, replace it at `/connect/settings`, wait 10 minutes, then replace it again. The first replacement cannot end a device sign-in that was approved just before it. "Disconnect every app" also removes the administrator API keys.
- **Workspace limit:** after a release, check that `yourAddress` in `GET /health` is your real address. If it is one public proxy address for all visitors, the limit for each network blocks real people.
- **Deferred work:** see `docs/backlog.md` (Anchor Starter Managed Auth for `/waitlist`, `$250` Anchor credits offer reminder, Box.com watch folder, auto-posting, analytics, Sunday winner ranking).
- **Working style preference:** plain technical English (British spelling), short sentences, no emojis, no em dashes, and use `gemini-helium` for general subagents when supported.
