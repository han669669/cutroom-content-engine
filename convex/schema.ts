import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const channelValidator = v.union(
  v.literal("linkedin_company"),
  v.literal("x_company"),
  v.literal("contra_community"),
);

const draftStatusValidator = v.union(
  v.literal("draft"),
  v.literal("in_review"),
  v.literal("approved"),
  v.literal("scheduled"),
  v.literal("published"),
  v.literal("rejected"),
  v.literal("needs_changes"),
);

export const draftTextValidator = v.object({
  title: v.string(),
  topHook: v.string(),
  body: v.string(),
  urls: v.array(v.string()),
  tags: v.array(v.string()),
  voiceLintJson: v.string(),
  channelValidationJson: v.string(),
  editedByHand: v.optional(v.boolean()),
});

const skillIdValidator = v.union(
  v.literal("taste_clipping"),
  v.literal("edit"),
  v.literal("morning_routine"),
);

export default defineSchema({
  // One row for each workspace, one for each group of networks ("network:<group>") and one for all together ("all").
  researchBudgets: defineTable({
    businessId: v.string(),
    charges: v.array(v.object({ at: v.number(), credits: v.number() })),
    lease: v.optional(v.string()),
    until: v.optional(v.number()),
    cacheKey: v.optional(v.string()),
    result: v.optional(v.string()),
    expires: v.optional(v.number()),
  }).index("by_business", ["businessId"]),

  // Treg calls for each UTC day. Same rows as researchBudgets.
  tregUsage: defineTable({
    businessId: v.string(),
    days: v.array(v.object({ day: v.string(), calls: v.number(), costMicro: v.number() })),
  }).index("by_business", ["businessId"]),

  // One row for each answered Treg call. It holds no search words, address or post.
  tregCalls: defineTable({
    businessId: v.string(),
    tool: v.string(),
    callId: v.string(),
    costMicro: v.number(),
  }).index("by_business", ["businessId"]),

  workspaces: defineTable({
    workspaceId: v.string(),
    keyHash: v.string(),
    // Part of every app connection's identity. A new value ends all older connections and sign-ins.
    // Missing on workspaces from before 27 December 2026 until their key is replaced.
    access: v.optional(v.string()),
    // One of 4,096 groups of networks, for the shared research limit. It does not identify an address.
    // Missing when the network was unknown, and on workspaces that are older than this field.
    networkGroup: v.optional(v.string()),
  })
    .index("by_keyHash", ["keyHash"])
    .index("by_workspaceId", ["workspaceId"]),

  // One row for each new workspace, removed after a day. Source is a hash of the network address.
  workspaceSignups: defineTable({
    source: v.string(),
  }).index("by_source", ["source"]),

  // Text saved by guests, in bytes. One row for each workspace and one row for all guests together.
  guestUsage: defineTable({
    scope: v.string(),
    day: v.string(),
    dayBytes: v.number(),
    totalBytes: v.number(),
  }).index("by_scope", ["scope"]),

  // Web pages read by guests on the owner's Anchor credits. Same rows as guestUsage.
  guestPageReads: defineTable({
    scope: v.string(),
    day: v.string(),
    count: v.number(),
    monthCount: v.number(),
  }).index("by_scope", ["scope"]),

  webResearch: defineTable({
    externalId: v.string(),
    businessId: v.string(),
    question: v.string(),
    status: v.union(v.literal("running"), v.literal("done"), v.literal("failed")),
    resultJson: v.optional(v.string()),
    error: v.optional(v.string()),
    creditsUsed: v.optional(v.number()),
    replayUrl: v.optional(v.string()),
  })
    .index("by_business", ["businessId"])
    .index("by_externalId", ["externalId"]),

  voiceProfiles: defineTable({
    businessId: v.string(),
    slug: v.string(),
    name: v.string(),
    domain: v.string(),
    founderName: v.string(),
    location: v.string(),
    tagline: v.string(),
    coreThesis: v.string(),
    toneTraits: v.array(v.string()),
    writingRules: v.array(v.string()),
    bannedCliches: v.array(v.string()),
    prohibitedVerticals: v.array(v.string()),
    maxAvgSentenceWords: v.number(),
    proofPoints: v.array(v.string()),
    offers: v.array(
      v.object({
        name: v.string(),
        price: v.string(),
        summary: v.string(),
        ctaUrl: v.optional(v.string()),
      }),
    ),
    examplePosts: v.array(v.string()),
    updatedAt: v.string(),
  })
    .index("by_businessId", ["businessId"])
    .index("by_slug", ["slug"]),

  tasteSkills: defineTable({
    skillId: skillIdValidator,
    businessId: v.string(),
    title: v.string(),
    version: v.number(),
    summary: v.string(),
    checklist: v.array(v.string()),
    instructions: v.string(),
    learnings: v.array(v.string()),
    updatedAt: v.string(),
  }).index("by_business_skill", ["businessId", "skillId"]),

  mediaItems: defineTable({
    externalId: v.string(),
    businessId: v.string(),
    type: v.union(
      v.literal("video"),
      v.literal("audio"),
      v.literal("image"),
      v.literal("text"),
      v.literal("link"),
    ),
    title: v.string(),
    sourceUrl: v.optional(v.string()),
    storageId: v.optional(v.id("_storage")),
    rawText: v.optional(v.string()),
    externalLinks: v.array(v.string()),
    linkDossiersJson: v.string(),
    transcript: v.optional(v.string()),
    wordsJson: v.string(),
    fillerCount: v.number(),
    keptPausesJson: v.string(),
    transcriptionProvider: v.union(
      v.literal("local_parser"),
      v.literal("not_applicable"),
    ),
    status: v.union(
      v.literal("ingested"),
      v.literal("needs_analysis"),
      v.literal("clipped"),
      v.literal("archived"),
    ),
    notes: v.optional(v.string()),
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index("by_business", ["businessId"])
    .index("by_externalId", ["externalId"])
    .searchIndex("search_media", {
      searchField: "title",
      filterFields: ["businessId", "type"],
    }),

  clips: defineTable({
    externalId: v.string(),
    businessId: v.string(),
    mediaItemId: v.string(),
    title: v.string(),
    startMs: v.number(),
    endMs: v.number(),
    trimmedLeadInMs: v.number(),
    openingVerbalHook: v.string(),
    topTextHook: v.string(),
    standaloneReason: v.string(),
    retentionDriver: v.string(),
    aspectRatio: v.literal("9:16"),
    framing: v.literal("centre_crop"),
    rawCaptionsJson: v.string(),
    cleanedCaptionsJson: v.string(),
    removedFillers: v.array(v.string()),
    keptPausesJson: v.string(),
    cutOffWordDetected: v.boolean(),
    audioSyncDriftMs: v.number(),
    qaIssuesJson: v.string(),
    qaStatus: v.union(v.literal("pass"), v.literal("auto_fixed"), v.literal("flagged")),
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index("by_business", ["businessId"])
    .index("by_mediaItemId", ["mediaItemId"])
    .index("by_externalId", ["externalId"]),

  drafts: defineTable({
    externalId: v.string(),
    businessId: v.string(),
    channel: channelValidator,
    mediaItemId: v.optional(v.string()),
    clipId: v.optional(v.string()),
    title: v.string(),
    topHook: v.string(),
    body: v.string(),
    urls: v.array(v.string()),
    tags: v.array(v.string()),
    addWorkToProfile: v.optional(v.boolean()),
    mediaAttachmentUrl: v.optional(v.string()),
    status: draftStatusValidator,
    voiceLintJson: v.string(),
    channelValidationJson: v.string(),
    humanFeedback: v.optional(v.string()),
    scheduledFor: v.optional(v.string()),
    publishedUrl: v.optional(v.string()),
    publishedAt: v.optional(v.string()),
    // When the text last changed. A new status changes only updatedAt.
    textAt: v.optional(v.string()),
    // True while the person's own edit is the current text.
    editedByHand: v.optional(v.boolean()),
    // The text before the last change, for Undo.
    previous: v.optional(draftTextValidator),
    createdAt: v.string(),
    updatedAt: v.string(),
  })
    .index("by_business", ["businessId"])
    .index("by_business_channel", ["businessId", "channel"])
    .index("by_business_status", ["businessId", "status"])
    .index("by_externalId", ["externalId"])
    .searchIndex("search_drafts", {
      searchField: "body",
      filterFields: ["businessId", "channel", "status"],
    }),

  draftDocuments: defineTable({
    businessId: v.string(),
    url: v.string(),
    // The document holds every draft text up to this time. Missing on links saved before 28 December 2026.
    syncedAt: v.optional(v.string()),
  }).index("by_business", ["businessId"]),

  publishLogs: defineTable({
    externalId: v.string(),
    businessId: v.string(),
    draftId: v.string(),
    channel: channelValidator,
    action: v.union(
      v.literal("kit_built"),
      v.literal("posted_manually"),
      v.literal("anchor_preview"),
    ),
    provider: v.union(
      v.literal("manual_handoff"),
      v.literal("anchor_browser"),
    ),
    idempotencyKey: v.string(),
    externalUrl: v.optional(v.string()),
    screenshotUrl: v.optional(v.string()),
    message: v.string(),
    createdAt: v.string(),
  })
    .index("by_business", ["businessId"])
    .index("by_idempotencyKey", ["idempotencyKey"]),

  notificationOutbox: defineTable({
    externalId: v.string(),
    businessId: v.string(),
    kind: v.union(
      v.literal("morning_report"),
      v.literal("review_alert"),
    ),
    title: v.string(),
    body: v.string(),
    status: v.union(v.literal("queued_local"), v.literal("recorded")),
    createdAt: v.string(),
  }).index("by_business", ["businessId"]),

  agentRuns: defineTable({
    externalId: v.string(),
    businessId: v.string(),
    operation: v.string(),
    status: v.union(v.literal("ok"), v.literal("warning"), v.literal("error")),
    durationMs: v.number(),
    summary: v.string(),
    createdAt: v.string(),
  }).index("by_business", ["businessId"]),
});
