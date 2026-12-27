import { internalMutation } from "./_generated/server";

const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

export const seedCommercialA11 = internalMutation({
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
        name: "a11 Studio Story Commercials",
        domain: "https://commercial.a11studio.pro",
        founderName: "Han",
        location: "Singapore",
        tagline: "Cutroom, your written content that made the cut.",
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
          "Fits Han's calm, short-sentence storytelling voice, no hype or fake urgency.",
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
        title: "Make That Two: the photo of the jam",
        topHook: "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.",
        body: "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.\n\nI made that scene into a 15-second ad for Papa., my ad-photo tool.\n\nTwo regulars sit at a diner counter. One orders the usual, then adds the wild blueberry jam. He gives his reason in four words: \"I saw the photograph.\"\n\nHis friend says, \"Make that two.\"\n\nThe safe version was a screen recording of the app. I left the app out. The name appears only in the last three seconds, beside one line: \"One really good photo.\"\n\nThat has a cost. You can watch the whole ad and still not know how Papa. works. What you do see is what a good photo is for. A man changes his order after 41 years, and the man beside him copies it.\n\nI would try the same test on any product that looks dull on a screen. Find the moment when somebody does something different because of it. Film that moment first, and let the features wait for the website.",
        urls: ["https://commercial.a11studio.pro"],
        tags: [],
        status: "in_review",
      },
      {
        externalId: "draft-seed-x-1",
        channel: "x_company",
        title: "Make That Two: four words",
        topHook: "The only sales pitch in my ad for Papa. is four words: \"I saw the photograph.\"",
        body: "The only sales pitch in my ad for Papa. is four words: \"I saw the photograph.\"\n\nA man has ordered the same breakfast for 41 years. Today he adds the jam. That is his reason.\n\nHis friend says, \"Make that two.\"\n\nPapa. is an ad-photo tool. The app never appears.",
        urls: [],
        tags: [],
        status: "approved",
      },
      {
        externalId: "draft-seed-contra-1",
        channel: "contra_community",
        title: "Make That Two: 15s commercial for Papa.",
        topHook: "I made a 15-second ad for an app and left the app out.",
        body: "I made a 15-second ad for an app and left the app out.\n\nThe goal was to explain Papa., an ad-photo tool, without another screen recording. The obvious route was to open on the dashboard. I wrote a scene in a small-town diner.\n\nA man has ordered the same breakfast for 41 years. He sees a photo of the jam and adds it. His friend says, \"Make that two.\" The name and one line, \"One really good photo,\" come in the last three seconds.\n\nOne thing you can use: before you list any features, write down what a customer does differently because of the product. Start the script there.\n\nI wrote, directed and edited it alone, with AI video tools and a manual edit.\n\nI make story-led commercials for brands. The first five projects are $490 each, for one 30-second spot or two 15-second spots. After that, the price is $990.",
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

export const refreshSeedDrafts = internalMutation({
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
        name: "a11 Studio Story Commercials",
        proofPoints: [
          "Just a Photo (30s commercial built for Han's own startup Papa. at heypapa.pro)",
          "This Just In (15s: radio host reads an advert photo like breaking news)",
          "Portrait Day (15s: tape a cinnamon roll to the camera to make firefighters smile)",
          "Make That Two (15s: same breakfast for 41 years, then a new jam)",
          "One person writes, directs, and edits every commercial, no middleman.",
        ],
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
        examplePosts: [
          "People skip feature tours. They stay for a scene.",
          "If your product looks boring on a screen, stop starting your ads on the dashboard.",
          "Use AI tools for production, then edit by hand until every line and frame earns its spot.",
        ],
        updatedAt: now,
      });
      voiceUpdated = true;
    }

    const updates = [
      {
        externalId: "draft-seed-linkedin-1",
        title: "Make That Two: the photo of the jam",
        topHook: "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.",
        body: "For 41 years, he ordered the same breakfast. Then he saw a photo of the jam.\n\nI made that scene into a 15-second ad for Papa., my ad-photo tool.\n\nTwo regulars sit at a diner counter. One orders the usual, then adds the wild blueberry jam. He gives his reason in four words: \"I saw the photograph.\"\n\nHis friend says, \"Make that two.\"\n\nThe safe version was a screen recording of the app. I left the app out. The name appears only in the last three seconds, beside one line: \"One really good photo.\"\n\nThat has a cost. You can watch the whole ad and still not know how Papa. works. What you do see is what a good photo is for. A man changes his order after 41 years, and the man beside him copies it.\n\nI would try the same test on any product that looks dull on a screen. Find the moment when somebody does something different because of it. Film that moment first, and let the features wait for the website.",
        tags: [] as string[],
      },
      {
        externalId: "draft-seed-x-1",
        title: "Make That Two: four words",
        topHook: "The only sales pitch in my ad for Papa. is four words: \"I saw the photograph.\"",
        body: "The only sales pitch in my ad for Papa. is four words: \"I saw the photograph.\"\n\nA man has ordered the same breakfast for 41 years. Today he adds the jam. That is his reason.\n\nHis friend says, \"Make that two.\"\n\nPapa. is an ad-photo tool. The app never appears.",
        tags: [] as string[],
      },
      {
        externalId: "draft-seed-contra-1",
        title: "Make That Two: 15s commercial for Papa.",
        topHook: "I made a 15-second ad for an app and left the app out.",
        body: "I made a 15-second ad for an app and left the app out.\n\nThe goal was to explain Papa., an ad-photo tool, without another screen recording. The obvious route was to open on the dashboard. I wrote a scene in a small-town diner.\n\nA man has ordered the same breakfast for 41 years. He sees a photo of the jam and adds it. His friend says, \"Make that two.\" The name and one line, \"One really good photo,\" come in the last three seconds.\n\nOne thing you can use: before you list any features, write down what a customer does differently because of the product. Start the script there.\n\nI wrote, directed and edited it alone, with AI video tools and a manual edit.\n\nI make story-led commercials for brands. The first five projects are $490 each, for one 30-second spot or two 15-second spots. After that, the price is $990.",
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
