export type ChannelId = "linkedin_company" | "x_company" | "contra_community";
export type SkillId = "taste_clipping" | "edit" | "morning_routine";
export type StudioTab = "queue" | "ingest" | "voice" | "routines" | "connect";

export interface VoiceProfile {
  id: string;
  businessId: string;
  slug: string;
  name: string;
  domain: string;
  founderName: string;
  location: string;
  tagline: string;
  coreThesis: string;
  toneTraits: string[];
  writingRules: string[];
  bannedCliches: string[];
  prohibitedVerticals: string[];
  maxAvgSentenceWords: number;
  proofPoints: string[];
  offers: Array<{ name: string; price: string; summary: string; ctaUrl?: string }>;
  examplePosts: string[];
  updatedAt: string;
}

export interface SkillPlaybook {
  id: SkillId;
  title: string;
  version: number;
  summary: string;
  checklist: string[];
  instructions: string;
  learnings: string[];
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  type: "video" | "audio" | "image" | "text" | "link";
  title: string;
  sourceUrl?: string;
  rawText?: string;
  externalLinks: string[];
  linkDossiers: Array<{
    url: string;
    title: string;
    excerpt: string;
    source: string;
    error?: string;
  }>;
  transcript?: string;
  fillerCount: number;
  keptPauses: Array<{ startMs: number; endMs: number; durationMs: number; reason?: string }>;
  transcriptionProvider: string;
  status: string;
  notes?: string;
  createdAt: string;
}

export interface ClipCandidate {
  id: string;
  mediaItemId: string;
  title: string;
  startMs: number;
  endMs: number;
  trimmedLeadInMs: number;
  openingVerbalHook: string;
  topTextHook: string;
  standaloneReason: string;
  retentionDriver: string;
  aspectRatio: "9:16";
  framing: "centre_crop";
  cleanedCaptions: Array<{ startMs: number; endMs: number; text: string }>;
  removedFillers: string[];
  cutOffWordDetected: boolean;
  audioSyncDriftMs: number;
  qaIssues: Array<{
    code: string;
    severity: "error" | "warning" | "auto_fixed";
    message: string;
    fixApplied?: string;
    reasonUnfixable?: string;
  }>;
  qaStatus: "pass" | "auto_fixed" | "flagged";
}

export interface ContentDraft {
  id: string;
  channel: ChannelId;
  title: string;
  topHook: string;
  body: string;
  urls: string[];
  tags: string[];
  addWorkToProfile?: boolean;
  status: "draft" | "in_review" | "approved" | "scheduled" | "published" | "rejected" | "needs_changes";
  voiceLint: {
    score: number;
    avgSentenceWords: number;
    warnings: string[];
    violations: string[];
    passed: boolean;
  };
  channelValidation: {
    channel: ChannelId;
    charCount: number;
    charLimit: number;
    hasUrl: boolean;
    warnings: string[];
    violations: string[];
    passed: boolean;
  };
  humanFeedback?: string;
  publishedUrl?: string;
  updatedAt: string;
}

export interface ManualDeliveryKit {
  draftId: string;
  channel: ChannelId;
  channelLabel: string;
  composeUrl: string;
  copyText: string;
  topHook: string;
  tags: string[];
  addWorkToProfile: boolean;
  steps: string[];
  screenshotUrl?: string;
  note: string;
}

export interface NotificationRecord {
  id: string;
  kind: string;
  title: string;
  body: string;
  status: string;
  createdAt: string;
}

export interface PublishLog {
  id: string;
  draftId: string;
  channel: ChannelId;
  action: string;
  provider: string;
  message: string;
  screenshotUrl?: string;
  externalUrl?: string;
  createdAt: string;
}

export interface IntegrationStatus {
  id: string;
  label: string;
  configured: boolean;
  mode: "live" | "fallback" | "manual_kit";
  detail: string;
}

export interface StudioSnapshot {
  voiceProfiles: VoiceProfile[];
  skills: SkillPlaybook[];
  mediaItems: MediaItem[];
  clips: ClipCandidate[];
  drafts: ContentDraft[];
  publishLogs: PublishLog[];
  notifications: NotificationRecord[];
}

export interface StudioPayload {
  tagline?: string;
  backend: "convex" | "local_file";
  authMode?: string;
  snapshot: StudioSnapshot;
  integrations: IntegrationStatus[];
  initialTab?: StudioTab;
  initialChannel?: ChannelId | "all";
  initialDraftId?: string | null;
}

export interface StudioActions {
  refresh(): Promise<void>;
  reviewDraft(input: {
    draftId: string;
    decision: "approve" | "needs_changes" | "reject" | "edit";
    humanFeedback?: string;
    updatedTopHook?: string;
    updatedBody?: string;
  }): Promise<void>;
  buildManualKit(input: { draftId: string; useAnchorPreview?: boolean }): Promise<ManualDeliveryKit>;
  markPostedManually(input: { draftId: string; publishedUrl?: string }): Promise<void>;
  ingestMedia(input: {
    type: "video" | "audio" | "image" | "text" | "link";
    title: string;
    sourceUrl?: string;
    rawText?: string;
  }): Promise<void>;
  runClipQa(input: {
    title: string;
    openingVerbalHook: string;
    topTextHook: string;
    captionText: string;
    cutOffWordDetected: boolean;
    audioSyncDriftMs: number;
  }): Promise<void>;
  updateSkill(input: { skillId: SkillId; learning?: string; instructions?: string }): Promise<void>;
  runMorningRoutine(): Promise<void>;
  askClaude?: (prompt: string) => void;
  toggleFullscreen?: () => void;
}
