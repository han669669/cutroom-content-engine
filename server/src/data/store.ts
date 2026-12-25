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

export interface CutroomStore {
  readonly backend: "convex" | "local_file";
  getSnapshot(): Promise<CutroomDatabase>;
  getVoiceProfile(businessId?: string): Promise<VoiceProfile>;
  listVoiceProfiles(): Promise<VoiceProfile[]>;
  upsertVoiceProfile(profile: VoiceProfile): Promise<VoiceProfile>;
  getSkill(skillId: SkillId, businessId?: string): Promise<SkillPlaybook>;
  listSkills(businessId?: string): Promise<SkillPlaybook[]>;
  upsertSkill(skill: SkillPlaybook): Promise<SkillPlaybook>;
  addMediaItem(item: MediaItem): Promise<MediaItem>;
  getMediaItem(id: string): Promise<MediaItem | undefined>;
  listMediaItems(businessId?: string): Promise<MediaItem[]>;
  updateMediaItem(id: string, patch: Partial<MediaItem>): Promise<MediaItem>;
  addClip(clip: ClipCandidate): Promise<ClipCandidate>;
  listClips(businessId?: string, mediaItemId?: string): Promise<ClipCandidate[]>;
  upsertDraft(draft: ContentDraft): Promise<ContentDraft>;
  getDraft(id: string): Promise<ContentDraft | undefined>;
  listDrafts(filter?: {
    businessId?: string;
    channel?: ChannelId;
    status?: DraftStatus;
  }): Promise<ContentDraft[]>;
  addPublishLog(log: PublishLog): Promise<PublishLog>;
  listPublishLogs(businessId?: string): Promise<PublishLog[]>;
  addNotification(notification: NotificationRecord): Promise<NotificationRecord>;
  listNotifications(businessId?: string): Promise<NotificationRecord[]>;
  addAgentRun(run: AgentRunRecord): Promise<AgentRunRecord>;
  listAgentRuns(businessId?: string): Promise<AgentRunRecord[]>;
}
