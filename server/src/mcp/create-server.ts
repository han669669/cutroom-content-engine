import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/server";
import {
  RESOURCE_MIME_TYPE,
  registerAppResource,
  registerAppTool,
} from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import { extractExternalLink, runAnchorTaskSafe } from "../adapters/anchorbrowser.js";
import { buildManualDeliveryKit } from "../adapters/channels.js";
import { getIntegrationStatuses } from "../adapters/status.js";
import type { CutroomStore } from "../data/store.js";
import { CHANNEL_PLAYBOOKS, extractUrls, validateChannelDraft } from "../domain/channels.js";
import { evaluateAndFixClipQa } from "../domain/edit-qa.js";
import { DEFAULT_BUSINESS_ID, PRODUCT_TAGLINE } from "../domain/seed-data.js";
import { assertSafeExternalUrl, computeClaudeUiDomain } from "../domain/security.js";
import { parseLocalTranscript } from "../domain/transcript-parser.js";
import type {
  ChannelId,
  ClipCandidate,
  ContentDraft,
  MediaItem,
  NotificationRecord,
  SkillId,
} from "../domain/types.js";
import { lintBrandVoice } from "../domain/voice-linter.js";
import { logger } from "../logger.js";
import { CUTROOM_ICON } from "./icon.js";

const STUDIO_RESOURCE_URI = "ui://cutroom/studio.html";
const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_MCP_APP_PATH = path.resolve(MODULE_DIR, "../../mcp-app/mcp-app.html");
const LLMS_TXT_PATH = path.resolve(MODULE_DIR, "../../web/llms.txt");

const ChannelSchema = z.enum(["linkedin_company", "x_company", "contra_community"]);
const SkillIdSchema = z.enum(["taste_clipping", "edit", "morning_routine"]);
const MediaTypeSchema = z.enum(["video", "audio", "image", "text", "link"]);

function jsonText(payload: unknown): string {
  return JSON.stringify(payload, null, 2);
}

function errorResult(message: string, details?: Record<string, unknown>) {
  return {
    isError: true as const,
    content: [
      {
        type: "text" as const,
        text: details ? `${message}\n${jsonText(details)}` : message,
      },
    ],
  };
}

async function loadStudioHtml(): Promise<string> {
  const candidate = process.env.CUTROOM_MCP_APP_HTML?.trim() || DEFAULT_MCP_APP_PATH;
  try {
    return await readFile(candidate, "utf-8");
  } catch (error) {
    logger.warn("MCP App bundle not found; serving compact fallback shell", {
      candidate,
      error: error instanceof Error ? error.message : String(error),
    });
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cutroom</title></head><body style="font-family:system-ui,sans-serif;padding:20px;background:#faf9f5;color:#141413"><h1>Cutroom</h1><p>${PRODUCT_TAGLINE}</p><p>Run <code>npm run build:mcp-app</code> to compile the interactive review bundle.</p></body></html>`;
  }
}

async function loadLlmsTxt(): Promise<string> {
  try {
    return await readFile(LLMS_TXT_PATH, "utf-8");
  } catch {
    return `# Cutroom\n\n> ${PRODUCT_TAGLINE}\n\nMVP stack: Convex, @convex-dev/mcp, Anchor Browser, Box.com Developer API.\n`;
  }
}

