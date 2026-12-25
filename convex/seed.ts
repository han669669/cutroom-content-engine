import { mutation } from "./_generated/server";

export const seedCommercialA11 = mutation({
  args: {},
  handler: async (ctx) => {
    const businessId = "commercial-a11studio-pro";
    const existing = await ctx.db
      .query("voiceProfiles")
      .withIndex("by_businessId", (q) => q.eq("businessId", businessId))
      .first();
    if (existing) {
      return { seeded: false, businessId };
    }
    const now = new Date().toISOString();
    await ctx.db.insert("voiceProfiles", {
      businessId,
      slug: businessId,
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
        "Name real constraints honestly.",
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
      ],
      maxAvgSentenceWords: 14,
      proofPoints: [
        "Just a Photo (30s commercial for Papa. at heypapa.pro)",
        "This Just In (15s radio spot)",
        "Portrait Day (15s firefighters & cinnamon roll)",
        "Make That Two (15s breakfast for 41 years)",
      ],
      offers: [
        {
          name: "One commercial",
          price: "$490 one-time (founding price for 5 projects, then $990)",
          summary: "One 30s commercial or two 15s spots, 16:9, script agreed before payment.",
          ctaUrl: "https://contra.com/s/gg2eeORl-one-commercial-in-about-48-hours",
        },
        {
          name: "Monthly commercials",
          price: "$1,800/month",
          summary: "Four 30s commercials or eight 15s spots in any mix.",
          ctaUrl: "https://contra.com/s/2UNFXmOo-monthly-commercials",
        },
        {
          name: "Commercials and static ads",
          price: "$2,800/month",
          summary: "Monthly commercials plus 16 static ads/month and ad copy.",
          ctaUrl: "https://contra.com/s/PllbrU7F-monthly-commercials-and-static-ads",
        },
      ],
      examplePosts: [
        "Most launch videos show a chat box.\nShow what changes for the person who uses it.\nYour product gets the last 3 seconds.",
      ],
      updatedAt: now,
    });
    return { seeded: true, businessId };
  },
});
