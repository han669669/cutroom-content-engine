import { mutation } from "./_generated/server";

const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

export const seedCommercialA11 = mutation({
  args: {},
  handler: async (ctx) => {
    const now = new Date().toISOString();
    let voiceSeeded = false;
    let skillsSeeded = 0;
    let draftsSeeded = 0;

    const existingVoice = await ctx.db
      .query("voiceProfiles")
      .withIndex("by_businessId", (q) => q.eq("businessId", DEFAULT_BUSINESS_ID))
      .first();

    if (!existingVoice) {
      await ctx.db.insert("voiceProfiles", {
        businessId: DEFAULT_BUSINESS_ID,
        slug: DEFAULT_BUSINESS_ID,
        name: "a11 Studio — Story Commercials",
        domain: "https://commercial.a11studio.pro",
        founderName: "Han",
        location: "Singapore",
        tagline: "Cutroom, your written content that made the cut.",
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
      });
      voiceSeeded = true;
    }

    const seedSkills: Array<{
      skillId: "taste_clipping" | "edit" | "morning_routine";
      title: string;
      summary: string;
      checklist: string[];
      instructions: string;
      learnings: string[];
    }> = [
      {
        skillId: "taste_clipping",
        title: "Taste & Clipping Skill",
        summary: "Turns reference videos into a repeatable clip-finding checklist tailored to a11 Studio's story-first voice.",
        checklist: [
          "First 3 seconds open mid-thought on a contrarian take, concrete moment, or sharp question.",
          "Makes complete sense on its own with zero prior context from the full recording.",
          "Shows the customer tension before naming any tool, feature, or price.",
          "Has a single clear turn or reframe that rewards watching to the end.",
          "Fits Han's calm, short-sentence storytelling voice—no hype or fake urgency.",
        ],
        instructions:
          "Analyse reference videos. Extract what the first 3 seconds share, why each clip stands alone, and why viewers kept watching. Translate those mechanics into editing principles for commercial.a11studio.pro.",
        learnings: [
          "Baseline: lead with the human moment (breakfast, radio booth, cinnamon roll) before mentioning the product.",
        ],
      },
      {
        skillId: "edit",
        title: "Edit & Self-Check Skill",
        summary: "Vertical 9:16 edit decision checklist plus deterministic QA for hooks, fillers, pauses, captions, and sync.",
        checklist: [
          "Trim everything before the strong verbal hook in the first 3 seconds.",
          "Remove filler words ('um', 'uh', 'er') while preserving intentional landing pauses (>=800ms after a reframe).",
          "Crop subject to centre in 9:16 vertical framing from the wide shot.",
          "Add simple, high-contrast captions synced cleanly to speech.",
          "Top text hook must be 5 words or fewer and tell a stranger what the clip is about.",
          "Run self-check: fix deterministic errors automatically, flag cut-off words or sync drift >80ms with reasons.",
        ],
        instructions:
          "Cut each moment into a vertical 9:16 clip. Verify every automated rule and flag anything unfixable with the exact reason.",
        learnings: [],
      },
      {
        skillId: "morning_routine",
        title: "Morning Routine (Content Engine Skill)",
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
      },
    ];

    for (const skill of seedSkills) {
      const existing = await ctx.db
        .query("tasteSkills")
        .withIndex("by_business_skill", (q) =>
          q.eq("businessId", DEFAULT_BUSINESS_ID).eq("skillId", skill.skillId),
        )
        .first();
      if (!existing) {
        await ctx.db.insert("tasteSkills", {
          ...skill,
          businessId: DEFAULT_BUSINESS_ID,
          version: 1,
          updatedAt: now,
        });
        skillsSeeded += 1;
      }
    }

    const seedDrafts: Array<{
      externalId: string;
      channel: "linkedin_company" | "x_company" | "contra_community";
      title: string;
      topHook: string;
      body: string;
      urls: string[];
      tags: string[];
      addWorkToProfile?: boolean;
      status: "in_review" | "approved";
    }> = [
      {
        externalId: "draft-seed-linkedin-1",
        channel: "linkedin_company",
        title: "Make That Two: app stays off screen until 00:12",
        topHook: "Most software ads are 30 seconds of someone clicking a dashboard.",
        body: "Most software ads are 30 seconds of someone clicking a dashboard.\n\nI built a 15-second commercial for my own product, Papa., and kept the app off screen until 00:12.\n\nThe whole thing sits at a Minnesota diner counter. Two guys, coffee, one punch-in cut at 00:07. End card at 00:12.\n\nI do use AI video tools. I am picky about it though, so I check every frame, label, and line myself before anything ships. I am not sending out AI slop.\n\nAgency commercial: 6 weeks and $50k.\na11 Studio: 48 hours, $490 founding rate (first 5 spots, then $990). No shoot, no crew, no email threads.\n\nSend your website and one line on what you sell. Script agreed before you pay.",
        urls: ["https://commercial.a11studio.pro"],
        tags: [],
        status: "in_review",
      },
      {
        externalId: "draft-seed-x-1",
        channel: "x_company",
        title: "Make That Two: 6 weeks and $50k vs two days",
        topHook: "Brands pay 6 weeks and $50k for a 30-second ad.",
        body: "Brands pay 6 weeks and $50k for a 30-second ad.\n\nI made this 15s spot for Papa. in two days. Two guys at a diner counter. App stays off screen till 00:12.\n\nNo shoot, no crew, no email threads.\n\nWebsite + one line on what you sell. Link in reply.",
        urls: [],
        tags: [],
        status: "approved",
      },
      {
        externalId: "draft-seed-contra-1",
        channel: "contra_community",
        title: "Make That Two: 15s launch ad for Papa.",
        topHook: "15s launch ad I made for my own product, Papa. (heypapa.pro).",
        body: "15s launch ad I made for my own product, Papa. (heypapa.pro).\n\nI wanted to lead with proof instead of a cold pitch. Static ad tools all look the same in screen recordings, so I kept the app off screen until 00:12 and set the spot at a Minnesota diner counter instead.\n\nCut: wide diner shot (00:00 to 00:06), punch-in at 00:07, end card at 00:12. Exported 16:9, 1920x1080, 24fps with Remotion and AI video tools, checked frame by frame before export.\n\nI am a software engineer who moved into writing and ads. The studio is new, not going to pretend otherwise.\n\nOne 30s ad or two 15s spots: $490 founding rate (first 5 projects, then $990). No shoot, no crew, no email threads.",
        urls: ["https://contra.com/s/gg2eeORl-one-commercial-in-about-48-hours"],
        tags: ["VideoProduction", "Commercials", "AIVideo", "Storytelling"],
        addWorkToProfile: true,
        status: "in_review",
      },
    ];

    for (const draft of seedDrafts) {
      const existing = await ctx.db
        .query("drafts")
        .withIndex("by_externalId", (q) => q.eq("externalId", draft.externalId))
        .first();
      if (!existing) {
        await ctx.db.insert("drafts", {
          ...draft,
          businessId: DEFAULT_BUSINESS_ID,
          voiceLintJson: JSON.stringify({ score: 100, avgSentenceWords: 9.2, warnings: [], violations: [], passed: true }),
          channelValidationJson: JSON.stringify({
            channel: draft.channel,
            charCount: draft.body.length,
            charLimit: draft.channel === "x_company" ? 280 : draft.channel === "linkedin_company" ? 3000 : 2000,
            hasUrl: draft.urls.length > 0,
            warnings: [],
            violations: [],
            passed: true,
          }),
          createdAt: now,
          updatedAt: now,
        });
        draftsSeeded += 1;
      }
    }

    return {
      seeded: voiceSeeded || skillsSeeded > 0 || draftsSeeded > 0,
      voiceSeeded,
      skillsSeeded,
      draftsSeeded,
      businessId: DEFAULT_BUSINESS_ID,
    };
  },
});

