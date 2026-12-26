import { McpServer, tool } from "@convex-dev/mcp";
import { ConvexError, v } from "convex/values";
import { api, components, internal } from "./_generated/api";

const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

const channelValidator = v.union(
  v.literal("linkedin_company"),
  v.literal("x_company"),
  v.literal("contra_community"),
);

const statusValidator = v.union(
  v.literal("draft"),
  v.literal("in_review"),
  v.literal("approved"),
  v.literal("scheduled"),
  v.literal("published"),
  v.literal("rejected"),
  v.literal("needs_changes"),
);

const skillIdValidator = v.union(
  v.literal("taste_clipping"),
  v.literal("edit"),
  v.literal("morning_routine"),
);

function resolveBusinessId(user: { userId?: string } | undefined): string {
  const uid = user?.userId?.trim();
  if (!uid || uid === "owner-han") return DEFAULT_BUSINESS_ID;
  return `user-${uid.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64)}`;
}

function makeExternalId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function stripFillers(raw: string): { cleaned: string; removedCount: number } {
  const matches = raw.match(/\b(um|uh|er|erm|ah)\b[,.]?\s*/gi) ?? [];
  const cleaned = raw.replace(/\b(um|uh|er|erm|ah)\b[,.]?\s*/gi, "").replace(/\s{2,}/g, " ").trim();
  return { cleaned, removedCount: matches.length };
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function lintVoice(
  text: string,
  profile: {
    bannedCliches: string[];
    prohibitedVerticals: string[];
    maxAvgSentenceWords: number;
  } | null,
) {
  const violations: string[] = [];
  const warnings: string[] = [];
  const lower = text.toLowerCase();

  const banned = profile?.bannedCliches ?? ["game-changer", "revolutionary", "unlock", "supercharge", "leverage", "delve"];
  const verticals = profile?.prohibitedVerticals ?? [];
  const maxAvg = profile?.maxAvgSentenceWords ?? 14;

  for (const phrase of banned) {
    if (phrase && lower.includes(phrase.toLowerCase())) {
      violations.push(`Contains banned cliché: "${phrase}".`);
    }
  }
  for (const vert of verticals) {
    if (vert && new RegExp(`\\b${vert.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) {
      violations.push(`References prohibited vertical: "${vert}".`);
    }
  }
  if (text.includes("\u2014")) {
    violations.push("Contains an em dash. Rewrite with a full stop, comma, or colon.");
  }
  if (/\b\d{1,2}:\d{2}\b/.test(text)) {
    warnings.push("Contains a timestamp (for example 00:07). Cut shot-list timings and write around the idea instead.");
  }
  if (/\b(1920x1080|1080x1920|3840x2160|24fps|30fps|60fps|h\.264|prores)\b/i.test(text)) {
    warnings.push("Contains export or codec specs. Leave camera/export details out of social posts.");
  }

  const sentences = text.split(/[.!?\n]+/).map((s) => s.trim()).filter(Boolean);
  const totalWords = sentences.reduce((sum, s) => sum + countWords(s), 0);
  const avgSentenceWords = sentences.length ? Number((totalWords / sentences.length).toFixed(1)) : 0;
  if (avgSentenceWords > maxAvg) {
    warnings.push(`Average sentence length is ${avgSentenceWords} words (target <= ${maxAvg}).`);
  }

  const score = Math.max(0, 100 - violations.length * 25 - warnings.length * 10);
  return { score, avgSentenceWords, violations, warnings, passed: violations.length === 0 };
}

function validateChannel(
  channel: "linkedin_company" | "x_company" | "contra_community",
  body: string,
  urls: string[],
) {
  const limit = channel === "x_company" ? 280 : channel === "linkedin_company" ? 3000 : 2000;
  const violations: string[] = [];
  const warnings: string[] = [];
  const hasUrl = /https?:\/\/[^\s)]+/i.test(body) || urls.length > 0;

  if (body.length > limit) {
    violations.push(`Exceeds ${channel} limit (${body.length}/${limit} chars).`);
  }
  if ((channel === "linkedin_company" || channel === "x_company") && /#[a-zA-Z0-9_]+/.test(body)) {
    warnings.push(`Remove hashtags on ${channel}.`);
  }
  if (channel === "linkedin_company") {
    const firstLine = (body.split("\n").find((l) => l.trim().length > 0) ?? "").trim();
    if (firstLine.length > 140) {
      warnings.push(`LinkedIn opening line is ${firstLine.length} chars (keep under 140 before mobile fold).`);
    }
  }
  if (channel === "x_company" && /https?:\/\/[^\s)]+/i.test(body)) {
    warnings.push("Move the URL out of the main X post and place it in the reply.");
  }

  return {
    channel,
    charCount: body.length,
    charLimit: limit,
    hasUrl,
    warnings,
    violations,
    passed: violations.length === 0,
  };
}

// Native Convex-hosted MCP server (2026-07-28 + built-in OAuth 2.1).
// Publishing is strictly manual-only across LinkedIn Company, X Company, and Contra Community.
export const mcp = new McpServer(components.mcp, {
  name: "cutroom",
  title: "Cutroom",
  version: "0.2.0",
  instructions: [
    "Cutroom turns one video (transcript, captions, notes, or key frames) into LinkedIn, X, and Contra drafts in the user's own voice. Publishing is manual-only.",
    "",
    "ONBOARDING FLOW:",
    "1. Always call get_onboarding_status first.",
    "2. If no voice profile exists yet, ask the user (one small group at a time) for: brand name/site, what they sell, who it is for, banned phrases/verticals, and 3 to 5 past posts or writing samples. Distil their style into rules and call save_brand_voice. Never store tax IDs, secrets, or verbatim private notes.",
    "3. Ask for their video source. Note honestly that Claude chat cannot watch raw .mp4 or .mov files directly; ask for a transcript, .srt/.vtt captions, a brief summary of what happens, or 3 to 4 key still frames attached in chat. Call ingest_video_source to save it.",
    "4. Draft 3 distinct, platform-native posts using the 2026 rules below, save all three via save_content_drafts, and present copy-ready posting kits.",
    "",
    "2026 DRAFTING RULES (REQUIRED):",
    "- Pick the single strongest idea, tension, or creative decision from the video and transcript. Never summarize chronologically.",
    "- Never dump timestamps (00:07), shot lists, camera moves, frame rates (24fps), or export specs (1920x1080) into social posts.",
    "- Show one vivid detail and leave room for the reader to fill in the rest.",
    "- Zero em dashes. Zero hashtags on LinkedIn or X. No corporate buzzwords.",
    "- linkedin_company: 120 to 200 words, opener under 140 chars before mobile fold, tension -> decision -> takeaway -> natural question (never 'Agree?').",
    "- x_company: <= 280 chars, one standalone quotable observation, no URL in the main post.",
    "- contra_community: brief -> rejected default choice -> craft/manual QC -> clear solo offer, with tags and addWorkToProfile=true.",
  ].join("\n"),
  consentUrl: `${process.env.SITE_URL ?? "http://127.0.0.1:4317"}/connect`,
  describeTools: true,
  scopes: {
    "cutroom:read": "Read brand voice, media items, drafts, and playbooks",
    "cutroom:write": "Update brand voice, ingest sources, save drafts, and run Anchor Browser reads",
  },
  tools: {
    get_onboarding_status: tool({
      title: "Get Onboarding Status",
      description:
        "Check which Cutroom setup steps are done for this workspace (brand voice, writing rules, ingested video, drafted posts) and return the single next step to guide the user through.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        const businessId = resolveBusinessId(user);
        const [profile, media, drafts, skills] = await Promise.all([
          ctx.runQuery(api.businesses.getByBusinessId, { businessId }),
          ctx.runQuery(api.media.listByBusiness, { businessId }),
          ctx.runQuery(api.drafts.listByBusiness, { businessId }),
          ctx.runQuery(api.skills.listByBusiness, { businessId }),
        ]);

        const hasVoiceProfile = Boolean(profile);
        const hasVoiceRules = Boolean(profile && profile.toneTraits.length > 0 && profile.writingRules.length > 0);
        const hasVideoSource = media.length > 0;
        const hasDrafts = drafts.length > 0;

        let nextStep = "ready";
        let promptForUser = "Workspace is ready. Ask the user to share a video transcript, captions, story notes, or 3 to 4 key frames to draft LinkedIn, X, and Contra posts.";
        if (!hasVoiceProfile || !hasVoiceRules) {
          nextStep = "capture_brand_voice";
          promptForUser = "Ask the user for their brand name, website, what they sell, banned phrases/verticals, and 3 to 5 writing samples. Distil those into traits and rules, then call save_brand_voice.";
        } else if (!hasVideoSource) {
          nextStep = "ingest_video_source";
          promptForUser = "Ask the user for a video transcript, .srt/.vtt captions, public URL, or short description (plus optional key frames in chat, since Claude cannot watch raw .mp4 files directly). Save it with ingest_video_source.";
        } else if (!hasDrafts) {
          nextStep = "draft_channel_posts";
          promptForUser = "Extract the single strongest idea or tension from the saved video source and save LinkedIn, X, and Contra drafts via save_content_drafts.";
        }

        return {
          businessId,
          steps: {
            hasVoiceProfile,
            hasVoiceRules,
            hasPlaybooks: skills.length > 0,
            hasVideoSource,
            hasDrafts,
          },
          counts: { media: media.length, drafts: drafts.length, skills: skills.length },
          nextStep,
          promptForUser,
        };
      },
    }),

    get_brand_voice: tool({
      title: "Get Brand Voice",
      description: "Return this workspace's distilled brand voice profile (rules, tone traits, offers, banned phrases).",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        const businessId = resolveBusinessId(user);
        const profile = await ctx.runQuery(api.businesses.getByBusinessId, { businessId });
        if (!profile) {
          return { exists: false, businessId, message: "No brand voice saved yet. Call save_brand_voice after asking the user about their brand and sample writing." };
        }
        return { exists: true, profile };
      },
    }),

    save_brand_voice: tool({
      title: "Save Brand Voice",
      description:
        "Save or update this workspace's distilled brand voice profile. Store distilled traits, rules, and short style examples only; never copy raw private notes, secrets, or tax IDs verbatim.",
      args: {
        name: v.string(),
        domain: v.string(),
        founderName: v.string(),
        location: v.optional(v.string()),
        tagline: v.optional(v.string()),
        coreThesis: v.string(),
        toneTraits: v.array(v.string()),
        writingRules: v.array(v.string()),
        bannedCliches: v.array(v.string()),
        prohibitedVerticals: v.array(v.string()),
        maxAvgSentenceWords: v.optional(v.number()),
        proofPoints: v.array(v.string()),
        offers: v.optional(
          v.array(
            v.object({
              name: v.string(),
              price: v.string(),
              summary: v.string(),
              ctaUrl: v.optional(v.string()),
            }),
          ),
        ),
        examplePosts: v.array(v.string()),
      },
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx, args, user) => {
        const businessId = resolveBusinessId(user);
        const id = await ctx.runMutation(api.businesses.upsert, {
          businessId,
          slug: businessId,
          name: args.name.trim(),
          domain: args.domain.trim(),
          founderName: args.founderName.trim(),
          location: args.location?.trim() || "Unspecified",
          tagline: args.tagline?.trim() || "Cutroom, your written content that made the cut.",
          coreThesis: args.coreThesis.trim(),
          toneTraits: args.toneTraits,
          writingRules: args.writingRules,
          bannedCliches: args.bannedCliches,
          prohibitedVerticals: args.prohibitedVerticals,
          maxAvgSentenceWords: args.maxAvgSentenceWords ?? 14,
          proofPoints: args.proofPoints,
          offers: args.offers ?? [],
          examplePosts: args.examplePosts,
        });
        return { ok: true, id, businessId };
      },
    }),

    list_skills: tool({
      title: "List Skill Playbooks",
      description: "List active Cutroom playbooks (taste_clipping, edit, morning_routine) for this workspace.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        return await ctx.runQuery(api.skills.listByBusiness, { businessId: resolveBusinessId(user) });
      },
    }),

    update_skill_playbook: tool({
      title: "Update Skill Playbook",
      description: "Update a Cutroom playbook checklist or save newly learned editing/taste rules.",
      args: {
        skillId: skillIdValidator,
        title: v.string(),
        summary: v.string(),
        checklist: v.array(v.string()),
        instructions: v.string(),
        learnings: v.array(v.string()),
        version: v.optional(v.number()),
      },
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx, args, user) => {
        const businessId = resolveBusinessId(user);
        const existing = await ctx.runQuery(api.skills.listByBusiness, { businessId });
        const current = existing.find((s) => s.skillId === args.skillId);
        const id = await ctx.runMutation(api.skills.upsert, {
          businessId,
          skillId: args.skillId,
          title: args.title,
          summary: args.summary,
          checklist: args.checklist,
          instructions: args.instructions,
          learnings: args.learnings,
          version: args.version ?? (current ? current.version + 1 : 1),
        });
        return { ok: true, id, skillId: args.skillId };
      },
    }),

    ingest_video_source: tool({
      title: "Ingest Video Source",
      description:
        "Save a video's transcript, .srt/.vtt captions, story summary, or public URL so drafts can be written from its strongest idea. Strips filler words (um, uh, er, ah).",
      args: {
        title: v.string(),
        type: v.optional(v.union(v.literal("video"), v.literal("audio"), v.literal("image"), v.literal("text"), v.literal("link"))),
        transcript: v.optional(v.string()),
        rawText: v.optional(v.string()),
        sourceUrl: v.optional(v.string()),
        notes: v.optional(v.string()),
      },
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx, args, user) => {
        const businessId = resolveBusinessId(user);
        const sourceText = args.transcript?.trim() || args.rawText?.trim() || "";
        const { cleaned, removedCount } = stripFillers(sourceText);
        const externalId = makeExternalId("media");
        await ctx.runMutation(api.media.upsert, {
          externalId,
          businessId,
          type: args.type ?? "video",
          title: args.title.trim(),
          sourceUrl: args.sourceUrl?.trim() || undefined,
          rawText: args.rawText?.trim() || undefined,
          externalLinks: args.sourceUrl?.trim() ? [args.sourceUrl.trim()] : [],
          linkDossiersJson: "[]",
          transcript: cleaned || undefined,
          wordsJson: "[]",
          fillerCount: removedCount,
          keptPausesJson: "[]",
          transcriptionProvider: cleaned ? "local_parser" : "not_applicable",
          status: "needs_analysis",
          notes: args.notes?.trim() || undefined,
        });
        return {
          ok: true,
          mediaItemId: externalId,
          title: args.title.trim(),
          fillerWordsRemoved: removedCount,
          nextAction:
            "Read the transcript and notes, pick the single strongest idea or tension (no timeline summary or specs), and call save_content_drafts for linkedin_company, x_company, and contra_community.",
        };
      },
    }),

    list_media: tool({
      title: "List Ingested Sources",
      description: "List ingested video transcripts, notes, and links saved in this workspace.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        return await ctx.runQuery(api.media.listByBusiness, { businessId: resolveBusinessId(user) });
      },
    }),

    list_drafts: tool({
      title: "List Drafts",
      description: "List Cutroom drafts (LinkedIn, X, Contra) saved in this workspace.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        return await ctx.runQuery(api.drafts.listByBusiness, { businessId: resolveBusinessId(user) });
      },
    }),

    save_content_drafts: tool({
      title: "Save Content Drafts",
      description:
        "Save LinkedIn, X, and Contra drafts in this workspace. Runs deterministic checks for em dashes, clichés, shot-list timestamps, codec specs, X 280-char limit, LinkedIn mobile fold, and hashtags.",
      args: {
        drafts: v.array(
          v.object({
            externalId: v.optional(v.string()),
            channel: channelValidator,
            mediaItemId: v.optional(v.string()),
            title: v.string(),
            topHook: v.string(),
            body: v.string(),
            urls: v.optional(v.array(v.string())),
            tags: v.optional(v.array(v.string())),
            addWorkToProfile: v.optional(v.boolean()),
            status: v.optional(statusValidator),
          }),
        ),
      },
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx, args, user) => {
        const businessId = resolveBusinessId(user);
        const profile = await ctx.runQuery(api.businesses.getByBusinessId, { businessId });
        const results = [];
        for (const item of args.drafts) {
          const urls = item.urls ?? [];
          const tags = item.tags ?? [];
          const voiceLint = lintVoice(`${item.topHook}\n\n${item.body}`, profile);
          const channelValidation = validateChannel(item.channel, item.body, urls);
          const externalId = item.externalId?.trim() || makeExternalId(`draft-${item.channel}`);
          await ctx.runMutation(api.drafts.upsert, {
            externalId,
            businessId,
            channel: item.channel,
            mediaItemId: item.mediaItemId,
            title: item.title.trim(),
            topHook: item.topHook.trim(),
            body: item.body.trim(),
            urls,
            tags,
            addWorkToProfile: item.addWorkToProfile,
            status: item.status ?? "in_review",
            voiceLintJson: JSON.stringify(voiceLint),
            channelValidationJson: JSON.stringify(channelValidation),
          });
          results.push({
            externalId,
            channel: item.channel,
            status: item.status ?? "in_review",
            voiceLint,
            channelValidation,
          });
        }
        return { saved: results.length, results };
      },
    }),

    update_draft_status: tool({
      title: "Update Draft Status",
      description: "Approve, request changes, reject, or mark a draft as manually published (with post URL).",
      args: {
        externalId: v.string(),
        status: statusValidator,
        humanFeedback: v.optional(v.string()),
        publishedUrl: v.optional(v.string()),
      },
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx, args, user) => {
        const businessId = resolveBusinessId(user);
        const drafts = await ctx.runQuery(api.drafts.listByBusiness, { businessId });
        const target = drafts.find((d) => d.externalId === args.externalId);
        if (!target) {
          throw new ConvexError(`Draft "${args.externalId}" not found in this workspace.`);
        }
        await ctx.runMutation(api.drafts.upsert, {
          externalId: target.externalId,
          businessId: target.businessId,
          channel: target.channel,
          mediaItemId: target.mediaItemId,
          clipId: target.clipId,
          title: target.title,
          topHook: target.topHook,
          body: target.body,
          urls: target.urls,
          tags: target.tags,
          addWorkToProfile: target.addWorkToProfile,
          mediaAttachmentUrl: target.mediaAttachmentUrl,
          status: args.status,
          voiceLintJson: target.voiceLintJson,
          channelValidationJson: target.channelValidationJson,
          humanFeedback: args.humanFeedback ?? target.humanFeedback,
          scheduledFor: target.scheduledFor,
          publishedUrl: args.publishedUrl ?? target.publishedUrl,
          publishedAt: args.status === "published" ? new Date().toISOString() : target.publishedAt,
        });
        return { ok: true, externalId: target.externalId, status: args.status };
      },
    }),

    extract_url_with_anchor: tool({
      title: "Extract Page with Anchor Browser",
      description: "Fetch and summarise a public URL using Anchor Browser (always closes the session in finally).",
      args: { url: v.string() },
      annotations: { readOnlyHint: true, openWorldHint: true },
      scope: "cutroom:write",
      handler: async (ctx, args) => {
        if (!args.url.startsWith("https://") && !args.url.startsWith("http://")) {
          throw new ConvexError("Only http and https URLs are allowed.");
        }
        return await ctx.runAction(api.anchor.extractPageTitle, { url: args.url });
      },
    }),

    record_morning_tick: tool({
      title: "Record Morning Routine Tick",
      description: "Record a Morning Routine check entry in the notification outbox.",
      args: {},
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx) => {
        await ctx.runMutation(internal.notifications.recordScheduledMorningTick, {});
        return { ok: true };
      },
    }),
  },
});

// Wired for the /connect consent page and connections UI.
// Fails closed until a Convex auth provider is configured (getUserIdentity() returns null).
export const {
  getAuthRequest,
  findAuthRequest,
  authorize,
  listConnections,
  revokeConnection,
  createApiKey,
} = mcp.api({
  getUserId: async (ctx) => (await ctx.auth.getUserIdentity())?.tokenIdentifier ?? null,
});

// Owner CLI helper (requires deploy credentials):
// npx convex run mcp:createApiKeyForUser '{"userId":"owner-han","name":"Grok Build Desktop"}'
export const { createApiKeyForUser } = mcp.internalApi();
