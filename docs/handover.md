# Dodo Handover

Last updated: **2026-12-29** (SGT / UTC+8).
Repo: `https://github.com/han669669/cutroom-content-engine` (public, SHA-256, default branch `main`).

This is the start point for any person or AI agent. You need no earlier chat.

## Start

1. Read `AGENTS.md` (rules), this file, then `docs/decisions.md` (final product and design decisions). `README.md` describes the product and its limits.
2. Open the Linear team LAB, project P-LAB-3, and read the working agreement and the private handover document there. Linear holds the open work, the dates and the private context. If you cannot open Linear, ask Han to connect it before you change code.
3. Check that the code works on your machine. No key or account is needed:

   ```bash
   git status
   npm ci --ignore-scripts
   npm run check:public && npm run build && npm test && npm run test:mcp-e2e
   ```

   The timeout warnings in `npm test` are normal. For work on the card or the pages, also run `npx playwright install chromium`, then `npm run test:card-e2e` or `npm run test:pages-e2e`.
4. Take one Linear issue. Make a branch from the newest `origin/main` with the issue ID in its name.

### Starter prompt

```text
Read AGENTS.md, docs/handover.md and docs/decisions.md. Then read the LAB project P-LAB-3 in Linear, with its working agreement and private handover document. Run the checks in docs/handover.md. Tell me in five lines: what is live, what is open, what waits for me, what you cannot reach, and what you suggest next. Do not change, merge, deploy or spend anything yet.
```

### Which file your tool reads

