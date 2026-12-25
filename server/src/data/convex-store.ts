import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import type {
  AgentRunRecord,
  ChannelId,
  ClipCandidate,
  ContentDraft,
  CutroomDatabase,
  DraftStatus,
  MediaItem,
  NotificationRecord,
  PublishLog,
  SkillId,
  SkillPlaybook,
  VoiceProfile,
} from "../domain/types.js";
import { logger } from "../logger.js";
import { LocalFileStore } from "./local-store.js";
import type { CutroomStore } from "./store.js";

const upsertVoiceRef = makeFunctionReference<"mutation">("businesses:upsert");
const upsertSkillRef = makeFunctionReference<"mutation">("skills:upsert");
const upsertMediaRef = makeFunctionReference<"mutation">("media:upsert");
const upsertClipRef = makeFunctionReference<"mutation">("clips:upsert");
const upsertDraftRef = makeFunctionReference<"mutation">("drafts:upsert");
const enqueueNotifRef = makeFunctionReference<"mutation">("notifications:enqueue");
const logPublishRef = makeFunctionReference<"mutation">("notifications:logPublish");

export class ConvexBackedStore implements CutroomStore {
  readonly backend = "convex" as const;
  private readonly client: ConvexHttpClient;
  private readonly cache: LocalFileStore;

  constructor(convexUrl: string, dataDir?: string) {
    this.client = new ConvexHttpClient(convexUrl);
    this.cache = new LocalFileStore(dataDir);
  }

