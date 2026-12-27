// Facts about the public site for people, search engines and AI assistants.
// The pricing page, its structured data and /llms.txt all read this file, so they cannot disagree.

const PRODUCTION_URL = "https://colorless-dodo-671.convex.site";
export const GITHUB_URL = "https://github.com/han669669/cutroom-content-engine";
const STUDIO_URL = "https://commercial.a11studio.pro";

export function siteUrl(path = "/"): string {
  return (process.env.CONVEX_SITE_URL ?? PRODUCTION_URL) + path;
}

export const WHAT_IT_IS =
  "Cutroom is a free MCP server that turns one video into a LinkedIn post, an X post and a Contra post in your own voice. It works inside Claude, ChatGPT or Grok Build.";
export const WHO_IT_IS_FOR =
  "It is for solo creators, founders and small studios who make videos and also have to write the posts.";

export interface PricingLimits {
  dayMb: number;
  totalMb: number;
  allDayMb: number;
  allTotalMb: number;
  writesPerMinute: number;
  dayPages: number;
  allDayPages: number;
  allMonthPages: number;
}

/** The answers are trusted HTML, written here. */
export interface Question {
  q: string;
  a: string;
}

const SETTINGS_LINK = `<a href="/connect/settings">workspace settings</a>`;

export const DRAFT_QUESTIONS: Question[] = [
  {
    q: "Will the drafts sound like me?",
    a: "They start from your own writing. You paste 3 to 5 things you wrote, and Cutroom saves your sentence style, the words you use and the words you avoid. Every draft follows those rules. Read each draft, because an assistant can still miss your tone.",
  },
  {
    q: "How much rewriting is left for me?",
    a: "You read three drafts, one for each channel. If something is wrong, you ask for a change in the chat and the draft updates in the same place. You do not have to fill an empty page.",
  },
  {
    q: "Can it make up numbers or quotes?",
    a: "Cutroom tells your assistant to use only facts from your video, your answers and your brand voice. It also warns about numbers that it cannot find there. AI can still make mistakes, so check names, numbers and quotes before you post.",
  },
  {
    q: "Why not paste a transcript into Claude or ChatGPT?",
    a: "You can. Cutroom saves you the repeated work: your voice stays saved, Gemini looks at the picture as well as the words, and each channel gets its own draft. A transcript alone misses everything that nobody says out loud.",
  },
  {
    q: "How long can my video be?",
    a: `Your Gemini plan decides. Google allows 5 minutes of uploaded video without a paid plan and 1 hour with Google AI Pro or Ultra (<a href="https://support.google.com/gemini/answer/14903178" target="_blank" rel="noreferrer">Google's limits</a>, checked in December 2026).`,
  },
  {
    q: "Does Cutroom get my video file?",
    a: "No. You add the video to your own Gemini tab. Cutroom receives only the text that you paste back.",
  },
  {
    q: "Does it post for me?",
    a: "No. Cutroom never asks for your LinkedIn, X or Contra password. You copy each draft and post it yourself.",
  },
];

export const COST_QUESTIONS: Question[] = [
  {
    q: "Do I need another subscription?",
    a: "No. Cutroom costs $0 and works with the Free plan of Claude. ChatGPT needs custom MCP servers, which OpenAI lists for Business, Enterprise and Edu. Those apps keep their own usage limits.",
  },
  {
    q: "Can Cutroom charge me later?",
    a: "There is no paid plan today. Cutroom never asks for a payment card, so it has nothing to charge.",
  },
  {
    q: "Is there anything to cancel?",
    a: `No. To leave, delete everything from your ${SETTINGS_LINK}. You do not need to contact anyone.`,
  },
  {
    q: "What does Cutroom keep?",
    a: `Your brand voice, video notes, drafts and the names of the apps you connect, in a private workspace. A cookie in your browser holds the key. To stop abuse, Cutroom keeps a scrambled form of your network address for 24 hours. See the <a href="/subprocessors">services that handle your data</a>.`,
  },
  {
    q: "What if I lose my workspace key?",
    a: `Nobody can recover it, because Cutroom has no email address for you. Save a copy from your ${SETTINGS_LINK}.`,
  },
  {
    q: "Who makes Cutroom?",
    a: `<a href="${STUDIO_URL}">a11 Studio</a>, a small video studio in Singapore. The studio built it for its own posts. The code is public on <a href="${GITHUB_URL}">GitHub</a>.`,
  },
];

const plain = (html: string) => html.replace(/<[^>]+>/g, "");

function jsonLd(data: object): string {
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c")}</script>`;
}

export function appData(): string {
  return jsonLd({
    "@type": "SoftwareApplication",
    name: "Cutroom",
    url: siteUrl(),
    description: WHAT_IT_IS,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD", url: siteUrl("/pricing") },
    publisher: { "@type": "Organization", name: "a11 Studio", url: STUDIO_URL },
    sameAs: [GITHUB_URL],
  });
}

export function faqData(): string {
  return jsonLd({
    "@type": "FAQPage",
    mainEntity: [...DRAFT_QUESTIONS, ...COST_QUESTIONS].map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: plain(a) },
    })),
  });
}

export function renderRobots(): string {
  // Consent and settings pages send noindex. A crawler must be able to open a page to see that.
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl("/sitemap.xml")}\n`;
}

export function renderSitemap(): string {
  const urls = ["/", "/pricing", "/connect", "/subprocessors"].map((path) => `  <url><loc>${siteUrl(path)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

/** Follows the format on llmstxt.org. */
export function renderLlmsTxt(limits: PricingLimits): string {
  return `# Cutroom

> ${WHAT_IT_IS} No email, no account and no payment card.

${WHO_IT_IS_FOR} Made by a11 Studio, Singapore.

- Price: $0. There is no paid plan today.
- MCP address: ${siteUrl("/mcp")} (Streamable HTTP, OAuth 2.1 sign-in)
- Start: connect the address, approve once in the browser, then send "Set up Cutroom".
- Output: one LinkedIn draft, one X draft and one Contra draft for each video. The person copies and posts them. Cutroom never posts.
- The person needs Claude (any plan), ChatGPT (custom MCP servers, which OpenAI lists for Business, Enterprise and Edu) or Grok Build, and a Google account to open Gemini.
- Free limits for each workspace: ${limits.dayMb} MB of storage a day (about 70,000 English words for each MB, and each saved edit counts), ${limits.totalMb} MB in total, ${limits.writesPerMinute} changes a minute and ${limits.dayPages} web pages read a day. All free workspaces share ${limits.allDayPages} web pages a day and ${limits.allMonthPages} a month.

### How it works

1. Voice: paste 3 to 5 things you wrote. Cutroom saves your writing rules.
2. Video: run Cutroom's prompt with the video in your own Gemini tab, then paste the reply.
3. Drafts: three drafts appear on one card in the chat. Ask for changes, then copy and post.

### Questions and answers

${[...DRAFT_QUESTIONS, ...COST_QUESTIONS].map(({ q, a }) => `- **${q}** ${plain(a)}`).join("\n")}

## Pages

- [Home](${siteUrl()}): what Cutroom does, with a real video and its three drafts
- [Pricing and questions](${siteUrl("/pricing")}): why it is free, what you need, limits, privacy
- [Connect](${siteUrl("/connect")}): steps for Claude, ChatGPT, Claude Code and Grok Build
- [Sub-processors](${siteUrl("/subprocessors")}): the services that handle Cutroom data

## Source

- [GitHub repository](${GITHUB_URL}): code and technical documentation
`;
}