`AGENTS.md` is the only rule file. `CLAUDE.md` and `GEMINI.md` only point to it, so edit `AGENTS.md`. If your tool reads another file name, tell it to open `AGENTS.md`. [Capy reads `AGENTS.md`](https://docs.capy.ai/instructions) by itself.

## Access

No value is in this repository, in Linear or in a chat. Han has copies of the keys. When you need one, ask Han to enter it in your tool's secret settings, never in a message.

Most work needs only the first two rows.

| Account | You need it for | Where the key is | How to get access |
|---|---|---|---|
| GitHub | Code, pull requests, CI | Your own sign-in | Han gives your tool access to this one repository |
| Linear | Issues, decisions, dates | Your own sign-in | Han connects Linear to your tool |
| Convex, project `cutroom-content-engine` | Live logs, data and settings | `CONVEX_DEPLOY_KEY` in the GitHub environment or repository secrets, for the release only | Han makes a key with the least permission in the Convex dashboard. Reading logs does not need a key that can deploy |
| Sentry | Error reports | `SENTRY_DSN` and `SENTRY_ENVIRONMENT` in Convex | Han connects Sentry to your tool |
| Anchor Browser | Page reads, research, page images | `ANCHORBROWSER_API_KEY` in Convex | Only the live app needs it. Tests use a stand-in |
| Firecrawl | News and web search | `FIRECRAWL_API_KEY` in Convex | Only the live app needs it. Keep automatic top-up off |
| Treg | Public social posts | `TREG_API_KEY` in Convex. The code also accepts `treg_api_key` | Only the live app needs it. The key must have no pinned tags |
| Avrea | The machine that runs the release job | Its GitHub app | Nothing to do. If it stops, change `runs-on` of `deploy-convex` in `.github/workflows/ci.yml` to `ubuntu-latest` |

- A new clone has no link to Convex, so `--prod` fails with "No CONVEX_DEPLOYMENT set". Name the deployment, and give access in one of two ways: run `npx convex login` with an account that Han added to the project, or set `CONVEX_DEPLOY_KEY` to a key that can only read logs. That key type is in [Convex's documentation](https://docs.convex.dev/cli/deploy-key-types). An account sign-in can also change production, so read before you run.
  - Logs: `npx convex logs --deployment colorless-dodo-671 --history 200`.
  - Names of the settings: `npx convex env list --names-only --deployment colorless-dodo-671`. Never print the values.
  - Do not run plain `npx convex dev` to get access. It sets up a development deployment and uploads your code to it.
- The owner's records open with an owner key: see Hosted workspaces in `README.md`. `CUTROOM_OWNER_ID` in Convex can change the owner.
- Keep a production Convex key off your machine unless you need it now. A key that can deploy can also change data.

### What does not move with the code

The first agent had some help that you must set up again or do without: connections to Linear, Sentry and GitHub, a hidden Convex key for the logs, its own project notes, and a shared folder with recordings and drafts of pictures. The facts from those notes are now in these documents and in Linear. The useful scripts are now in `tests/` and `scripts/`.

## Release

**A merge to `main` is a release.** CI tests the merge, deploys it to Convex production and checks the public pages. There is no separate staging site.

1. Open a pull request with the issue ID in the title. Update the matching documents in it.
2. Wait for the `verify` check. Run the card or page check yourself, because CI has no browser for them.
3. Get a review from an agent or person who did not write the change. Fix each finding.
4. Move the issue to Awaiting Approval and ask Han. A green check is not approval. Han approves each release.
5. After the merge, wait for the `deploy-convex` job. Then look for new errors in Sentry and in the logs (the command is under Access).
6. If the change touches sign-in, the card or drafts, ask Han to approve `npm run check:live -- approved`. It makes and deletes one guest workspace and uses no credits. With `treg` or `anchor` after that word it also uses free lookups or Han's credits.
7. Record the commit and the results in the issue. Done needs Han's acceptance.

### Roll back

Revert the pull request on GitHub, then merge the revert after Han approves. That deploys the earlier code. Data does not go back. Convex refuses a deploy if saved records do not fit the older schema, so add fields as optional and do not remove a field in the same release that stops its use. A rollback was never needed, so these steps are not tested.

## What is live

`README.md` lists the live pages, the tools, the limits and the local-only parts. For the live commit, read the latest `CI` run on `main`. In short:

- Any person can connect Claude, ChatGPT, Grok Build, Grok Bot or Muse, and gets a private workspace with no email or account.
- One card in the chat leads the steps from brand voice to finished LinkedIn, X and Contra drafts. Apps without the card do the same steps in the chat.
- Drafts are posted by hand. Tools that spend Anchor credits on research, images or usage are for the owner only.

## Open

Linear has the current state. On 29 December 2026 no pull request was open except this handover.

1. **Real Claude app (Han), LAB-7.** The first run now has short texts (PR 47) and one action on each screen (PR 48). Test with an empty workspace and Claude's own "Try in chat" button. Its text comes from Claude, and we found no setting to change it. Use a LinkedIn or X profile for the voice. Then edit a draft, select `Change it`, and select `Undo`. Make a Claude Doc, delete it, select `Update Doc`, and confirm that Claude makes one new Doc.
2. **ChatGPT, Grok Bot, Grok Build and Muse (Han).** Nobody has tested the real apps. Connect from `/connect`, say "Set up Dodo", and add one real video. See `docs/assistants.md`.
3. **Anchor Browser in the drafts step (Han), LAB-14.** `Check links` and `Check my post` passed on the live site as a guest. They are not tested in a real app. As owner, also use the three buttons under "Anchor check" on the Voice step, and confirm that a research run ends with sources, `creditsUsed` and a replay link.
4. **Treg (Han), LAB-16.** The live check passed on 29 December 2026. Acceptance is open.
5. **Build Break entries and the new demo video, LAB-8.** Only Han submits. The video waits until Han has tested the product.

## Known gaps

These are facts, not approved work. Ask Han before you build a fix.

- A Gemini reply of one word is accepted. A reply over 40,000 characters is cut without a warning.
- A new voice does not change old drafts.
- If the chat saves a voice while a person pastes posts on the card, the pasted text is lost.
- Claude stops taking messages from the card after about 10 in a row. The card then tells the person to type "go on".
- Limits for each network slow a script down, but a person with many networks can pass them.
- Inactive guest workspaces stay. Automatic deletion needs Han's decision.
- `npm run typecheck:convex` needs the generated files that `npx convex dev` makes in your own development deployment. In a new clone it fails. CI does not check these types.
- `npm run check:public` finds the common key formats, not all of them. It has no pattern for Firecrawl, Treg or Sentry values. Read your own diff too.

## Not verified

- Safari, real phones, and video autoplay on a slow connection.
- A real production failure that reaches Sentry. One test event, started by hand, did.
- A refusal at a research limit in production. Tests with stand-ins cover it.
- That Treg calls cost 0. The owner can see it with `get_treg_usage`.
- A local Convex backend with no account (`CONVEX_AGENT_MODE=anonymous npx convex dev --once`). The machine of the first agent could not download it.
- The Convex commands under Access with a sign-in or a key. Without one, they stop and ask for access.
- `npm run check:live` in its present form on the live site. It passed against the same code in the test backend, and older versions of it passed on the live site.

## When something fails

- **Treg returns `sponsored_unsupported`:** the call has a customer tag, or the key has pinned tags. Make a key without them. `sponsored_over_cap` means that one request asks for too many posts. The Convex logs show a line that starts with `Treg` with the status and the reason. If a social search is often empty, try Reddit's `sort` field.
- **Firecrawl refuses:** the ledger in `convex/researchBudget.ts` counts over a rolling 31 days and cannot see other users of the same account. Check the provider balance too.
- **All new people are blocked:** `yourAddress` in `GET /health` must be your real address. If it is one public proxy address for all visitors, the limit for each network blocks real people.
- **An owner key leaks:** replace it at `/connect/settings`, wait 10 minutes, then replace it again. The first replacement cannot end a device sign-in that was approved just before it. "Disconnect every app" also removes the administrator API keys.
- **Any other key leaks:** stop, tell Han, and replace it in that provider's dashboard, then in Convex or GitHub.
- **X posts:** X gives Anchor Browser an empty page, so Dodo reads X posts from X's free public embed address (`publish.x.com/oembed`), which cuts a long post.

## History that explains odd things

- Dodo was called Cutroom. The server id, permissions, `cutroom_ws_` keys, cookie and repository name keep the old name on purpose, so that existing connections work.
- Commit `c1c602d` contains 6 short sentences close to Han's notes, removed at `22e4f05`. Han chose to keep the history. Do not rewrite it.
- Partner marks in `convex/partnerMarks.ts` are copies of the official [Convex](https://www.convex.dev/favicon.ico), [Anchor Browser](https://anchorbrowser.io/), [Firecrawl](https://www.firecrawl.dev/favicon.png), [Treg](https://treg.to/favicon.svg) and [Sentry](https://sentry.io/favicon.ico) icons, for identification only.
- `docs/brainstorms/` and `docs/plans/` are the first ideas from 25 December 2026. Many of them were dropped.