  private async mirror(label: string, fn: () => Promise<unknown>): Promise<void> {
    try {
      await fn();
    } catch (error) {
      logger.warn(`Convex mirror failed for ${label}`, {
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  getSnapshot(): Promise<CutroomDatabase> {
    return this.cache.getSnapshot();
  }

  getVoiceProfile(businessId?: string): Promise<VoiceProfile> {
    return this.cache.getVoiceProfile(businessId);
  }

  listVoiceProfiles(): Promise<VoiceProfile[]> {
    return this.cache.listVoiceProfiles();
  }

  async upsertVoiceProfile(profile: VoiceProfile): Promise<VoiceProfile> {
    const saved = await this.cache.upsertVoiceProfile(profile);
    await this.mirror("businesses:upsert", () =>
      this.client.mutation(upsertVoiceRef, {
        businessId: saved.businessId,
        slug: saved.slug,
        name: saved.name,
        domain: saved.domain,
        founderName: saved.founderName,
        location: saved.location,
        tagline: saved.tagline,
        coreThesis: saved.coreThesis,
        toneTraits: saved.toneTraits,
        writingRules: saved.writingRules,
        bannedCliches: saved.bannedCliches,
        prohibitedVerticals: saved.prohibitedVerticals,
        maxAvgSentenceWords: saved.maxAvgSentenceWords,
        proofPoints: saved.proofPoints,
        offers: saved.offers,
        examplePosts: saved.examplePosts,
      }),
    );
    return saved;
  }

  getSkill(skillId: SkillId, businessId?: string): Promise<SkillPlaybook> {
    return this.cache.getSkill(skillId, businessId);
  }

  listSkills(businessId?: string): Promise<SkillPlaybook[]> {
    return this.cache.listSkills(businessId);
  }

  async upsertSkill(skill: SkillPlaybook): Promise<SkillPlaybook> {
    const saved = await this.cache.upsertSkill(skill);
    await this.mirror("skills:upsert", () =>
      this.client.mutation(upsertSkillRef, {
        skillId: saved.id,
        businessId: saved.businessId,
        title: saved.title,
        version: saved.version,
        summary: saved.summary,
        checklist: saved.checklist,
        instructions: saved.instructions,
        learnings: saved.learnings,
      }),
    );
    return saved;
  }

  async addMediaItem(item: MediaItem): Promise<MediaItem> {
    const saved = await this.cache.addMediaItem(item);
    await this.mirror("media:upsert", () =>
      this.client.mutation(upsertMediaRef, {
        externalId: saved.id,
        businessId: saved.businessId,
        type: saved.type,
        title: saved.title,
        sourceUrl: saved.sourceUrl,
        rawText: saved.rawText,
        externalLinks: saved.externalLinks,
        linkDossiersJson: JSON.stringify(saved.linkDossiers),
        transcript: saved.transcript,
        wordsJson: JSON.stringify(saved.words),
        fillerCount: saved.fillerCount,
        keptPausesJson: JSON.stringify(saved.keptPauses),
        transcriptionProvider: saved.transcriptionProvider,
        status: saved.status,
        notes: saved.notes,
      }),
    );
    return saved;
  }

  getMediaItem(id: string): Promise<MediaItem | undefined> {
    return this.cache.getMediaItem(id);
  }

  listMediaItems(businessId?: string): Promise<MediaItem[]> {
    return this.cache.listMediaItems(businessId);
  }

  async updateMediaItem(id: string, patch: Partial<MediaItem>): Promise<MediaItem> {
    const saved = await this.cache.updateMediaItem(id, patch);
    await this.mirror("media:upsert", () =>
      this.client.mutation(upsertMediaRef, {
        externalId: saved.id,
        businessId: saved.businessId,
        type: saved.type,
        title: saved.title,
        sourceUrl: saved.sourceUrl,
        rawText: saved.rawText,
        externalLinks: saved.externalLinks,
        linkDossiersJson: JSON.stringify(saved.linkDossiers),
        transcript: saved.transcript,
        wordsJson: JSON.stringify(saved.words),
        fillerCount: saved.fillerCount,
        keptPausesJson: JSON.stringify(saved.keptPauses),
        transcriptionProvider: saved.transcriptionProvider,
        status: saved.status,
        notes: saved.notes,
      }),
    );
    return saved;
  }

  async addClip(clip: ClipCandidate): Promise<ClipCandidate> {
    const saved = await this.cache.addClip(clip);
    await this.mirror("clips:upsert", () =>
      this.client.mutation(upsertClipRef, {
        externalId: saved.id,
        businessId: saved.businessId,
        mediaItemId: saved.mediaItemId,
        title: saved.title,
        startMs: saved.startMs,
        endMs: saved.endMs,
        trimmedLeadInMs: saved.trimmedLeadInMs,
        openingVerbalHook: saved.openingVerbalHook,
        topTextHook: saved.topTextHook,
        standaloneReason: saved.standaloneReason,
        retentionDriver: saved.retentionDriver,
        aspectRatio: saved.aspectRatio,
        framing: saved.framing,
        rawCaptionsJson: JSON.stringify(saved.rawCaptions),
        cleanedCaptionsJson: JSON.stringify(saved.cleanedCaptions),
        removedFillers: saved.removedFillers,
        keptPausesJson: JSON.stringify(saved.keptPauses),
        cutOffWordDetected: saved.cutOffWordDetected,
        audioSyncDriftMs: saved.audioSyncDriftMs,
        qaIssuesJson: JSON.stringify(saved.qaIssues),
        qaStatus: saved.qaStatus,
      }),
    );
    return saved;
  }

  listClips(businessId?: string, mediaItemId?: string): Promise<ClipCandidate[]> {
    return this.cache.listClips(businessId, mediaItemId);
  }

  async upsertDraft(draft: ContentDraft): Promise<ContentDraft> {
    const saved = await this.cache.upsertDraft(draft);
    await this.mirror("drafts:upsert", () =>
      this.client.mutation(upsertDraftRef, {
        externalId: saved.id,
        businessId: saved.businessId,
        channel: saved.channel,
        mediaItemId: saved.mediaItemId,
        clipId: saved.clipId,
        title: saved.title,
        topHook: saved.topHook,
        body: saved.body,
        urls: saved.urls,
        tags: saved.tags,
        addWorkToProfile: saved.addWorkToProfile,
        mediaAttachmentUrl: saved.mediaAttachmentUrl,
        status: saved.status,
        voiceLintJson: JSON.stringify(saved.voiceLint),
        channelValidationJson: JSON.stringify(saved.channelValidation),
        humanFeedback: saved.humanFeedback,
        scheduledFor: saved.scheduledFor,
        publishedUrl: saved.publishedUrl,
        publishedAt: saved.publishedAt,
      }),
    );
    return saved;
  }

  getDraft(id: string): Promise<ContentDraft | undefined> {
    return this.cache.getDraft(id);
  }

  listDrafts(filter?: {
    businessId?: string;
    channel?: ChannelId;
    status?: DraftStatus;
  }): Promise<ContentDraft[]> {
    return this.cache.listDrafts(filter);
  }

  async addPublishLog(log: PublishLog): Promise<PublishLog> {
    const saved = await this.cache.addPublishLog(log);
    await this.mirror("notifications:logPublish", () =>
      this.client.mutation(logPublishRef, {
        externalId: saved.id,
        businessId: saved.businessId,
        draftId: saved.draftId,
        channel: saved.channel,
        action: saved.action,
        provider: saved.provider,
        idempotencyKey: saved.idempotencyKey,
        externalUrl: saved.externalUrl,
        screenshotUrl: saved.screenshotUrl,
        message: saved.message,
      }),
    );
    return saved;
  }

  listPublishLogs(businessId?: string): Promise<PublishLog[]> {
    return this.cache.listPublishLogs(businessId);
  }

  async addNotification(notification: NotificationRecord): Promise<NotificationRecord> {
    const saved = await this.cache.addNotification(notification);
    await this.mirror("notifications:enqueue", () =>
      this.client.mutation(enqueueNotifRef, {
        externalId: saved.id,
        businessId: saved.businessId,
        kind: saved.kind,
        title: saved.title,
        body: saved.body,
        status: saved.status,
      }),
    );
    return saved;
  }

  listNotifications(businessId?: string): Promise<NotificationRecord[]> {
    return this.cache.listNotifications(businessId);
  }

  addAgentRun(run: AgentRunRecord): Promise<AgentRunRecord> {
    return this.cache.addAgentRun(run);
  }

  listAgentRuns(businessId?: string): Promise<AgentRunRecord[]> {
    return this.cache.listAgentRuns(businessId);
  }
}

export function createStore(): CutroomStore {
  const convexUrl = process.env.CONVEX_URL?.trim();
  if (convexUrl) {
    return new ConvexBackedStore(convexUrl, process.env.CUTROOM_DATA_DIR);
  }
  return new LocalFileStore(process.env.CUTROOM_DATA_DIR);
}
