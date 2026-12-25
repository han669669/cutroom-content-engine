export type ChannelId = "linkedin_company" | "x_company" | "contra_community";

export type SkillId = "taste_clipping" | "edit" | "morning_routine";

export type MediaType = "video" | "audio" | "image" | "text" | "link";

export type DraftStatus =
  | "draft"
  | "in_review"
  | "approved"
  | "scheduled"
  | "published"
  | "rejected"
  | "needs_changes";

export type QaIssueSeverity = "error" | "warning" | "auto_fixed";

export interface OfferSummary {
  name: string;
  price: string;
  summary: string;
  ctaUrl?: string;
}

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
  offers: OfferSummary[];
  examplePosts: string[];
  updatedAt: string;
}

export interface SkillPlaybook {
  id: SkillId;
  businessId: string;
  title: string;
  version: number;
  summary: string;
  checklist: string[];
  instructions: string;
  learnings: string[];
  updatedAt: string;
}

export interface TranscriptWord {
  text: string;
  startMs: number;
  endMs: number;
  confidence?: number;
  isFiller?: boolean;
  speaker?: string;
}

export interface PauseSegment {
  startMs: number;
  endMs: number;
  durationMs: number;
  intentionalLanding: boolean;
  reason?: string;
}

export interface LinkDossier {
  url: string;
  title: string;
  excerpt: string;
  source: "anchor_browser" | "safe_fetch" | "blocked";
  fetchedAt: string;
  error?: string;
}

export interface MediaItem {
  id: string;
  businessId: string;
  type: MediaType;
  title: string;
  sourceUrl?: string;
  storageId?: string;
  rawText?: string;
  externalLinks: string[];
  linkDossiers: LinkDossier[];
  transcript?: string;
  words: TranscriptWord[];
  fillerCount: number;
  keptPauses: PauseSegment[];
  transcriptionProvider: "local_parser" | "not_applicable";
  status: "ingested" | "needs_analysis" | "clipped" | "archived";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QaIssue {
  code: string;
  severity: QaIssueSeverity;
  message: string;
  fixApplied?: string;
  reasonUnfixable?: string;
}

export interface CaptionCue {
  startMs: number;
  endMs: number;
  text: string;
}

export interface ClipCandidate {
  id: string;
  businessId: string;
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
  rawCaptions: CaptionCue[];
  cleanedCaptions: CaptionCue[];
  removedFillers: string[];
  keptPauses: PauseSegment[];
  cutOffWordDetected: boolean;
  audioSyncDriftMs: number;
  qaIssues: QaIssue[];
  qaStatus: "pass" | "auto_fixed" | "flagged";
  createdAt: string;
  updatedAt: string;
}

export interface VoiceLintResult {
  score: number;
  avgSentenceWords: number;
  warnings: string[];
  violations: string[];
  passed: boolean;
}

export interface ChannelValidationResult {
  channel: ChannelId;
  charCount: number;
  charLimit: number;
  hasUrl: boolean;
  warnings: string[];
  violations: string[];
  passed: boolean;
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

export interface ContentDraft {
  id: string;
  businessId: string;
  channel: ChannelId;
  mediaItemId?: string;
  clipId?: string;
  title: string;
  topHook: string;
  body: string;
  urls: string[];
  tags: string[];
  addWorkToProfile?: boolean;
  mediaAttachmentUrl?: string;
  status: DraftStatus;
  voiceLint: VoiceLintResult;
  channelValidation: ChannelValidationResult;
  humanFeedback?: string;
  scheduledFor?: string;
  publishedUrl?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublishLog {
  id: string;
  businessId: string;
  draftId: string;
  channel: ChannelId;
  action: "kit_built" | "posted_manually" | "anchor_preview";
  provider: "manual_handoff" | "anchor_browser";
  idempotencyKey: string;
  externalUrl?: string;
  screenshotUrl?: string;
  message: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  businessId: string;
  kind: "morning_report" | "review_alert";
  title: string;
  body: string;
  status: "queued_local" | "recorded";
  createdAt: string;
}

export interface AgentRunRecord {
  id: string;
  businessId: string;
  operation: string;
  status: "ok" | "warning" | "error";
  durationMs: number;
  summary: string;
  createdAt: string;
}

export interface IntegrationStatus {
  id: "convex" | "anchorbrowser" | "linkedin" | "x" | "contra";
  label: string;
  configured: boolean;
  mode: "live" | "fallback" | "manual_kit";
  detail: string;
}

export interface CutroomDatabase {
  voiceProfiles: VoiceProfile[];
  skills: SkillPlaybook[];
  mediaItems: MediaItem[];
  clips: ClipCandidate[];
  drafts: ContentDraft[];
  publishLogs: PublishLog[];
  notifications: NotificationRecord[];
  agentRuns: AgentRunRecord[];
}
