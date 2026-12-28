# How Cutroom writes drafts

Cutroom does not call a language model. The person's own Claude or ChatGPT writes each draft. Cutroom controls the quality in three places:

1. The Gemini prompt collects the raw material: strong lines, exact facts, the reader and what changes.
2. `COPY_GUIDE` in `server/src/domain/copy-craft.ts` tells the assistant how to write. `get_brand_voice` returns it just before the assistant writes.
3. `checkCopy` in the same file warns about weak openings, machine-writing patterns, and numbers or quotes that the video does not support. `sameTextWarnings` warns when two channels get almost the same post for one video (hosted version only). These are warnings. They never block a save, and they do not find every false claim.

The saved brand voice leads. The rules on truth always apply.

## Sources (read 27 December 2026)

| Rule | Source |
| --- | --- |
| Write many openings and choose one. Ogilvy never wrote fewer than 16 headlines for one advertisement. | [Ogilvy, *Confessions of an Advertising Man*, chapter VI](https://www.campaignlive.co.uk/article/excerpt-confessions-advertising-man/996114) |
| The opening must make sense alone. Five times as many people read the headline as the body. Avoid "blind" headlines and puns. | Ogilvy, same chapter |
| Benefit first, then news, then curiosity. Curiosity alone usually fails. The first paragraph is short and continues the headline. | [Caples, *Tested Advertising Methods*](https://archive.org/details/tested-advertising-methods) |
| The headline picks out the right reader. Exact facts are believed and general claims are not. | [Hopkins, *Scientific Advertising*, chapters 5 and 7](https://www.scientificadvertising.com/ScientificAdvertising.pdf) |
| Match the opening to what the reader already knows. | Schwartz, *Breakthrough Advertising*, from a [secondary summary](https://usegavel.com/eugene-schwartz/five-levels-of-awareness); the book itself was not read |
| Short, common words. Cut. | [Orwell](https://www.orwellfoundation.com/the-orwell-foundation/orwell/essays-and-other-works/politics-and-the-english-language), [Graham](https://paulgraham.com/simply.html) |
| Simple headlines win more clicks in over 30,000 field tests. The effect is small. | [Science Advances, 2024](https://www.science.org/doi/10.1126/sciadv.adn2555) |
| Be specific, but leave something to learn. A middle level of detail worked best in 8,977 tests. | [Scientific Reports, 2025](https://www.nature.com/articles/s41598-024-81575-9) |
| On LinkedIn, question openings did worse than statements or news. | [Thoth](https://thoth.in/resources/linkedin-company-page-study), [LigoSocial](https://ligosocial.com/research/what-to-post-on-linkedin-company-page), [traxy](https://traxy.ai/blog/linkedin-hooks-study), 2026 |
| LinkedIn reduces engagement bait such as "comment to agree". | [LinkedIn, March 2026](https://news.linkedin.com/2026/ImprovingTheFeed) |
| On X, the ranking code scores predicted replies, quotes and shares. | [xai-org/x-algorithm](https://github.com/xai-org/x-algorithm) |
| On Contra, teach something, use a few exact tags, and add finished work to the profile. Case studies go from goal to process to result. | [Contra: posts](https://help.contra.com/en/articles/12581177-how-to-create-a-great-post-on-contra), [Contra: case studies](https://help.contra.com/en/articles/11656127-how-to-optimize-your-case-studies-on-contra) |
| Patterns of machine writing. | [Wikipedia: Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) |

## Where the sources disagree

- **Negative words.** They raised clicks on news headlines by 2.3% for each word ([Nature Human Behaviour, 2023](https://www.nature.com/articles/s41562-023-01538-4)). They went with lower engagement on LinkedIn (traxy), and Ogilvy and Caples advise against them. Cutroom allows a real problem from the video and refuses invented alarm.
- **Hype words.** Ogilvy liked "amazing" and "revolutionary". Cutroom's voice rules ban them.
- **LinkedIn length.** Two studies favour about 900 to 2,000 characters. Cutroom prefers shorter posts, so the guide asks for 80 to 120 words (about 500 to 700 characters). That is a choice of taste, not a finding. A brand voice or a user can ask for more.
- **Contra length.** We found no study. The guide asks for 40 to 60 words, by the same choice.

The LinkedIn studies come from companies that sell LinkedIn tools. They show links, not causes. No study here measured Cutroom's own drafts.
