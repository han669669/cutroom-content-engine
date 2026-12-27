import type {
  ContentDraft,
  CutroomDatabase,
  SkillPlaybook,
  VoiceProfile,
} from "./types.js";
import { validateChannelDraft } from "./channels.js";
import { lintBrandVoice } from "./voice-linter.js";

export const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";
export const PRODUCT_TAGLINE = "Cutroom, your written content that made the cut.";

export function buildSeedVoiceProfile(now = new Date().toISOString()): VoiceProfile {
  return {
    id: `voice-${DEFAULT_BUSINESS_ID}`,
    businessId: DEFAULT_BUSINESS_ID,
    slug: "commercial-a11studio-pro",
    name: "a11 Studio Story Commercials",
    domain: "https://commercial.a11studio.pro",
    founderName: "Han",
    location: "Singapore",
    tagline: PRODUCT_TAGLINE,
    coreThesis: "Your product is not the story. Your customer is.",
    toneTraits: [
      "Idea-led storytelling over shot lists or specs",
      "Shows taste and restraint (leaves room for the reader to picture the scene)",
      "Direct, honest tone with no hype or buzzwords",
      "Leads with tension or a sharp creative observation",
      "High manual QC bar against low-effort AI output",
    ],
    writingRules: [
      "Extract the single strongest idea, tension, or creative decision from the video and its transcript. Never summarize chronologically.",
      "Do not dump timestamps, resolution, frame rate, or shot-by-shot camera logs into social posts. Readers care about the idea, not the export dialog.",
      "Show, do not over-explain: pick one vivid human detail and let the reader fill in the rest.",
      "Open with a line that creates real tension or curiosity before LinkedIn's mobile fold (under 140 chars).",
      "Close with a natural human question or clean single-sentence invitation, never 'Agree?' or hashtag soup.",
      "Zero hashtags on LinkedIn and X. Zero em dashes. Never copy private notes verbatim.",
    ],
    bannedCliches: [
      "game-changer",
      "revolutionary",
      "unlock your potential",
      "supercharge",
      "synergy",
      "leverage",
      "disruptive",
      "delve",
      "in today's fast-paced world",
      "buckle up",
      "10x your",
    ],
    prohibitedVerticals: [
      "scam",
      "scams",
      "vape",
      "vapes",
      "vaping",
      "gambling",
      "casino",
      "prediction market",
      "prediction markets",
      "sportsbook",
      "tobacco",
    ],
    maxAvgSentenceWords: 14,
    proofPoints: [
      "Just a Photo (30s commercial built for Han's own startup Papa. at heypapa.pro)",
      "This Just In (15s: radio host reads an advert photo like breaking news)",
      "Portrait Day (15s: tape a cinnamon roll to the camera to make firefighters smile)",
      "Make That Two (15s: same breakfast for 41 years, then a new jam)",
      "One person writes, directs, and edits every commercial, no middleman.",
    ],
    offers: [
      {
        name: "One commercial",
        price: "$490 one-time (founding price for 5 projects, then $990)",
        summary: "One 30s commercial or two 15s spots, 16:9, script agreed before payment, 1 revision, free caption/edit changes.",
        ctaUrl: "https://contra.com/s/gg2eeORl-one-commercial-in-about-48-hours",
      },
      {
        name: "Monthly commercials",
        price: "$1,800/month",
        summary: "Four 30s commercials or eight 15s spots in any mix, 16:9, 1 revision each.",
        ctaUrl: "https://contra.com/s/2UNFXmOo-monthly-commercials",
      },
      {
        name: "Commercials and static ads",
        price: "$2,800/month",
        summary: "Everything in Monthly commercials plus 16 static ads/month (4/week) and ad copy.",
        ctaUrl: "https://contra.com/s/PllbrU7F-monthly-commercials-and-static-ads",
      },
    ],
    examplePosts: [
      "People skip feature tours. They stay for a scene.",
      "If your product looks boring on a screen, stop starting your ads on the dashboard.",
      "Use AI tools for production, then edit by hand until every line and frame earns its spot.",
    ],
    updatedAt: now,
  };
}

