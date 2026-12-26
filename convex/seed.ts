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
          "Direct and calm",
          "Short, punchy sentences",
          "Concrete human moments before product details",
          "Founder-to-founder honesty",
          "Zero middleman energy",
        ],
        writingRules: [
          "Lead with a relatable customer moment or a sharp contrarian truth in the first line.",
          "Keep sentences short. One idea per sentence.",
          "Put the product or offer last—like the 3-second end card of a 30-second commercial.",
          "Name real constraints honestly (AI-generated footage, 48-hour clock after script + files + payment, 16:9 720p default, $100 vertical re-edit).",
          "End with one low-friction invitation (send your website, worst case you leave with an idea).",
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
          "Most launch videos show a chat box.\nShow what changes for the person who uses it.\nYour product gets the last 3 seconds.",
          "Two firefighters. One camera. Zero smiles.\nTape a cinnamon roll to the lens.\nNow you have a 15-second ad people remember.",
          "Send your website.\nWorst case, you leave with an idea for your next ad.",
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
        title: "Make That Two: keeping the app off screen until 00:12",
        topHook: "I built a 15-second ad for Papa. and kept the app off screen until 00:12.",
        body: "I built a 15-second ad for Papa. and kept the app off screen until 00:12.\n\nStatic ad tools look identical in screen recordings. So the whole spot sits at a Minnesota diner counter: one symmetrical wide shot, one guy talking while his friend stirs coffee, and one punch-in cut at 00:07.\n\nThree seconds is plenty for a logo and a URL. Spend the other twelve giving people a scene they might watch twice.\n\nWritten, directed, and edited solo in Singapore. Script agreed before payment. $490 founding rate.",
        urls: ["https://commercial.a11studio.pro"],
        tags: [],
        status: "in_review",
      },
      {
        externalId: "draft-seed-x-1",
        channel: "x_company",
        title: "Make That Two: diner shot",
        topHook: "Two guys at a diner counter for 12 seconds of a software ad.",
        body: "Put two guys at a Minnesota diner counter for the first 12 seconds of a software ad.\n\nNo screen recording. One punch-in at 00:07. End card at 00:12.\n\nProduct only needs three seconds if the scene holds.",
        urls: [],
        tags: [],
        status: "approved",
      },
      {
        externalId: "draft-seed-contra-1",
        channel: "contra_community",
        title: "Make That Two: 15s spot for Papa.",
        topHook: "15s launch spot for Papa. (heypapa.pro).",
        body: "15s launch spot for Papa. (heypapa.pro).\n\nBrief: explain an ad-photo tool without recording a browser walkthrough.\n\nCut: symmetrical wide shot at a Minnesota diner counter (00:00 to 00:06), punch-in cut at 00:07, end card at 00:12. Exported 16:9, 1920x1080, 24fps with Remotion and AI video tools.\n\nSolo writer, director, and editor in Singapore. Script agreed before payment.",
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
    const updates = [
      {
        externalId: "draft-seed-linkedin-1",
        title: "Make That Two: keeping the app off screen until 00:12",
        topHook: "I built a 15-second ad for Papa. and kept the app off screen until 00:12.",
        body: "I built a 15-second ad for Papa. and kept the app off screen until 00:12.\n\nStatic ad tools look identical in screen recordings. So the whole spot sits at a Minnesota diner counter: one symmetrical wide shot, one guy talking while his friend stirs coffee, and one punch-in cut at 00:07.\n\nThree seconds is plenty for a logo and a URL. Spend the other twelve giving people a scene they might watch twice.\n\nWritten, directed, and edited solo in Singapore. Script agreed before payment. $490 founding rate.",
        tags: [] as string[],
      },
      {
        externalId: "draft-seed-x-1",
        title: "Make That Two: diner shot",
        topHook: "Two guys at a diner counter for 12 seconds of a software ad.",
        body: "Put two guys at a Minnesota diner counter for the first 12 seconds of a software ad.\n\nNo screen recording. One punch-in at 00:07. End card at 00:12.\n\nProduct only needs three seconds if the scene holds.",
        tags: [] as string[],
      },
      {
        externalId: "draft-seed-contra-1",
        title: "Make That Two: 15s spot for Papa.",
        topHook: "15s launch spot for Papa. (heypapa.pro).",
        body: "15s launch spot for Papa. (heypapa.pro).\n\nBrief: explain an ad-photo tool without recording a browser walkthrough.\n\nCut: symmetrical wide shot at a Minnesota diner counter (00:00 to 00:06), punch-in cut at 00:07, end card at 00:12. Exported 16:9, 1920x1080, 24fps with Remotion and AI video tools.\n\nSolo writer, director, and editor in Singapore. Script agreed before payment.",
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
    return { updated };
  },
});