export function createCutroomMcpServer(store: CutroomStore): McpServer {
  const server = new McpServer(
    {
      name: "cutroom",
      version: "0.1.0",
      icons: [CUTROOM_ICON],
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
    },
  );

  const publicUrl =
    process.env.CUTROOM_PUBLIC_URL?.trim() || process.env.CONVEX_SITE_URL?.trim();
  const uiDomain = publicUrl ? computeClaudeUiDomain(`${publicUrl.replace(/\/$/, "")}/mcp`) : undefined;

  registerAppResource(
    server,
    "Cutroom Content Studio",
    STUDIO_RESOURCE_URI,
    {
      description: `${PRODUCT_TAGLINE} Interactive review studio for drafts, manual posting kits, clip QA, skills, and Box.com watch status.`,
      _meta: {
        ui: {
          availableDisplayModes: ["inline", "fullscreen"],
          preferredDisplayMode: "fullscreen",
          ...(uiDomain ? { domain: uiDomain } : {}),
        },
      },
    },
    async () => {
      const html = await loadStudioHtml();
      return {
        contents: [
          {
            uri: STUDIO_RESOURCE_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: html,
            _meta: {
              ui: {
                availableDisplayModes: ["inline", "fullscreen"],
                preferredDisplayMode: "fullscreen",
                prefersBorder: true,
                ...(uiDomain ? { domain: uiDomain } : {}),
                csp: {
                  connectDomains: [],
                  resourceDomains: [],
                },
              },
            },
          },
        ],
      };
    },
  );

  server.registerResource(
    "llms-txt",
    "cutroom://llms.txt",
    {
      title: "Cutroom llms.txt",
      description: "Machine-readable overview of Cutroom, endpoints, and MVP scope.",
      mimeType: "text/plain",
    },
    async () => ({
      contents: [
        {
          uri: "cutroom://llms.txt",
          mimeType: "text/plain",
          text: await loadLlmsTxt(),
        },
      ],
    }),
  );

  server.registerResource(
    "brand-voice",
    "cutroom://brand/commercial-a11studio-pro/voice",
    {
      title: "a11 Studio Brand Voice Pack",
      description: "Live brand voice rules, offers, proof points, and prohibited verticals.",
      mimeType: "application/json",
    },
    async () => ({
      contents: [
        {
          uri: "cutroom://brand/commercial-a11studio-pro/voice",
          mimeType: "application/json",
          text: jsonText(await store.getVoiceProfile()),
        },
      ],
    }),
  );

  const skillIds: SkillId[] = ["taste_clipping", "edit", "morning_routine"];
  for (const skillId of skillIds) {
    const uri = `cutroom://skills/${skillId}`;
    server.registerResource(
      `skill-${skillId}`,
      uri,
      {
        title: `Playbook: ${skillId}`,
        description: `Versioned ${skillId} checklist and learned principles.`,
        mimeType: "application/json",
      },
      async () => ({
        contents: [{ uri, mimeType: "application/json", text: jsonText(await store.getSkill(skillId)) }],
      }),
    );
  }

  server.registerResource(
    "channel-playbooks",
    "cutroom://channels/playbooks",
    {
      title: "Manual Channel Playbooks",
      description: "Manual copy-ready rules and steps for LinkedIn Company, X Company, and Contra Community.",
      mimeType: "application/json",
    },
    async () => ({
      contents: [
        {
          uri: "cutroom://channels/playbooks",
          mimeType: "application/json",
          text: jsonText(CHANNEL_PLAYBOOKS),
        },
      ],
    }),
  );

  server.registerResource(
    "system-status",
    "cutroom://system/status",
    {
      title: "Integration Status",
      description: "Live vs fallback status for Convex, Anchor Browser, Box.com, and manual channels.",
      mimeType: "application/json",
    },
    async () => ({
      contents: [
        {
          uri: "cutroom://system/status",
          mimeType: "application/json",
          text: jsonText({
            backend: store.backend,
            tagline: PRODUCT_TAGLINE,
            integrations: getIntegrationStatuses(),
          }),
        },
      ],
    }),
  );

  registerAppTool(
    server,
    "open_content_studio",
    {
      title: "Cutroom Content Studio",
      description: `${PRODUCT_TAGLINE} Open the interactive review studio for drafts, manual posting kits, clip QA, and Anchor Browser checks.`,
      inputSchema: z.object({
        tab: z.enum(["queue", "ingest", "voice", "routines", "connect"]).optional(),
        channel: ChannelSchema.optional(),
        draftId: z.string().optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
      _meta: {
        ui: {
          resourceUri: STUDIO_RESOURCE_URI,
          entrypoints: [{ type: "global" }],
        },
        "openai/ui": {
          entrypoints: [{ type: "global" }],
        },
      },
    },
    async (args) => {
      const snapshot = await store.getSnapshot();
      const integrations = getIntegrationStatuses();
      return {
        content: [
          {
            type: "text" as const,
            text: `Opened Cutroom (${snapshot.drafts.length} drafts, ${snapshot.clips.length} clips, ${snapshot.mediaItems.length} ingested items, backend: ${store.backend}).`,
          },
        ],
        structuredContent: {
          initialTab: args.tab ?? "queue",
          initialChannel: args.channel ?? "all",
          initialDraftId: args.draftId ?? null,
          backend: store.backend,
          snapshot,
          integrations,
        },
      };
    },
  );

  server.registerTool(
    "list_businesses_and_voice",
    {
      title: "List Brand Voice Profiles",
      description: "Return business workspaces and brand voice profiles (default: commercial.a11studio.pro).",
      inputSchema: z.object({ businessId: z.string().optional() }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (args) => {
      try {
        const profiles = args.businessId
          ? [await store.getVoiceProfile(args.businessId)]
          : await store.listVoiceProfiles();
        return {
          content: [{ type: "text" as const, text: jsonText({ profiles }) }],
          structuredContent: { profiles },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "upsert_brand_voice",
    {
      title: "Update Brand Voice",
      description: "Create or update tone traits, writing rules, banned clichés, or prohibited verticals.",
      inputSchema: z.object({
        businessId: z.string().default(DEFAULT_BUSINESS_ID),
        tagline: z.string().min(3).optional(),
        coreThesis: z.string().min(3).optional(),
        toneTraits: z.array(z.string()).optional(),
        writingRules: z.array(z.string()).optional(),
        bannedCliches: z.array(z.string()).optional(),
        prohibitedVerticals: z.array(z.string()).optional(),
        maxAvgSentenceWords: z.number().min(5).max(30).optional(),
        examplePosts: z.array(z.string()).optional(),
      }),
      annotations: { destructiveHint: false, idempotentHint: true, openWorldHint: false },
    },
    async (args) => {
      try {
        const current = await store.getVoiceProfile(args.businessId);
        const saved = await store.upsertVoiceProfile({
          ...current,
          ...(args.tagline !== undefined ? { tagline: args.tagline } : {}),
          ...(args.coreThesis !== undefined ? { coreThesis: args.coreThesis } : {}),
          ...(args.toneTraits !== undefined ? { toneTraits: args.toneTraits } : {}),
          ...(args.writingRules !== undefined ? { writingRules: args.writingRules } : {}),
          ...(args.bannedCliches !== undefined ? { bannedCliches: args.bannedCliches } : {}),
          ...(args.prohibitedVerticals !== undefined
            ? { prohibitedVerticals: args.prohibitedVerticals }
            : {}),
          ...(args.maxAvgSentenceWords !== undefined
            ? { maxAvgSentenceWords: args.maxAvgSentenceWords }
            : {}),
          ...(args.examplePosts !== undefined ? { examplePosts: args.examplePosts } : {}),
          updatedAt: new Date().toISOString(),
        });
        return {
          content: [{ type: "text" as const, text: jsonText({ profile: saved }) }],
          structuredContent: { profile: saved },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "ingest_media",
    {
      title: "Ingest Media or Links",
      description:
        "Ingest video/audio/image/text/link material. Uses Anchor Browser (when ANCHORBROWSER_API_KEY is set) or SSRF-safe direct fetch for links, and local transcript parsing for fillers/pauses.",
      inputSchema: z.object({
        type: MediaTypeSchema,
        title: z.string().min(1).max(200),
        sourceUrl: z.string().url().optional(),
        rawText: z.string().optional(),
        externalLinks: z.array(z.string().url()).optional(),
        notes: z.string().optional(),
      }),
      annotations: { destructiveHint: false, openWorldHint: true },
    },
    async (args) => {
      try {
        const links = [
          ...new Set([
            ...(args.externalLinks ?? []),
            ...(args.rawText ? extractUrls(args.rawText) : []),
            ...(args.type === "link" && args.sourceUrl ? [args.sourceUrl] : []),
          ]),
        ];
        const linkDossiers = await Promise.all(links.slice(0, 6).map((url) => extractExternalLink(url)));
        const parsed =
          args.rawText && args.rawText.trim().length > 0
            ? parseLocalTranscript(args.rawText)
            : { transcript: "", words: [], fillerCount: 0, keptPauses: [] };

        const now = new Date().toISOString();
        const item: MediaItem = {
          id: `media-${randomUUID().slice(0, 8)}`,
          businessId: DEFAULT_BUSINESS_ID,
          type: args.type,
          title: args.title,
          sourceUrl: args.sourceUrl,
          rawText: args.rawText,
          externalLinks: links,
          linkDossiers,
          transcript: parsed.transcript || undefined,
          words: parsed.words,
          fillerCount: parsed.fillerCount,
          keptPauses: parsed.keptPauses,
          transcriptionProvider: parsed.transcript ? "local_parser" : "not_applicable",
          status: "needs_analysis",
          notes: args.notes,
          createdAt: now,
          updatedAt: now,
        };
        const saved = await store.addMediaItem(item);
        return {
          content: [{ type: "text" as const, text: jsonText({ mediaItem: saved }) }],
          structuredContent: { mediaItem: saved },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "extract_link_with_anchor",
    {
      title: "Extract Page with Anchor Browser",
      description:
        "Use Anchor Browser to inspect a public URL (always ends session in finally and never logs cdp_url).",
      inputSchema: z.object({
        url: z.string().url(),
        taskPrompt: z.string().optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async (args) => {
      try {
        assertSafeExternalUrl(args.url);
        if (args.taskPrompt?.trim()) {
          const res = await runAnchorTaskSafe(`On ${args.url}: ${args.taskPrompt.trim()}`);
          if (!res.ok) return errorResult(res.error ?? "Anchor task failed.");
          return {
            content: [{ type: "text" as const, text: res.result ?? "" }],
            structuredContent: { url: args.url, result: res.result ?? "" },
          };
        }
        const dossier = await extractExternalLink(args.url);
        return {
          content: [{ type: "text" as const, text: jsonText({ dossier }) }],
          structuredContent: { dossier },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "analyse_taste_and_clips",
    {
      title: "Save Taste & Clip Candidates",
      description:
        "Save clip candidates that Claude found using the Taste & Clipping checklist, and optionally append newly discovered taste principles.",
      inputSchema: z.object({
        mediaItemId: z.string().min(1),
        candidates: z
          .array(
            z.object({
              title: z.string().min(1),
              startMs: z.number().min(0),
              endMs: z.number().min(100),
              openingVerbalHook: z.string().min(1),
              topTextHook: z.string().min(1),
              standaloneReason: z.string().min(1),
              retentionDriver: z.string().min(1),
            }),
          )
          .min(1),
        newTastePrinciples: z.array(z.string()).optional(),
      }),
      annotations: { destructiveHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const media = await store.getMediaItem(args.mediaItemId);
        if (!media) return errorResult(`Media item "${args.mediaItemId}" not found.`);
        const now = new Date().toISOString();
        const savedClips: ClipCandidate[] = [];
        for (const candidate of args.candidates) {
          const qa = evaluateAndFixClipQa({
            openingVerbalHook: candidate.openingVerbalHook,
            topTextHook: candidate.topTextHook,
            trimmedLeadInMs: candidate.startMs,
            rawCaptions: [{ startMs: candidate.startMs, endMs: candidate.endMs, text: candidate.openingVerbalHook }],
            keptPauses: media.keptPauses,
            cutOffWordDetected: false,
            audioSyncDriftMs: 0,
            aspectRatio: "9:16",
            framing: "centre_crop",
          });
          savedClips.push(
            await store.addClip({
              id: `clip-${randomUUID().slice(0, 8)}`,
              businessId: DEFAULT_BUSINESS_ID,
              mediaItemId: media.id,
              title: candidate.title,
              startMs: candidate.startMs,
              endMs: candidate.endMs,
              trimmedLeadInMs: candidate.startMs,
              openingVerbalHook: candidate.openingVerbalHook,
              topTextHook: candidate.topTextHook,
              standaloneReason: candidate.standaloneReason,
              retentionDriver: candidate.retentionDriver,
              aspectRatio: "9:16",
              framing: "centre_crop",
              rawCaptions: [{ startMs: candidate.startMs, endMs: candidate.endMs, text: candidate.openingVerbalHook }],
              cleanedCaptions: qa.cleanedCaptions,
              removedFillers: qa.removedFillers,
              keptPauses: media.keptPauses,
              cutOffWordDetected: false,
              audioSyncDriftMs: 0,
              qaIssues: qa.qaIssues,
              qaStatus: qa.qaStatus,
              createdAt: now,
              updatedAt: now,
            }),
          );
        }
        await store.updateMediaItem(media.id, { status: "clipped" });
        if (args.newTastePrinciples?.length) {
          const skill = await store.getSkill("taste_clipping");
          await store.upsertSkill({
            ...skill,
            version: skill.version + 1,
            learnings: [...skill.learnings, ...args.newTastePrinciples],
            updatedAt: now,
          });
        }
        return {
          content: [{ type: "text" as const, text: jsonText({ clips: savedClips }) }],
          structuredContent: { clips: savedClips },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "prepare_edit_clip_qa",
    {
      title: "Run Edit Skill QA Check",
      description:
        "Run deterministic Edit Skill QA: removes filler words + recases sentences, preserves landing pauses (>=800ms), enforces <=5-word top hook, and flags cut-off words or sync drift >80ms with reasons.",
      inputSchema: z.object({
        mediaItemId: z.string().min(1),
        title: z.string().min(1),
        startMs: z.number().min(0),
        endMs: z.number().min(100),
        trimmedLeadInMs: z.number(),
        openingVerbalHook: z.string(),
        topTextHook: z.string(),
        rawCaptions: z.array(z.object({ startMs: z.number(), endMs: z.number(), text: z.string() })).min(1),
        keptPauses: z
          .array(
            z.object({
              startMs: z.number(),
              endMs: z.number(),
              durationMs: z.number(),
              intentionalLanding: z.boolean(),
              reason: z.string().optional(),
            }),
          )
          .default([]),
        cutOffWordDetected: z.boolean().default(false),
        audioSyncDriftMs: z.number().default(0),
      }),
      annotations: { destructiveHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const qa = evaluateAndFixClipQa({
          openingVerbalHook: args.openingVerbalHook,
          topTextHook: args.topTextHook,
          trimmedLeadInMs: args.trimmedLeadInMs,
          rawCaptions: args.rawCaptions,
          keptPauses: args.keptPauses,
          cutOffWordDetected: args.cutOffWordDetected,
          audioSyncDriftMs: args.audioSyncDriftMs,
          aspectRatio: "9:16",
          framing: "centre_crop",
        });
        const now = new Date().toISOString();
        const saved = await store.addClip({
          id: `clip-${randomUUID().slice(0, 8)}`,
          businessId: DEFAULT_BUSINESS_ID,
          mediaItemId: args.mediaItemId,
          title: args.title,
          startMs: args.startMs,
          endMs: args.endMs,
          trimmedLeadInMs: args.trimmedLeadInMs,
          openingVerbalHook: args.openingVerbalHook,
          topTextHook: args.topTextHook,
          standaloneReason: "Prepared via Edit Skill QA.",
          retentionDriver: "3-second verbal hook + preserved landing pause.",
          aspectRatio: "9:16",
          framing: "centre_crop",
          rawCaptions: args.rawCaptions,
          cleanedCaptions: qa.cleanedCaptions,
          removedFillers: qa.removedFillers,
          keptPauses: args.keptPauses,
          cutOffWordDetected: args.cutOffWordDetected,
          audioSyncDriftMs: args.audioSyncDriftMs,
          qaIssues: qa.qaIssues,
          qaStatus: qa.qaStatus,
          createdAt: now,
          updatedAt: now,
        });
        return {
          content: [{ type: "text" as const, text: jsonText({ clip: saved }) }],
          structuredContent: { clip: saved },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "get_copywriting_brief",
    {
      title: "Get Zero-LLM Copy Brief",
      description:
        "Assemble Han's brand voice, active skills, manual channel playbooks (LinkedIn, X, Contra), and optional media dossier so Claude writes copy on the user's own subscription.",
      inputSchema: z.object({
        mediaItemId: z.string().optional(),
        channels: z.array(ChannelSchema).optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (args) => {
      try {
        const voice = await store.getVoiceProfile();
        const tasteSkill = await store.getSkill("taste_clipping");
        const mediaItem = args.mediaItemId ? await store.getMediaItem(args.mediaItemId) : undefined;
        const selectedChannels: ChannelId[] = args.channels ?? [
          "linkedin_company",
          "x_company",
          "contra_community",
        ];
        const brief = {
          tagline: PRODUCT_TAGLINE,
          voiceProfile: voice,
          tasteChecklist: tasteSkill.checklist,
          recentLearnings: tasteSkill.learnings.slice(-5),
          channels: selectedChannels.map((channel) => CHANNEL_PLAYBOOKS[channel]),
          mediaDossier: mediaItem ?? null,
          instruction:
            "Write drafts in Han's voice using your own Claude session (no external LLM APIs). Then call save_content_drafts so Han can review and grab manual posting kits inside the Cutroom Studio Artifact.",
        };
        return {
          content: [{ type: "text" as const, text: jsonText(brief) }],
          structuredContent: brief,
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  registerAppTool(
    server,
    "save_content_drafts",
    {
      title: "Save Drafts for Review",
      description:
        "Validate and save LinkedIn Company, X Company, and Contra Community drafts with brand-voice linting, then render the interactive review studio.",
      inputSchema: z.object({
        drafts: z
          .array(
            z.object({
              id: z.string().optional(),
              channel: ChannelSchema,
              mediaItemId: z.string().optional(),
              clipId: z.string().optional(),
              title: z.string().min(1).max(160),
              topHook: z.string().min(1).max(120),
              body: z.string().min(1).max(3200),
              urls: z.array(z.string().url()).default([]),
              tags: z.array(z.string()).default([]),
              addWorkToProfile: z.boolean().optional(),
              mediaAttachmentUrl: z.string().url().optional(),
            }),
          )
          .min(1),
      }),
      annotations: { destructiveHint: false, openWorldHint: false },
      _meta: { ui: { resourceUri: STUDIO_RESOURCE_URI } },
    },
    async (args) => {
      try {
        const voice = await store.getVoiceProfile();
        const now = new Date().toISOString();
        const saved: ContentDraft[] = [];
        for (const item of args.drafts) {
          const detectedUrls = [...new Set([...item.urls, ...extractUrls(item.body)])];
          const draft: ContentDraft = {
            id: item.id ?? `draft-${randomUUID().slice(0, 8)}`,
            businessId: DEFAULT_BUSINESS_ID,
            channel: item.channel,
            mediaItemId: item.mediaItemId,
            clipId: item.clipId,
            title: item.title,
            topHook: item.topHook,
            body: item.body,
            urls: detectedUrls,
            tags: item.tags,
            addWorkToProfile: item.addWorkToProfile,
            mediaAttachmentUrl: item.mediaAttachmentUrl,
            status: "in_review",
            voiceLint: lintBrandVoice(`${item.topHook}\n\n${item.body}`, voice),
            channelValidation: validateChannelDraft({
              channel: item.channel,
              body: item.body,
              urls: detectedUrls,
              tags: item.tags,
            }),
            createdAt: now,
            updatedAt: now,
          };
          saved.push(await store.upsertDraft(draft));
        }
        const snapshot = await store.getSnapshot();
        return {
          content: [{ type: "text" as const, text: `Saved ${saved.length} draft(s) for review.` }],
          structuredContent: {
            savedDrafts: saved,
            initialTab: "queue",
            initialChannel: "all",
            initialDraftId: saved[0]?.id ?? null,
            backend: store.backend,
            snapshot,
            integrations: getIntegrationStatuses(),
          },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "review_draft",
    {
      title: "Review or Edit Draft",
      description:
        "Approve, reject, request changes, or edit copy/hook for a draft. Blocks approving prohibited-vertical violations unless explicitly overridden.",
      inputSchema: z.object({
        draftId: z.string().min(1),
        decision: z.enum(["approve", "needs_changes", "reject", "edit"]),
        humanFeedback: z.string().optional(),
        updatedTitle: z.string().optional(),
        updatedTopHook: z.string().optional(),
        updatedBody: z.string().optional(),
        updatedTags: z.array(z.string()).optional(),
        overrideViolations: z.boolean().default(false),
      }),
      annotations: { destructiveHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const draft = await store.getDraft(args.draftId);
        if (!draft) return errorResult(`Draft "${args.draftId}" not found.`);
        const voice = await store.getVoiceProfile();
        const nextTitle = args.updatedTitle ?? draft.title;
        const nextHook = args.updatedTopHook ?? draft.topHook;
        const nextBody = args.updatedBody ?? draft.body;
        const nextTags = args.updatedTags ?? draft.tags;
        const mergedUrls = [...new Set([...draft.urls.filter((u) => nextBody.includes(u)), ...extractUrls(nextBody)])];
        const voiceLint = lintBrandVoice(`${nextHook}\n\n${nextBody}`, voice);
        const channelValidation = validateChannelDraft({
          channel: draft.channel,
          body: nextBody,
          urls: mergedUrls,
          tags: nextTags,
        });

        if (
          args.decision === "approve" &&
          (voiceLint.violations.length > 0 || channelValidation.violations.length > 0) &&
          !args.overrideViolations
        ) {
          return errorResult("Cannot approve draft with hard brand-voice or channel violations.", {
            voiceViolations: voiceLint.violations,
            channelViolations: channelValidation.violations,
          });
        }

        const nextStatus: ContentDraft["status"] = (() => {
          switch (args.decision) {
            case "approve":
              return "approved";
            case "needs_changes":
              return "needs_changes";
            case "reject":
              return "rejected";
            case "edit":
              return draft.status;
            default: {
              const _exhaustive: never = args.decision;
              throw new Error(`Unhandled decision: ${String(_exhaustive)}`);
            }
          }
        })();

        const saved = await store.upsertDraft({
          ...draft,
          title: nextTitle,
          topHook: nextHook,
          body: nextBody,
          urls: mergedUrls,
          tags: nextTags,
          voiceLint,
          channelValidation,
          status: nextStatus,
          humanFeedback: args.humanFeedback ?? draft.humanFeedback,
          updatedAt: new Date().toISOString(),
        });
        return {
          content: [{ type: "text" as const, text: jsonText({ draft: saved }) }],
          structuredContent: { draft: saved },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "build_manual_post_kit",
    {
      title: "Build Manual Posting Kit",
      description:
        "Prepare a copy-ready manual delivery kit (exact text, hook, tags, compose URL, checklist, and optional Anchor Browser preview for Contra) for an approved draft.",
      inputSchema: z.object({
        draftId: z.string().min(1),
        useAnchorPreview: z.boolean().default(false),
      }),
      annotations: { destructiveHint: false, openWorldHint: true },
    },
    async (args) => {
      try {
        const draft = await store.getDraft(args.draftId);
        if (!draft) return errorResult(`Draft "${args.draftId}" not found.`);
        if (draft.status !== "approved" && draft.status !== "scheduled" && draft.status !== "published") {
          return errorResult(
            `Draft "${draft.id}" must be approved before building a manual post kit (current status: ${draft.status}).`,
          );
        }
        const kit = await buildManualDeliveryKit({ draft, useAnchorPreview: args.useAnchorPreview });
        await store.addPublishLog({
          id: `pub-${randomUUID().slice(0, 8)}`,
          businessId: draft.businessId,
          draftId: draft.id,
          channel: draft.channel,
          action: kit.screenshotUrl ? "anchor_preview" : "kit_built",
          provider: kit.screenshotUrl ? "anchor_browser" : "manual_handoff",
          idempotencyKey: `kit-${draft.id}-${Date.now()}`,
          screenshotUrl: kit.screenshotUrl,
          message: kit.note,
          createdAt: new Date().toISOString(),
        });
        return {
          content: [{ type: "text" as const, text: jsonText({ kit }) }],
          structuredContent: { kit },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "mark_posted_manually",
    {
      title: "Mark Draft Posted Manually",
      description:
        "Record that Han manually posted an approved draft to LinkedIn Company, X Company, or Contra Community (with optional live URL).",
      inputSchema: z.object({
        draftId: z.string().min(1),
        publishedUrl: z.string().url().optional(),
      }),
      annotations: { destructiveHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const draft = await store.getDraft(args.draftId);
        if (!draft) return errorResult(`Draft "${args.draftId}" not found.`);
        if (draft.status !== "approved" && draft.status !== "scheduled") {
          return errorResult(
            `Draft "${draft.id}" must be approved before marking posted manually (current status: ${draft.status}).`,
          );
        }
        const now = new Date().toISOString();
        const updated = await store.upsertDraft({
          ...draft,
          status: "published",
          publishedUrl: args.publishedUrl ?? draft.publishedUrl,
          publishedAt: now,
          updatedAt: now,
        });
        const log = await store.addPublishLog({
          id: `pub-${randomUUID().slice(0, 8)}`,
          businessId: draft.businessId,
          draftId: draft.id,
          channel: draft.channel,
          action: "posted_manually",
          provider: "manual_handoff",
          idempotencyKey: `posted-${draft.id}`,
          externalUrl: args.publishedUrl,
          message: args.publishedUrl
            ? `Marked posted manually (${args.publishedUrl}).`
            : "Marked posted manually.",
          createdAt: now,
        });
        return {
          content: [{ type: "text" as const, text: jsonText({ draft: updated, log }) }],
          structuredContent: { draft: updated, log },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "get_skill_playbook",
    {
      title: "Get Skill Playbook",
      description: "Read one of the 3 active skills (taste_clipping, edit, morning_routine).",
      inputSchema: z.object({ skillId: SkillIdSchema }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (args) => {
      try {
        const skill = await store.getSkill(args.skillId);
        return {
          content: [{ type: "text" as const, text: jsonText({ skill }) }],
          structuredContent: { skill },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "update_skill_playbook",
    {
      title: "Update Skill Playbook",
      description: "Update checklist items, instructions, or append learned notes to an active skill.",
      inputSchema: z.object({
        skillId: SkillIdSchema,
        checklist: z.array(z.string()).optional(),
        instructions: z.string().optional(),
        appendLearnings: z.array(z.string()).optional(),
      }),
      annotations: { destructiveHint: false, openWorldHint: false },
    },
    async (args) => {
      try {
        const current = await store.getSkill(args.skillId);
        const updated = await store.upsertSkill({
          ...current,
          version: current.version + 1,
          checklist: args.checklist ?? current.checklist,
          instructions: args.instructions ?? current.instructions,
          learnings: args.appendLearnings
            ? [...current.learnings, ...args.appendLearnings]
            : current.learnings,
          updatedAt: new Date().toISOString(),
        });
        return {
          content: [{ type: "text" as const, text: jsonText({ skill: updated }) }],
          structuredContent: { skill: updated },
        };
      } catch (error) {
        return errorResult(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    "run_morning_routine",
    {
      title: "Run Morning Routine",
      description:
        "Count pending media, QA-flagged clips, and approved drafts ready for manual posting, and save a daily report.",
      inputSchema: z.object({}),
      annotations: { destructiveHint: false, openWorldHint: false },
    },
    async () => {
      const snapshot = await store.getSnapshot();
      const pendingMedia = snapshot.mediaItems.filter((item) => item.status === "needs_analysis");
      const flaggedClips = snapshot.clips.filter((clip) => clip.qaStatus === "flagged");
      const approvedQueue = snapshot.drafts.filter((draft) => draft.status === "approved");
      const awaitingReview = snapshot.drafts.filter((draft) => draft.status === "in_review");

      const title = `Cutroom Morning Report (${new Date().toISOString().slice(0, 10)})`;
      const body = [
        `Media awaiting analysis: ${pendingMedia.length}`,
        `Clips flagged by Edit QA: ${flaggedClips.length}`,
        `Drafts awaiting review: ${awaitingReview.length}`,
        `Approved drafts ready for manual posting: ${approvedQueue.length}`,
      ].join("\n");

      const notification: NotificationRecord = await store.addNotification({
        id: `notif-${randomUUID().slice(0, 8)}`,
        businessId: DEFAULT_BUSINESS_ID,
        kind: "morning_report",
        title,
        body,
        status: "recorded",
        createdAt: new Date().toISOString(),
      });
      return {
        content: [{ type: "text" as const, text: jsonText({ notification }) }],
        structuredContent: { notification },
      };
    },
  );

  server.registerTool(
    "list_queue_and_reports",
    {
      title: "List Queue & System Status",
      description: "Inspect drafts, clips, ingested media, manual posting logs, notifications, and integration status.",
      inputSchema: z.object({ channel: ChannelSchema.optional() }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (args) => {
      const snapshot = await store.getSnapshot();
      const drafts = args.channel ? snapshot.drafts.filter((d) => d.channel === args.channel) : snapshot.drafts;
      const payload = {
        tagline: PRODUCT_TAGLINE,
        backend: store.backend,
        drafts,
        clips: snapshot.clips,
        mediaItems: snapshot.mediaItems,
        publishLogs: snapshot.publishLogs.slice(0, 20),
        notifications: snapshot.notifications.slice(0, 20),
        integrations: getIntegrationStatuses(),
      };
      return {
        content: [{ type: "text" as const, text: jsonText(payload) }],
        structuredContent: payload,
      };
    },
  );

  // Zero-LLM-API MCP Prompts — powered by the connected user's own Claude subscription.
  server.registerPrompt(
    "taste_audit",
    {
      title: "Taste Prompt (Reference Videos)",
      description: "Analyse reference videos for first-3s hook, standalone clarity, and retention mechanics adapted to a11 Studio's voice.",
      argsSchema: { referenceNotes: z.string() },
    },
    async ({ referenceNotes }) => {
      const voice = await store.getVoiceProfile();
      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: `Analyse these reference videos for ${voice.name} (${voice.domain}).\n1. What do the first 3 seconds have in common?\n2. Why does each make sense on its own?\n3. Why did viewers keep watching?\n4. Pull out editing principles for Han's voice (${voice.coreThesis}).\n5. Save the resulting checklist via update_skill_playbook (skillId: "taste_clipping").\n\nReferences:\n${referenceNotes}`,
            },
          },
        ],
      };
    },
  );

  server.registerPrompt(
    "find_clips_from_transcript",
    {
      title: "Find Best Clips (Clipping Skill)",
      description: "Apply the live Taste & Clipping checklist to an ingested media item.",
      argsSchema: { mediaItemId: z.string() },
    },
    async ({ mediaItemId }) => {
      const skill = await store.getSkill("taste_clipping");
      const media = await store.getMediaItem(mediaItemId);
      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: `Apply Taste & Clipping Skill (v${skill.version}):\n${skill.checklist.map((i) => `- ${i}`).join("\n")}\n\nMedia (${mediaItemId}):\n${media?.transcript ?? media?.rawText ?? "(ingest first)"}\n\nSave picks with analyse_taste_and_clips.`,
            },
          },
        ],
      };
    },
  );

  server.registerPrompt(
    "edit_and_qa_clip",
    {
      title: "Edit & Self-Check Clip",
      description: "Apply the Edit Skill checklist and run prepare_edit_clip_qa.",
      argsSchema: { clipSummary: z.string() },
    },
    async ({ clipSummary }) => {
      const skill = await store.getSkill("edit");
      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: `Apply Edit & Self-Check Skill (v${skill.version}):\n${skill.checklist.map((i) => `- ${i}`).join("\n")}\n\nClip:\n${clipSummary}\n\nCall prepare_edit_clip_qa. Flag anything unfixable with exact reasons.`,
            },
          },
        ],
      };
    },
  );

  server.registerPrompt(
    "draft_channel_posts",
    {
      title: "Draft Posts in Han's Brand Voice",
      description: "Generate LinkedIn Company, X Company, and Contra Community drafts strictly in commercial.a11studio.pro's voice.",
      argsSchema: { sourceSummary: z.string() },
    },
    async ({ sourceSummary }) => {
      const voice = await store.getVoiceProfile();
      return {
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: `Draft 3 platform-native posts for ${voice.domain} from the video's transcript and story. Zero em dashes. Zero corporate words. Zero hashtags on LinkedIn or X.\n\nStep 1 (before writing anything): Read the transcript and what happens in the video, then pick the SINGLE strongest idea, tension, or creative decision someone would actually repeat to a friend. Throw away the rest.\n\nStep 2 (hard rules against amateur recap copy):\n- Never summarize the video chronologically ("first X happens, then Y happens").\n- Never dump timestamps (00:07, 00:12), shot lists, camera moves, aspect ratios, frame rates (24fps), or export resolutions (1920x1080) into social posts. Readers care about the idea, not the export dialog.\n- Show, do not over-explain: pick one vivid human detail and leave room for the reader to picture the rest (anti-description and subtext).\n- Tone traits: ${voice.toneTraits.join("; ")}.\n- Write in plain spoken English (1 to 3 sentence paragraphs, read aloud). Do not put every sentence on its own line. Never copy private notes verbatim or invent facts.\n\nStep 3 (distinct jobs per platform):\n- linkedin_company (120 to 200 words): open with a claim, tension, or observation under 140 chars before the mobile fold -> share the creative risk/decision -> one honest takeaway -> close with a natural question readers can actually answer (never "Agree?" or "Thoughts?"). Put links in the first comment, not the body.\n- x_company (<=280 chars): one standalone, quotable observation that works even without watching the video. No timestamps, no specs, no hashtags, no URL in the main post.\n- contra_community (brief -> rejected obvious choice -> craft/manual review -> clear solo offer): written for founders and creative leads hiring independents. Include relevant tags and addWorkToProfile=true.\n\nThesis: ${voice.coreThesis}\nAvoid: ${voice.bannedCliches.join(", ")}\nProhibited verticals: ${voice.prohibitedVerticals.join(", ")}\n\nSave all three via save_content_drafts.\n\nSource:\n${sourceSummary}`,
            },
          },
        ],
      };
    },
  );

  server.registerPrompt(
    "morning_content_routine",
    {
      title: "Morning Routine",
      description: "Run the daily Cutroom readiness report.",
      argsSchema: {},
    },
    async () => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: "Call run_morning_routine, report pending media, QA-flagged clips, and approved drafts ready for manual posting.",
          },
        },
      ],
    }),
  );

  return server;
}