export const refreshSeedDrafts = mutation({
  args: {},
  handler: async (ctx) => {
    const now = new Date().toISOString();
    const voice = await ctx.db
      .query("voiceProfiles")
      .withIndex("by_businessId", (q) => q.eq("businessId", DEFAULT_BUSINESS_ID))
      .first();
    let voiceUpdated = false;
    if (voice) {
      await ctx.db.patch(voice._id, {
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
        examplePosts: [
          "Brands pay 6 weeks and $50k to an ad agency for a 30-second commercial.\n\nWe do it in 48 hours, your website link + one line on what you sell.\n\nWe handle script writing, creative concept, and AI production.\n\nNo shoot, no crew, no email threads.",
          "I wanted to make something for your brand to lead with proof rather than send the usual cold sales pitch. Thought it would be more useful to show you what I could create.",
          "The studio is new, not going to pretend otherwise. But I take the work seriously and want to build something good with the brands I work with.",
          "Yes, I use AI. I do not produce AI slop looking garbage. Product details, packaging, labels, writing, dimensions, and branding all go through me before delivery.",
          "Built this to promote my own product, ended up turning it into another done-for-you business.",
          "Nothing to sign. Pause or cancel anytime with no cancellation fee before your next billing date. Full refund if unhappy with the first 4 ads delivered.",
        ],
        updatedAt: now,
      });
      voiceUpdated = true;
    }

    const updates = [
      {
        externalId: "draft-seed-linkedin-1",
        title: "Make That Two: app stays off screen until 00:12",
        topHook: "Most software ads are 30 seconds of someone clicking a dashboard.",
        body: "Most software ads are 30 seconds of someone clicking a dashboard.\n\nI built a 15-second commercial for my own product, Papa., and kept the app off screen until 00:12.\n\nThe whole thing sits at a Minnesota diner counter. Two guys, coffee, one punch-in cut at 00:07. End card at 00:12.\n\nI do use AI video tools. I am picky about it though, so I check every frame, label, and line myself before anything ships. I am not sending out AI slop.\n\nAgency commercial: 6 weeks and $50k.\na11 Studio: 48 hours, $490 founding rate (first 5 spots, then $990). No shoot, no crew, no email threads.\n\nSend your website and one line on what you sell. Script agreed before you pay.",
        tags: [] as string[],
      },
      {
        externalId: "draft-seed-x-1",
        title: "Make That Two: 6 weeks and $50k vs two days",
        topHook: "Brands pay 6 weeks and $50k for a 30-second ad.",
        body: "Brands pay 6 weeks and $50k for a 30-second ad.\n\nI made this 15s spot for Papa. in two days. Two guys at a diner counter. App stays off screen till 00:12.\n\nNo shoot, no crew, no email threads.\n\nWebsite + one line on what you sell. Link in reply.",
        tags: [] as string[],
      },
      {
        externalId: "draft-seed-contra-1",
        title: "Make That Two: 15s launch ad for Papa.",
        topHook: "15s launch ad I made for my own product, Papa. (heypapa.pro).",
        body: "15s launch ad I made for my own product, Papa. (heypapa.pro).\n\nI wanted to lead with proof instead of a cold pitch. Static ad tools all look the same in screen recordings, so I kept the app off screen until 00:12 and set the spot at a Minnesota diner counter instead.\n\nCut: wide diner shot (00:00 to 00:06), punch-in at 00:07, end card at 00:12. Exported 16:9, 1920x1080, 24fps with Remotion and AI video tools, checked frame by frame before export.\n\nI am a software engineer who moved into writing and ads. The studio is new, not going to pretend otherwise.\n\nOne 30s ad or two 15s spots: $490 founding rate (first 5 projects, then $990). No shoot, no crew, no email threads.",
        tags: ["VideoProduction", "Commercials", "AIVideo", "Storytelling"],
      },
    ];
    let updated = 0;
    for (const item of updates) {
      const existing = await ctx.db
        .query("drafts")
        .withIndex("by_externalId", (q) => q.eq("externalId", item.externalId))
        .first();
      if (existing) {
        await ctx.db.patch(existing._id, {
          title: item.title,
          topHook: item.topHook,
          body: item.body,
          tags: item.tags,
          updatedAt: now,
        });
        updated += 1;
      }
    }
    return { updated, voiceUpdated };
  },
});