export function buildSeedSkills(now = new Date().toISOString()): SkillPlaybook[] {
  return [
    {
      id: "taste_clipping",
      businessId: DEFAULT_BUSINESS_ID,
      title: "Taste & Clipping Skill",
      version: 1,
      summary: "Turns 10 reference videos into a repeatable clip-finding checklist tailored to a11 Studio's story-first voice.",
      checklist: [
        "First 3 seconds open mid-thought on a contrarian take, concrete moment, or sharp question.",
        "Makes complete sense on its own with zero prior context from the full recording.",
        "Shows the customer tension before naming any tool, feature, or price.",
        "Has a single clear turn or reframe that rewards watching to the end.",
        "Fits Han's calm, short-sentence storytelling voice, no hype or fake urgency.",
      ],
      instructions:
        "Analyse up to 10 reference videos. Extract what the first 3 seconds share, why each clip stands alone, and why viewers kept watching. Translate those mechanics into editing principles for commercial.a11studio.pro, then apply the checklist to find the best moments in raw recordings.",
      learnings: [
        "Baseline: lead with the human moment (breakfast, radio booth, cinnamon roll) before mentioning the product.",
      ],
      updatedAt: now,
    },
    {
      id: "edit",
      businessId: DEFAULT_BUSINESS_ID,
      title: "Edit & Self-Check Skill",
      version: 1,
      summary: "Vertical 9:16 edit decision checklist plus deterministic QA for hooks, fillers, pauses, captions, and sync.",
      checklist: [
        "Trim everything before the strong verbal hook in the first 3 seconds.",
        "Remove filler words ('um', 'uh', 'er') from cleaned captions while preserving intentional landing pauses (>=800ms after a reframe).",
        "Crop subject to centre in 9:16 vertical framing from the wide shot.",
        "Add simple, high-contrast captions synced cleanly to speech.",
        "Top text hook must be 5 words or fewer and tell a stranger what the clip is about.",
        "Run self-check: fix deterministic errors automatically, flag cut-off words, audio sync drift >80ms, or ambiguous phrasing with reasons.",
      ],
      instructions:
        "Cut each moment into a vertical 9:16 clip. Verify every automated rule and fix mechanical caption/filler problems immediately. Never hide an unfixable defect: flag it explicitly with the reason so Han reviews only real issues.",
      learnings: [],
      updatedAt: now,
    },
    {
      id: "morning_routine",
      businessId: DEFAULT_BUSINESS_ID,
      title: "Morning Routine (Content Engine Skill)",
      version: 1,
      summary: "Daily check of Cutroom ingest queue, QA readiness, and manual posting kits ready for today.",
      checklist: [
        "Check Cutroom ingest queue for newly added recordings, notes, or links.",
        "Run Taste & Clipping checklist on each new recording.",
        "Run Edit & Self-Check QA on each candidate clip.",
        "Confirm human approval, then generate manual copy-ready posting kits for LinkedIn Company, X Company, and Contra Community.",
        "Record a concise daily report in Cutroom's outbox.",
      ],
      instructions:
        "Every morning, check pending media, prepare clips and channel drafts in Han's voice, ready manual posting kits for approved items, and save a daily summary.",
      learnings: [],
      updatedAt: now,
    },
  ];
}

export function buildSeedDatabase(now = new Date().toISOString()): CutroomDatabase {
  const voice = buildSeedVoiceProfile(now);
  const skills = buildSeedSkills(now);
  const makeDraft = (
    id: string,
    channel: ContentDraft["channel"],
    title: string,
    topHook: string,
    body: string,
    urls: string[],
    tags: string[],
    status: ContentDraft["status"],
    extra: Partial<ContentDraft> = {},
  ): ContentDraft => ({
    id,
    businessId: DEFAULT_BUSINESS_ID,
    channel,
    title,
    topHook,
    body,
    urls,
    tags,
    status,
    voiceLint: lintBrandVoice(`${topHook}\n\n${body}`, voice),
    channelValidation: validateChannelDraft({ channel, body, urls, tags }),
    createdAt: now,
    updatedAt: now,
    ...extra,
  });

  const drafts: ContentDraft[] = [
    makeDraft(
      "draft-seed-linkedin-1",
      "linkedin_company",
      "Make That Two: the photo of the jam",
      "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.",
      "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.\n\nI made that scene into a 15-second ad for Papa., my ad-photo tool.\n\nTwo regulars sit at a diner counter. One orders the usual, then adds the wild blueberry jam. He gives his reason in four words: \"I saw the photograph.\"\n\nHis friend says, \"Make that two.\"\n\nThe safe version was a screen recording of the app. I left the app out. The name appears only in the last three seconds, beside one line: \"One really good photo.\"\n\nThat has a cost. You can watch the whole ad and still not know how Papa. works. What you do see is what a good photo is for. A man changes his order after 41 years, and the man beside him copies it.\n\nI would try the same test on any product that looks dull on a screen. Find the moment when somebody does something different because of it. Film that moment first, and let the features wait for the website.",
      ["https://commercial.a11studio.pro"],
      [],
      "in_review",
    ),
    makeDraft(
      "draft-seed-x-1",
      "x_company",
      "Make That Two: four words",
      "The only sales pitch in my ad for Papa. is four words: \"I saw the photograph.\"",
      "The only sales pitch in my ad for Papa. is four words: \"I saw the photograph.\"\n\nA man has ordered the same breakfast for 41 years. Today he adds the jam. That is his reason.\n\nHis friend says, \"Make that two.\"\n\nPapa. is an ad-photo tool. The app never appears.",
      [],
      [],
      "approved",
    ),
    makeDraft(
      "draft-seed-contra-1",
      "contra_community",
      "Make That Two: 15s commercial for Papa.",
      "I made a 15-second ad for an app and left the app out.",
      "I made a 15-second ad for an app and left the app out.\n\nThe goal was to explain Papa., an ad-photo tool, without another screen recording. The obvious route was to open on the dashboard. I wrote a scene in a small-town diner.\n\nA man has ordered the same breakfast for 41 years. He sees a photo of the jam and adds it. His friend says, \"Make that two.\" The name and one line, \"One really good photo,\" come in the last three seconds.\n\nOne thing you can use: before you list any features, write down what a customer does differently because of the product. Start the script there.\n\nI wrote, directed and edited it alone, with AI video tools and a manual edit.\n\nI make story-led commercials for brands. The first five projects are $490 each, for one 30-second spot or two 15-second spots. After that, the price is $990.",
      ["https://contra.com/s/gg2eeORl-one-commercial-in-about-48-hours"],
      ["VideoProduction", "Commercials", "AIVideo", "Storytelling"],
      "in_review",
      { addWorkToProfile: true },
    ),
  ];

  return {
    voiceProfiles: [voice],
    skills,
    mediaItems: [],
    clips: [],
    drafts,
    publishLogs: [],
    notifications: [],
    agentRuns: [],
  };
}
