import { McpServer, tool } from "@convex-dev/mcp";
import { ConvexError, v } from "convex/values";
import { components, internal } from "./_generated/api";

import { internalAction } from "./_generated/server";
import { isOwner, ownerId, requireOwner } from "./owner";

const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

const MAX_TRANSCRIPT_CHARS = 40_000;
const MAX_BODY_CHARS = 3_500;
const MAX_TITLE_CHARS = 160;
const MAX_FIELD_CHARS = 500;
const MAX_LIST_ITEMS = 20;
const MAX_DRAFTS_PER_CALL = 5;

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

function sanitizeText(raw: string, maxLen: number, label: string): string {
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  if (cleaned.length > maxLen) {
    throw new ConvexError(`${label} exceeds maximum length (${cleaned.length}/${maxLen} chars).`);
  }
  return cleaned;
}

function assertListLimit<T>(items: T[], maxItems: number, label: string): T[] {
  if (items.length > maxItems) {
    throw new ConvexError(`${label} exceeds maximum count (${items.length}/${maxItems}).`);
  }
  return items;
}

function assertSafeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ConvexError(`Invalid URL: "${trimmed}".`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new ConvexError("Only http and https URLs are allowed.");
  }
  return trimmed;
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

function buildGeminiVideoPrompt(videoLabel?: string, targetPlatform?: string): string {
  const label = videoLabel?.trim() || "this video";
  const focus = targetPlatform?.trim()
    ? `Target platforms: ${targetPlatform.trim()}.`
    : "Target platforms: LinkedIn Company, X Company, and Contra Community.";

  return [
    `Analyze the attached video (${label}) using both audio and visuals. I will paste your output directly into Claude to draft social posts, so be exact and refuse to guess.`,
    "",
    focus,
    "",
    "Rules:",
    "1. Do NOT invent dialogue, names, stats, or claims that are not actually heard or seen.",
    "2. If there is no spoken dialogue (music/silence/SFX only), write literally: NO_SPEECH.",
    "3. If speech is non-English, give the English translation and keep short distinctive phrases in brackets.",
    "4. Do NOT output a chronological shot-by-shot camera log, timestamps (like 00:07), aspect ratios, frame rates, or export specs.",
    "5. Do NOT use marketing puffery, clichés, or em dashes.",
    "6. If multiple people speak, label them clearly (Speaker A, Speaker B, etc.).",
    "7. If the video is longer than 5 minutes, summarize the recurring thesis and quote the 3 sharpest spoken moments.",
    "",
    "Return EXACTLY this plain-text structure:",
    "",
    "TITLE: <short human title, or UNKNOWN>",
    "BRAND_OR_PRODUCT: <exact spelling seen on screen or end card, or UNKNOWN>",
    "ON_SCREEN_TEXT: <verbatim headlines, captions, URLs, or end cards seen; or NONE>",
    "SPOKEN_TRANSCRIPT: <verbatim spoken words; or NO_SPEECH>",
    "WHAT_IT_IS_ABOUT: <2 plain sentences on what happens and who it is for>",
    "CORE_TENSION: <the 1 sharpest belief, risk, joke, contrast, or creative decision a stranger would repeat to a friend>",
    "ONE_VIVID_DETAIL: <1 concrete visual or spoken detail that lets a reader picture the scene without over-explaining>",
    "HONEST_CAVEAT: <any real constraint, limitation, or trade-off stated or visible; or NONE>",
    "MISSING_CONTEXT: <1 short question if the brand offer or audience is unclear; or NONE>",
  ].join("\n");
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

// Single-workspace Convex-hosted MCP server (2026-07-28 + built-in OAuth 2.1).
// Zero BYOK, zero stored third-party LLM keys, strict input caps and write rate limits.
// Publishing is strictly manual-only across LinkedIn Company, X Company, and Contra Community.
export const mcp: McpServer = new McpServer(components.mcp, {
  name: "cutroom",
  title: "Cutroom",
  version: "0.3.0",
  instructions: [
    "Cutroom turns one video into LinkedIn, X, and Contra drafts in the brand's own voice. Publishing is manual-only. Cutroom never asks for or stores user API keys (no BYOK).",
    "",
    "GUIDED FLOW:",
    "1. Call get_onboarding_status first.",
    "2. If brand voice is missing or needs updating, ask for brand name/site, what they sell, banned phrases/verticals, and 3 to 5 writing samples. Distil rules (never store raw private notes or tax IDs verbatim) and call save_brand_voice.",
    "3. When the user wants to use a raw video file (.mp4/.mov/.webm): call get_video_analysis_prompt. Give them that exact prompt in a clean copyable block and tell them to paste it with their video into their own free-tier Gemini web app (gemini.google.com), AI Studio, or Qwen Chat in their browser, then paste the output back here. When they paste it back, check MISSING_CONTEXT (ask at most 1 short question if unclear), then call ingest_video_source.",
    "4. If the user already has a transcript, .srt/.vtt captions, or story notes, call ingest_video_source directly.",
    "5. Draft 3 distinct platform-native posts using the 2026 rules below, save them via save_content_drafts, and present copy-ready posting kits.",
    "",
    "2026 DRAFTING RULES:",
    "- Pick the single strongest idea, tension, or creative risk (CORE_TENSION). Never summarize chronologically.",
    "- Never dump timestamps (00:07), shot lists, camera moves, frame rates (24fps), or export specs (1920x1080) into social posts.",
    "- Show ONE vivid detail (ONE_VIVID_DETAIL) and leave room for the reader to picture the rest.",
    "- Zero em dashes. Zero hashtags on LinkedIn or X. Zero buzzwords or hype.",
    "- linkedin_company: 120 to 200 words, opener under 140 chars before mobile fold, tension -> creative risk -> takeaway -> natural question (never 'Agree?').",
    "- x_company: <= 280 chars, one standalone quotable observation, no URL in the main post.",
    "- contra_community: brief -> rejected obvious choice -> craft/manual review -> clear solo offer, with tags and addWorkToProfile=true.",
  ].join("\n"),
  consentUrl: `${process.env.SITE_URL ?? "http://127.0.0.1:4317"}/connect`,
  describeTools: true,
  scopes: {
    "cutroom:read": "Read brand voice, video prompt, media items, drafts, and playbooks",
    "cutroom:write": "Update brand voice, ingest sources, save drafts, and run Anchor Browser reads",
  },
  tools: {
    get_onboarding_status: tool({
      title: "Get Onboarding Status",
      description:
        "Check which Cutroom setup steps are done (brand voice, writing rules, ingested video, drafted posts) and return the single next step.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        requireOwner(user.userId);
        const [profile, media, drafts, skills] = await Promise.all([
          ctx.runQuery(internal.businesses.getByBusinessId, { businessId: DEFAULT_BUSINESS_ID }),
          ctx.runQuery(internal.media.listByBusiness, { businessId: DEFAULT_BUSINESS_ID }),
          ctx.runQuery(internal.drafts.listByBusiness, { businessId: DEFAULT_BUSINESS_ID }),
          ctx.runQuery(internal.skills.listByBusiness, { businessId: DEFAULT_BUSINESS_ID }),
        ]);

        const hasVoiceProfile = Boolean(profile);
        const hasVoiceRules = Boolean(profile && profile.toneTraits.length > 0 && profile.writingRules.length > 0);
        const hasVideoSource = media.length > 0;
        const hasDrafts = drafts.length > 0;

        let nextStep = "ready";
        let promptForUser =
          "Ready. Ask whether the user wants to share a transcript/notes directly or call get_video_analysis_prompt to analyze a video in their own free-tier Gemini browser tab.";
        if (!hasVoiceProfile || !hasVoiceRules) {
          nextStep = "capture_brand_voice";
          promptForUser =
            "Ask for brand name, website, what they sell, banned phrases/verticals, and 3 to 5 writing samples. Distil rules and call save_brand_voice.";
        } else if (!hasVideoSource) {
          nextStep = "get_video_analysis_prompt";
          promptForUser =
            "Call get_video_analysis_prompt and give the user the copy-ready prompt to run with their video in free-tier Gemini (gemini.google.com), then paste the output back here.";
        } else if (!hasDrafts) {
          nextStep = "draft_channel_posts";
          promptForUser =
            "Extract the single strongest idea or tension from the saved video source and save LinkedIn, X, and Contra drafts via save_content_drafts.";
        }

        return {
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

    get_video_analysis_prompt: tool({
      title: "Get Gemini Video Prompt",
      description:
        "Return a copy-paste prompt for the user's own free-tier Gemini web app (or AI Studio, Qwen Chat, Kimi) to extract exact speech, on-screen text, core tension, and one vivid detail from any video with zero API keys stored in Cutroom.",
      args: {
        videoLabel: v.optional(v.string()),
        targetPlatform: v.optional(v.string()),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (_ctx, args, user) => {
        requireOwner(user.userId);
        const prompt = buildGeminiVideoPrompt(args.videoLabel, args.targetPlatform);
        return {
          prompt,
          recommendedFreeHosts: [
            "https://gemini.google.com (free web app, native video + audio)",
            "https://aistudio.google.com (free tier Gemini Flash-Lite / Flash)",
          ],
          userSteps: [
            "Open Gemini in your signed-in browser tab.",
            "Upload your .mp4, .mov, or .webm video and paste the prompt above.",
            "Copy Gemini's structured reply and paste it back into this Claude chat.",
          ],
          afterPasteInstruction:
            "When the user pastes the output back: if MISSING_CONTEXT asks a blocking question, ask it briefly; otherwise call ingest_video_source, extract CORE_TENSION and ONE_VIVID_DETAIL, and call save_content_drafts.",
        };
      },
    }),

    get_brand_voice: tool({
      title: "Get Brand Voice",
      description: "Return the distilled brand voice profile (rules, tone traits, offers, banned phrases).",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        requireOwner(user.userId);
        const profile = await ctx.runQuery(internal.businesses.getByBusinessId, { businessId: DEFAULT_BUSINESS_ID });
        if (!profile) {
          return { exists: false, message: "No brand voice saved yet. Call save_brand_voice first." };
        }
        return { exists: true, profile };
      },
    }),

    save_brand_voice: tool({
      title: "Save Brand Voice",
      description:
        "Save or update the distilled brand voice profile. Never store raw private notes, API keys, secrets, or tax IDs verbatim.",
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
        requireOwner(user.userId);
        const rate = await ctx.runMutation(internal.notifications.enforceWriteRateLimit, {
          businessId: DEFAULT_BUSINESS_ID,
          operation: "save_brand_voice",
        });
        if (!rate.allowed) {
          throw new ConvexError(`Rate limit reached. Retry in ${rate.retryAfterSec} seconds.`);
        }

        const safeOffers = assertListLimit(args.offers ?? [], 10, "offers").map((o) => ({
          name: sanitizeText(o.name, MAX_TITLE_CHARS, "offer.name"),
          price: sanitizeText(o.price, MAX_TITLE_CHARS, "offer.price"),
          summary: sanitizeText(o.summary, MAX_FIELD_CHARS, "offer.summary"),
          ctaUrl: o.ctaUrl ? assertSafeHttpUrl(o.ctaUrl) : undefined,
        }));

        const id = await ctx.runMutation(internal.businesses.upsert, {
          businessId: DEFAULT_BUSINESS_ID,
          slug: DEFAULT_BUSINESS_ID,
          name: sanitizeText(args.name, MAX_TITLE_CHARS, "name"),
          domain: assertSafeHttpUrl(args.domain),
          founderName: sanitizeText(args.founderName, MAX_TITLE_CHARS, "founderName"),
          location: sanitizeText(args.location ?? "Unspecified", MAX_TITLE_CHARS, "location"),
          tagline: sanitizeText(
            args.tagline ?? "Cutroom, your written content that made the cut.",
            MAX_FIELD_CHARS,
            "tagline",
          ),
          coreThesis: sanitizeText(args.coreThesis, MAX_FIELD_CHARS, "coreThesis"),
          toneTraits: assertListLimit(args.toneTraits, MAX_LIST_ITEMS, "toneTraits").map((t) =>
            sanitizeText(t, MAX_FIELD_CHARS, "toneTrait"),
          ),
          writingRules: assertListLimit(args.writingRules, MAX_LIST_ITEMS, "writingRules").map((t) =>
            sanitizeText(t, MAX_FIELD_CHARS, "writingRule"),
          ),
          bannedCliches: assertListLimit(args.bannedCliches, MAX_LIST_ITEMS * 2, "bannedCliches").map((t) =>
            sanitizeText(t, MAX_TITLE_CHARS, "bannedCliche"),
          ),
          prohibitedVerticals: assertListLimit(args.prohibitedVerticals, MAX_LIST_ITEMS * 2, "prohibitedVerticals").map(
            (t) => sanitizeText(t, MAX_TITLE_CHARS, "prohibitedVertical"),
          ),
          maxAvgSentenceWords: Math.min(30, Math.max(6, Math.round(args.maxAvgSentenceWords ?? 14))),
          proofPoints: assertListLimit(args.proofPoints, MAX_LIST_ITEMS, "proofPoints").map((t) =>
            sanitizeText(t, MAX_FIELD_CHARS, "proofPoint"),
          ),
          offers: safeOffers,
          examplePosts: assertListLimit(args.examplePosts, 10, "examplePosts").map((t) =>
            sanitizeText(t, MAX_BODY_CHARS, "examplePost"),
          ),
        });
        return { ok: true, id };
      },
    }),

    list_skills: tool({
      title: "List Skill Playbooks",
      description: "List active Cutroom playbooks (taste_clipping, edit, morning_routine).",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        requireOwner(user.userId);
        return await ctx.runQuery(internal.skills.listByBusiness, { businessId: DEFAULT_BUSINESS_ID });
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
        requireOwner(user.userId);
        const rate = await ctx.runMutation(internal.notifications.enforceWriteRateLimit, {
          businessId: DEFAULT_BUSINESS_ID,
          operation: "update_skill_playbook",
        });
        if (!rate.allowed) {
          throw new ConvexError(`Rate limit reached. Retry in ${rate.retryAfterSec} seconds.`);
        }

        const existing = await ctx.runQuery(internal.skills.listByBusiness, { businessId: DEFAULT_BUSINESS_ID });
        const current = existing.find((s) => s.skillId === args.skillId);
        const id = await ctx.runMutation(internal.skills.upsert, {
          businessId: DEFAULT_BUSINESS_ID,
          skillId: args.skillId,
          title: sanitizeText(args.title, MAX_TITLE_CHARS, "title"),
          summary: sanitizeText(args.summary, MAX_FIELD_CHARS, "summary"),
          checklist: assertListLimit(args.checklist, MAX_LIST_ITEMS, "checklist").map((c) =>
            sanitizeText(c, MAX_FIELD_CHARS, "checklistItem"),
          ),
          instructions: sanitizeText(args.instructions, MAX_BODY_CHARS, "instructions"),
          learnings: assertListLimit(args.learnings, MAX_LIST_ITEMS, "learnings").map((l) =>
            sanitizeText(l, MAX_FIELD_CHARS, "learning"),
          ),
          version: args.version ?? (current ? current.version + 1 : 1),
        });
        return { ok: true, id, skillId: args.skillId };
      },
    }),

    ingest_video_source: tool({
      title: "Ingest Video Source",
      description:
        "Save Gemini's video analysis output, a transcript, .srt/.vtt captions, story notes, or public URL. Strips filler words and caps payload size.",
      args: {
        title: v.string(),
        type: v.optional(
          v.union(v.literal("video"), v.literal("audio"), v.literal("image"), v.literal("text"), v.literal("link")),
        ),
        transcript: v.optional(v.string()),
        rawText: v.optional(v.string()),
        sourceUrl: v.optional(v.string()),
        notes: v.optional(v.string()),
      },
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx, args, user) => {
        requireOwner(user.userId);
        const rate = await ctx.runMutation(internal.notifications.enforceWriteRateLimit, {
          businessId: DEFAULT_BUSINESS_ID,
          operation: "ingest_video_source",
        });
        if (!rate.allowed) {
          throw new ConvexError(`Rate limit reached. Retry in ${rate.retryAfterSec} seconds.`);
        }

        const safeTitle = sanitizeText(args.title, MAX_TITLE_CHARS, "title");
        if (!safeTitle) throw new ConvexError("title must not be empty.");
        const safeTranscript = args.transcript ? sanitizeText(args.transcript, MAX_TRANSCRIPT_CHARS, "transcript") : "";
        const safeRaw = args.rawText ? sanitizeText(args.rawText, MAX_TRANSCRIPT_CHARS, "rawText") : "";
        const safeNotes = args.notes ? sanitizeText(args.notes, MAX_BODY_CHARS, "notes") : undefined;
        const safeUrl = args.sourceUrl ? assertSafeHttpUrl(args.sourceUrl) : undefined;
        const combined = safeTranscript || safeRaw;
        if (!combined && !safeNotes && !safeUrl) {
          throw new ConvexError("Provide transcript, rawText, notes, or sourceUrl.");
        }

        const { cleaned, removedCount } = stripFillers(combined);
        const externalId = makeExternalId("media");
        await ctx.runMutation(internal.media.upsert, {
          externalId,
          businessId: DEFAULT_BUSINESS_ID,
          type: args.type ?? "video",
          title: safeTitle,
          sourceUrl: safeUrl,
          rawText: safeRaw || undefined,
          externalLinks: safeUrl ? [safeUrl] : [],
          linkDossiersJson: "[]",
          transcript: cleaned || undefined,
          wordsJson: "[]",
          fillerCount: removedCount,
          keptPausesJson: "[]",
          transcriptionProvider: cleaned ? "local_parser" : "not_applicable",
          status: "needs_analysis",
          notes: safeNotes,
        });
        return {
          ok: true,
          mediaItemId: externalId,
          title: safeTitle,
          fillerWordsRemoved: removedCount,
          nextAction:
            "Pick the single strongest idea/tension (no shot logs, timestamps, or export specs), draft distinct posts for linkedin_company, x_company, and contra_community, and call save_content_drafts.",
        };
      },
    }),

    list_media: tool({
      title: "List Ingested Sources",
      description: "List ingested video sources, transcripts, and notes.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        requireOwner(user.userId);
        return await ctx.runQuery(internal.media.listByBusiness, { businessId: DEFAULT_BUSINESS_ID });
      },
    }),

    list_drafts: tool({
      title: "List Drafts",
      description: "List Cutroom drafts (LinkedIn, X, Contra).",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx, _args, user) => {
        requireOwner(user.userId);
        return await ctx.runQuery(internal.drafts.listByBusiness, { businessId: DEFAULT_BUSINESS_ID });
      },
    }),

    save_content_drafts: tool({
      title: "Save Content Drafts",
      description:
        "Save up to 5 LinkedIn, X, or Contra drafts per call. Runs deterministic checks for em dashes, clichés, timestamps, export specs, X 280-char limit, LinkedIn mobile fold, and hashtags.",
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
        requireOwner(user.userId);
        const rate = await ctx.runMutation(internal.notifications.enforceWriteRateLimit, {
          businessId: DEFAULT_BUSINESS_ID,
          operation: "save_content_drafts",
        });
        if (!rate.allowed) {
          throw new ConvexError(`Rate limit reached. Retry in ${rate.retryAfterSec} seconds.`);
        }

        const items = assertListLimit(args.drafts, MAX_DRAFTS_PER_CALL, "drafts");
        const profile = await ctx.runQuery(internal.businesses.getByBusinessId, { businessId: DEFAULT_BUSINESS_ID });
        const results = [];
        for (const item of items) {
          const safeTitle = sanitizeText(item.title, MAX_TITLE_CHARS, "draft.title");
          const safeHook = sanitizeText(item.topHook, MAX_FIELD_CHARS, "draft.topHook");
          const safeBody = sanitizeText(item.body, MAX_BODY_CHARS, "draft.body");
          if (!safeBody) throw new ConvexError("draft.body must not be empty.");
          const urls = assertListLimit(item.urls ?? [], 5, "draft.urls").map(assertSafeHttpUrl);
          const tags = assertListLimit(item.tags ?? [], 10, "draft.tags").map((t) =>
            sanitizeText(t, 40, "draft.tag"),
          );

          const voiceLint = lintVoice(`${safeHook}\n\n${safeBody}`, profile);
          const channelValidation = validateChannel(item.channel, safeBody, urls);
          const externalId = item.externalId
            ? sanitizeText(item.externalId, 100, "draft.externalId")
            : makeExternalId(`draft-${item.channel}`);

          await ctx.runMutation(internal.drafts.upsert, {
            externalId,
            businessId: DEFAULT_BUSINESS_ID,
            channel: item.channel,
            mediaItemId: item.mediaItemId,
            title: safeTitle,
            topHook: safeHook,
            body: safeBody,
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
        requireOwner(user.userId);
        const rate = await ctx.runMutation(internal.notifications.enforceWriteRateLimit, {
          businessId: DEFAULT_BUSINESS_ID,
          operation: "update_draft_status",
        });
        if (!rate.allowed) {
          throw new ConvexError(`Rate limit reached. Retry in ${rate.retryAfterSec} seconds.`);
        }

        const drafts = await ctx.runQuery(internal.drafts.listByBusiness, { businessId: DEFAULT_BUSINESS_ID });
        const target = drafts.find((d) => d.externalId === args.externalId);
        if (!target) {
          throw new ConvexError(`Draft "${args.externalId}" not found.`);
        }
        const safeFeedback = args.humanFeedback
          ? sanitizeText(args.humanFeedback, MAX_FIELD_CHARS, "humanFeedback")
          : target.humanFeedback;
        const safeUrl = args.publishedUrl ? assertSafeHttpUrl(args.publishedUrl) : target.publishedUrl;

        await ctx.runMutation(internal.drafts.upsert, {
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
          humanFeedback: safeFeedback,
          scheduledFor: target.scheduledFor,
          publishedUrl: safeUrl,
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
      handler: async (ctx, args, user) => {
        requireOwner(user.userId);
        const rate = await ctx.runMutation(internal.notifications.enforceWriteRateLimit, {
          businessId: DEFAULT_BUSINESS_ID,
          operation: "extract_url_with_anchor",
        });
        if (!rate.allowed) {
          throw new ConvexError(`Rate limit reached. Retry in ${rate.retryAfterSec} seconds.`);
        }
        const safeUrl = assertSafeHttpUrl(args.url);
        return await ctx.runAction(internal.anchor.extractPageTitle, { url: safeUrl });
      },
    }),

    record_morning_tick: tool({
      title: "Record Morning Routine Tick",
      description: "Record a Morning Routine check entry in the notification outbox.",
      args: {},
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx, _args, user) => {
        requireOwner(user.userId);
        const rate = await ctx.runMutation(internal.notifications.enforceWriteRateLimit, {
          businessId: DEFAULT_BUSINESS_ID,
          operation: "record_morning_tick",
        });
        if (!rate.allowed) {
          throw new ConvexError(`Rate limit reached. Retry in ${rate.retryAfterSec} seconds.`);
        }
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
  getUserId: async (ctx) => {
    const id = (await ctx.auth.getUserIdentity())?.tokenIdentifier;
    return isOwner(id) ? id : null;
  },
});

// Only deployment administrators can call these internal functions.
export const { createApiKeyForUser } = mcp.internalApi();

export const createOwnerKey = internalAction({
  args: { name: v.string() },
  handler: async (ctx, { name }): Promise<{ id: string; apiKey: string; url: string }> =>
    ctx.runAction(internal.mcp.createApiKeyForUser, { userId: ownerId(), name }),
});
