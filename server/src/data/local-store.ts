import { constants } from "node:fs";
import { chmod, lstat, mkdir, open, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_BUSINESS_ID, buildSeedDatabase } from "../domain/seed-data.js";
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
import type { CutroomStore } from "./store.js";

export class LocalFileStore implements CutroomStore {
  readonly backend = "local_file" as const;
  private readonly filePath: string;
  private readonly defaultDirectory: boolean;
  private cache: CutroomDatabase | null = null;
  private writeChain: Promise<void> = Promise.resolve();

  constructor(dataDir?: string) {
    const configured = dataDir ?? process.env.CUTROOM_DATA_DIR;
    this.defaultDirectory = configured === undefined;
    const dir = configured ?? ".cutroom-data";
    this.filePath = path.resolve(dir, "store.json");
  }

  private async load(): Promise<CutroomDatabase> {
    if (this.cache) return this.cache;
    const dir = path.dirname(this.filePath);
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const info = await lstat(dir);
    if (!info.isDirectory()) throw new Error("Use a dedicated workspace directory");
    if (process.platform !== "win32" && (info.mode & 0o077)) {
      // Never change permissions on an arbitrary user-supplied shared path.
      if (!this.defaultDirectory) {
        throw new Error("Use a private CUTROOM_DATA_DIR with permissions 0700");
      }
      await chmod(dir, 0o700);
    }
    let file;
    try {
      file = await open(this.filePath, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      const seeded = buildSeedDatabase();
      await this.persist(seeded);
      this.cache = seeded;
      return seeded;
    }
    try {
      const stat = await file.stat();
      if (!stat.isFile() || stat.nlink !== 1) throw new Error("Invalid workspace file");
      if (process.platform !== "win32" && (stat.mode & 0o077)) await file.chmod(0o600);
      this.cache = JSON.parse(await file.readFile("utf8")) as CutroomDatabase;
      return this.cache;
    } finally {
      await file.close();
    }
  }

  private async persist(db: CutroomDatabase): Promise<void> {
    const payload = JSON.stringify(db, null, 2);
    this.writeChain = this.writeChain.then(async () => {
      await mkdir(path.dirname(this.filePath), { recursive: true, mode: 0o700 });
      const tempPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
      await writeFile(tempPath, payload, { encoding: "utf-8", mode: 0o600, flag: "wx" });
      await rename(tempPath, this.filePath);
    });
    await this.writeChain;
  }

  async getSnapshot(): Promise<CutroomDatabase> {
    return structuredClone(await this.load());
  }

  async getVoiceProfile(businessId = DEFAULT_BUSINESS_ID): Promise<VoiceProfile> {
    const db = await this.load();
    const profile = db.voiceProfiles.find((item) => item.businessId === businessId);
    if (!profile) throw new Error(`Voice profile not found for "${businessId}".`);
    return structuredClone(profile);
  }

  async listVoiceProfiles(): Promise<VoiceProfile[]> {
    return structuredClone((await this.load()).voiceProfiles);
  }

  async upsertVoiceProfile(profile: VoiceProfile): Promise<VoiceProfile> {
    const db = await this.load();
    const idx = db.voiceProfiles.findIndex((item) => item.businessId === profile.businessId);
    if (idx >= 0) db.voiceProfiles[idx] = profile;
    else db.voiceProfiles.push(profile);
    await this.persist(db);
    return structuredClone(profile);
  }

  async getSkill(skillId: SkillId, businessId = DEFAULT_BUSINESS_ID): Promise<SkillPlaybook> {
    const db = await this.load();
    const skill = db.skills.find((item) => item.businessId === businessId && item.id === skillId);
    if (!skill) throw new Error(`Skill "${skillId}" not found for "${businessId}".`);
    return structuredClone(skill);
  }

  async listSkills(businessId = DEFAULT_BUSINESS_ID): Promise<SkillPlaybook[]> {
    return structuredClone((await this.load()).skills.filter((item) => item.businessId === businessId));
  }

  async upsertSkill(skill: SkillPlaybook): Promise<SkillPlaybook> {
    const db = await this.load();
    const idx = db.skills.findIndex((item) => item.businessId === skill.businessId && item.id === skill.id);
    if (idx >= 0) db.skills[idx] = skill;
    else db.skills.push(skill);
    await this.persist(db);
    return structuredClone(skill);
  }

  async addMediaItem(item: MediaItem): Promise<MediaItem> {
    const db = await this.load();
    db.mediaItems.unshift(item);
    await this.persist(db);
    return structuredClone(item);
  }

  async getMediaItem(id: string): Promise<MediaItem | undefined> {
    const found = (await this.load()).mediaItems.find((item) => item.id === id);
    return found ? structuredClone(found) : undefined;
  }

  async listMediaItems(businessId = DEFAULT_BUSINESS_ID): Promise<MediaItem[]> {
    return structuredClone((await this.load()).mediaItems.filter((item) => item.businessId === businessId));
  }

  async updateMediaItem(id: string, patch: Partial<MediaItem>): Promise<MediaItem> {
    const db = await this.load();
    const idx = db.mediaItems.findIndex((item) => item.id === id);
    if (idx < 0 || !db.mediaItems[idx]) throw new Error(`Media item "${id}" not found.`);
    const updated: MediaItem = { ...db.mediaItems[idx], ...patch, updatedAt: new Date().toISOString() };
    db.mediaItems[idx] = updated;
    await this.persist(db);
    return structuredClone(updated);
  }

  async addClip(clip: ClipCandidate): Promise<ClipCandidate> {
    const db = await this.load();
    const idx = db.clips.findIndex((item) => item.id === clip.id);
    if (idx >= 0) db.clips[idx] = clip;
    else db.clips.unshift(clip);
    await this.persist(db);
    return structuredClone(clip);
  }

  async listClips(businessId = DEFAULT_BUSINESS_ID, mediaItemId?: string): Promise<ClipCandidate[]> {
    return structuredClone(
      (await this.load()).clips.filter(
        (item) => item.businessId === businessId && (!mediaItemId || item.mediaItemId === mediaItemId),
      ),
    );
  }

  async upsertDraft(draft: ContentDraft): Promise<ContentDraft> {
    const db = await this.load();
    const idx = db.drafts.findIndex((item) => item.id === draft.id);
    if (idx >= 0) db.drafts[idx] = draft;
    else db.drafts.unshift(draft);
    await this.persist(db);
    return structuredClone(draft);
  }

  async getDraft(id: string): Promise<ContentDraft | undefined> {
    const found = (await this.load()).drafts.find((item) => item.id === id);
    return found ? structuredClone(found) : undefined;
  }

  async listDrafts(filter?: {
    businessId?: string;
    channel?: ChannelId;
    status?: DraftStatus;
  }): Promise<ContentDraft[]> {
    const businessId = filter?.businessId ?? DEFAULT_BUSINESS_ID;
    return structuredClone(
      (await this.load()).drafts.filter((item) => {
        if (item.businessId !== businessId) return false;
        if (filter?.channel && item.channel !== filter.channel) return false;
        if (filter?.status && item.status !== filter.status) return false;
        return true;
      }),
    );
  }

  async addPublishLog(log: PublishLog): Promise<PublishLog> {
    const db = await this.load();
    const existing = db.publishLogs.find((item) => item.idempotencyKey === log.idempotencyKey);
    if (existing) return structuredClone(existing);
    db.publishLogs.unshift(log);
    await this.persist(db);
    return structuredClone(log);
  }

  async listPublishLogs(businessId = DEFAULT_BUSINESS_ID): Promise<PublishLog[]> {
    return structuredClone((await this.load()).publishLogs.filter((item) => item.businessId === businessId));
  }

  async addNotification(notification: NotificationRecord): Promise<NotificationRecord> {
    const db = await this.load();
    db.notifications.unshift(notification);
    await this.persist(db);
    return structuredClone(notification);
  }

  async listNotifications(businessId = DEFAULT_BUSINESS_ID): Promise<NotificationRecord[]> {
    return structuredClone((await this.load()).notifications.filter((item) => item.businessId === businessId));
  }

  async addAgentRun(run: AgentRunRecord): Promise<AgentRunRecord> {
    const db = await this.load();
    db.agentRuns.unshift(run);
    if (db.agentRuns.length > 200) db.agentRuns = db.agentRuns.slice(0, 200);
    await this.persist(db);
    return structuredClone(run);
  }

  async listAgentRuns(businessId = DEFAULT_BUSINESS_ID): Promise<AgentRunRecord[]> {
    return structuredClone((await this.load()).agentRuns.filter((item) => item.businessId === businessId));
  }
}
