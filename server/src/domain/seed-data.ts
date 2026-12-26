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
    name: "a11 Studio — Story Commercials",
    domain: "https://commercial.a11studio.pro",
    founderName: "Han",
    location: "Singapore",
    tagline: PRODUCT_TAGLINE,
    coreThesis: "Your product is not the story. Your customer is.",
    toneTraits: [
      "Blunt and disarming honesty (admits studio is new, never pretends to be an agency)",
      "Proof before pitch (lead with what was made, then ask one simple question)",
      "Concrete price and time contrast ($50k / 6 weeks vs $490 / 48 hours)",
      "Spoken, conversational lines (write like you talk, short 1-2 line paragraphs)",
      "High standards against AI slop (personally reviews every frame, label, and word)",
    ],
    writingRules: [
      "Lead with a specific contrast, number, or real piece of work in the first line (under 140 chars for LinkedIn mobile fold).",
      "Write like you talk to one founder. Read aloud. Cut any word that sounds like a brochure or AI slop.",
      "Give the reason why behind claims: personally check product details, labels, writing, and frames before delivery.",
      "State constraints and limits bluntly: no shoot, no crew, no email threads, no ad management, link in reply on X.",
      "End with one low-friction ask: send your website and one line on what you sell, or ask whether they would actually run it.",
      "Put the real URL in the X reply, never in the main launch post. Zero hashtags on LinkedIn and X.",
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
      "One person writes, directs, and edits every commercial—no middleman.",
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
      "Brands pay 6 weeks and $50k to an ad agency for a 30-second commercial.\n\nWe do it in 48 hours, your website link + one line on what you sell.\n\nWe handle script writing, creative concept, and AI production.\n\nNo shoot, no crew, no email threads.",
      "I wanted to make something for your brand to lead with proof rather than send the usual cold sales pitch. Thought it would be more useful to show you what I could create.",
      "The studio is new, not going to pretend otherwise. But I take the work seriously and want to build something good with the brands I work with.",
      "Yes, I use AI. I do not produce AI slop looking garbage. Product details, packaging, labels, writing, dimensions, and branding all go through me before delivery.",
      "Built this to promote my own product, ended up turning it into another done-for-you business.",
      "Nothing to sign. Pause or cancel anytime with no cancellation fee before your next billing date. Full refund if unhappy with the first 4 ads delivered.",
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
        "Fits Han's calm, short-sentence storytelling voice—no hype or fake urgency.",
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
      "Make That Two: app stays off screen until 00:12",
      "Most software ads are 30 seconds of someone clicking a dashboard.",
      "Most software ads are 30 seconds of someone clicking a dashboard.\n\nI built a 15-second commercial for my own product, Papa., and kept the app off screen until 00:12.\n\nThe whole thing sits at a Minnesota diner counter. Two guys, coffee, one punch-in cut at 00:07. End card at 00:12.\n\nI do use AI video tools. I am picky about it though, so I check every frame, label, and line myself before anything ships. I am not sending out AI slop.\n\nAgency commercial: 6 weeks and $50k.\na11 Studio: 48 hours, $490 founding rate (first 5 spots, then $990). No shoot, no crew, no email threads.\n\nSend your website and one line on what you sell. Script agreed before you pay.",
      ["https://commercial.a11studio.pro"],
      [],
      "in_review",
    ),
    makeDraft(
      "draft-seed-x-1",
      "x_company",
      "Make That Two: 6 weeks and $50k vs two days",
      "Brands pay 6 weeks and $50k for a 30-second ad.",
      "Brands pay 6 weeks and $50k for a 30-second ad.\n\nI made this 15s spot for Papa. in two days. Two guys at a diner counter. App stays off screen till 00:12.\n\nNo shoot, no crew, no email threads.\n\nWebsite + one line on what you sell. Link in reply.",
      [],
      [],
      "approved",
    ),
    makeDraft(
      "draft-seed-contra-1",
      "contra_community",
      "Make That Two: 15s launch ad for Papa.",
      "15s launch ad I made for my own product, Papa. (heypapa.pro).",
      "15s launch ad I made for my own product, Papa. (heypapa.pro).\n\nI wanted to lead with proof instead of a cold pitch. Static ad tools all look the same in screen recordings, so I kept the app off screen until 00:12 and set the spot at a Minnesota diner counter instead.\n\nCut: wide diner shot (00:00 to 00:06), punch-in at 00:07, end card at 00:12. Exported 16:9, 1920x1080, 24fps with Remotion and AI video tools, checked frame by frame before export.\n\nI am a software engineer who moved into writing and ads. The studio is new, not going to pretend otherwise.\n\nOne 30s ad or two 15s spots: $490 founding rate (first 5 projects, then $990). No shoot, no crew, no email threads.",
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
