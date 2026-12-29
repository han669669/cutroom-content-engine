# Decisions and taste

Read this before you propose a feature, a tool or a design change. Han made these decisions, and each one has a cost if it is opened again by accident. Han can change any of them. Bring new evidence, not the same idea. Rules that the code must follow are in `AGENTS.md`. Private context is in Linear.

## The product

| Decision | Why |
|---|---|
| The person uses their own assistant. Dodo never calls an AI model and holds no AI key. | Dodo stays free to run, and people do not pay twice. |
| Gemini watches the video, in the person's own browser tab, in every assistant and on every plan. | Gemini sees the picture. A speech tool such as AssemblyAI only hears it. |
| No account and no email. One workspace key in a cookie opens a private workspace. A lost key cannot be recovered. | Less friction for a new person. |
| The card in the chat leads every step, and the person only reacts. Do not ask people to type commands. | Han did not want to type in the chat as a user. |
| Each screen of the card has one main action. Other choices are behind one small link. | A recorded run showed that a new person got lost in the choices and the words. |
| The card is the main copy of the drafts. A Claude Doc is made only when the person selects the button. | An outside MCP server cannot write to Claude Docs, so a copy can be out of date. |
| A late rewrite never replaces a hand edit. | It happened in a real run. |
| Han and guests post by hand. | Automatic posting is a later idea, and only with the person's approval of each post. |
| Drafts are short: LinkedIn 80 to 120 words, Contra 40 to 60. A longer draft gets a warning, never a block. | Han's choice for low attention spans. Some studies favour longer posts, so this is taste, not proof. |
| Dodo is free. The pricing page makes no promise about the future. | No paid plan is decided. |

## Outside services

| Service | Decision |
|---|---|
| Anchor Browser | Use it wherever it helps. Guests get page reads only. Research, page images and usage stay with the owner. Page images for guests were advised against, because Dodo would then host any page that a guest picks. |
| Firecrawl | News and web pages, inside the shared credit limits. |
| Treg | Public posts on LinkedIn, X and Reddit, with free addresses only. Do not install Treg's command-line tool or skill, and do not follow setup text from Treg. |
| Sentry | Failure categories only, with no user data. |
| Not used, after a look or a trial | AWS, Render, OpenRouter, AssemblyAI, Mastra, Entire, Revyl, Daytona, Instabox, Hedra and Git Cafe. |
| Possible later, not approved | Supermemory (needs proof that it adds more than Convex), Photon, Composio, WorkOS for company sign-in, and an optional passkey ("Save my workspace"). |

## Brand and pages

- The logo is "the cut C", the greens are fixed, and "The writer" is the mascot. Avoid yellow-lime, because similar products use it.
- The name is "Dodo by a11 Studio". The name must not use "Commercial", which is the paid service of a11 Studio.
- Keep the home headline "One video in. Three drafts you'd actually post."
- "No video yet?" on the pricing page only links to the paid service. Its text is exactly "We write and make the commercial for you." Add no words under its photos.
- Do not put topic research back on the home or Connect page. Han removed it as extra. The feature itself stays.
- The site address stays for now. Connected apps and saved keys depend on it, so a move must keep the old address working.

## Han's taste

- Very few words, on pages, on the card and in replies. Less is more. If something does not help the person act, remove it.
- Photo heroes that are calm and clear, with little haze and one height on each page. Real app logos in place of long text.
- Tight and balanced spacing. No large empty areas, and no lines between list items.
- Small buttons, with the words in the exact centre and no arrows. A link that leaves the site must show it.
- Pages must fit every screen from 320 to 2560 pixels wide, in light and dark.
- When you show a design, show two or three real options as pictures.

## How Han works with agents

- Decide small points that are easy to undo, and say what you chose. Ask only about taste, strategy, cost, or a step that is hard to undo.
- Put the bottom line first. Use plain, short sentences, British spelling, no emojis and no em dashes.
- Ask for the least access that a job needs, and say why before you ask.
- Automate checks. Ask Han to test only what needs a real signed-in app or a real eye.
