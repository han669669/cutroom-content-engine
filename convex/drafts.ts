import { internalQuery, internalMutation, type QueryCtx } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Doc } from "./_generated/dataModel";

const MAX_LISTED = 100;

async function findInWorkspace(ctx: QueryCtx, businessId: string, externalId: string) {
  const found = await ctx.db
    .query("drafts")
    .withIndex("by_externalId", (q) => q.eq("externalId", externalId))
    .first();
  return found?.businessId === businessId ? found : null;
}

// The version of a draft is its updatedAt, so two changes must never share one.
function nextVersion(existing: Doc<"drafts"> | null): string {
  const last = existing ? Date.parse(existing.updatedAt) : 0;
  return new Date(Math.max(Date.now(), last + 1)).toISOString();
}

function textOf(d: Doc<"drafts">) {
  const { title, topHook, body, urls, tags, voiceLintJson, channelValidationJson, editedByHand } = d;
  return { title, topHook, body, urls, tags, voiceLintJson, channelValidationJson, editedByHand };
}

export const listByBusiness = internalQuery({
  args: { businessId: v.string(), before: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const last = args.before ? await findInWorkspace(ctx, args.businessId, args.before) : null;
    if (args.before && !last) throw new ConvexError("Draft not found.");
    return await ctx.db
      .query("drafts")
      .withIndex("by_business", (q) => {
        const inWorkspace = q.eq("businessId", args.businessId);
        return last ? inWorkspace.lt("_creationTime", last._creationTime) : inWorkspace;
      })
      .order("desc")
      .take(MAX_LISTED);
  },
});

export const getByExternalId = internalQuery({
  args: { businessId: v.string(), externalId: v.string() },
  handler: async (ctx, args) => await findInWorkspace(ctx, args.businessId, args.externalId),
});

export const searchBody = internalQuery({
  args: {
    businessId: v.string(),
    searchQuery: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("drafts")
      .withSearchIndex("search_drafts", (q) =>
        q.search("body", args.searchQuery).eq("businessId", args.businessId),
      )
      .take(20);
  },
});

export const upsert = internalMutation({
  args: {
    externalId: v.string(),
    businessId: v.string(),
    channel: v.union(
      v.literal("linkedin_company"),
      v.literal("x_company"),
      v.literal("contra_community"),
    ),
    mediaItemId: v.optional(v.string()),
    clipId: v.optional(v.string()),
    title: v.string(),
    topHook: v.string(),
    body: v.string(),
    urls: v.array(v.string()),
    tags: v.array(v.string()),
    addWorkToProfile: v.optional(v.boolean()),
    mediaAttachmentUrl: v.optional(v.string()),
    status: v.union(
      v.literal("draft"),
      v.literal("in_review"),
      v.literal("approved"),
      v.literal("scheduled"),
      v.literal("published"),
      v.literal("rejected"),
      v.literal("needs_changes"),
    ),
    voiceLintJson: v.string(),
    channelValidationJson: v.string(),
    humanFeedback: v.optional(v.string()),
    scheduledFor: v.optional(v.string()),
    publishedUrl: v.optional(v.string()),
    publishedAt: v.optional(v.string()),
    // The updatedAt that the writer read. A newer draft refuses the write.
    basedOn: v.optional(v.string()),
    byHand: v.optional(v.boolean()),
    // A save of text never takes back "I posted it". Only a status change does.
    keepPosted: v.optional(v.boolean()),
  },
  handler: async (ctx, { basedOn, byHand, keepPosted, ...args }) => {
    const existing = await ctx.db
      .query("drafts")
      .withIndex("by_externalId", (q) => q.eq("externalId", args.externalId))
      .first();
    const now = nextVersion(existing);
    // An ID from another workspace must look the same as an unknown ID.
    if (existing && existing.businessId !== args.businessId) {
      throw new ConvexError("Draft not found.");
    }
    if (existing) {
      const newText = existing.body !== args.body;
      // Without a version, only a change to the person's own text is refused. byHand is a claim of the caller, so it opens nothing.
      if (basedOn ? basedOn !== existing.updatedAt : newText && existing.editedByHand) {
        return { saved: false, updatedAt: existing.updatedAt, status: existing.status };
      }
      const { title, urls, tags } = args;
      const newDetails = JSON.stringify([title, urls, tags]) !== JSON.stringify([existing.title, existing.urls, existing.tags]);
      // Undo must always lead back to the person's own words, also when the assistant saves twice in a row.
      const keepsHandEdit = !byHand && !existing.editedByHand && existing.previous?.editedByHand;
      // Undo is for the text. New details with the same text also apply to the earlier text, so Undo cannot remove them.
      const change = newText
        ? { textAt: now, editedByHand: byHand ?? false, previous: keepsHandEdit ? existing.previous : textOf(existing) }
        : newDetails
          ? { textAt: now, previous: existing.previous && { ...existing.previous, title, urls, tags } }
          : {};
      // A person can take back "I posted it". The address and time of that post then no longer apply.
      const wasPosted = existing.status === "published";
      const status = wasPosted && keepPosted ? existing.status : args.status;
      const notPosted = wasPosted && status !== "published" ? { publishedUrl: undefined, publishedAt: undefined } : {};
      await ctx.db.patch(existing._id, { ...args, status, ...notPosted, ...change, updatedAt: now });
      return { saved: true, updatedAt: now, status };
    }
    await ctx.db.insert("drafts", { ...args, textAt: now, editedByHand: byHand ?? false, createdAt: now, updatedAt: now });
    return { saved: true, updatedAt: now, status: args.status };
  },
});

// Swaps the current text with the text before it, so a second Undo brings the change back.
export const undo = internalMutation({
  args: { businessId: v.string(), externalId: v.string(), basedOn: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const draft = await findInWorkspace(ctx, args.businessId, args.externalId);
    if (!draft) throw new ConvexError("Draft not found.");
    if (!draft.previous) throw new ConvexError("This draft has no earlier version.");
    if (args.basedOn && args.basedOn !== draft.updatedAt) throw new ConvexError("This draft just changed. Look at it, then try again.");
    const now = nextVersion(draft);
    const status = draft.status === "published" ? draft.status : ("in_review" as const);
    await ctx.db.patch(draft._id, { ...draft.previous, previous: textOf(draft), status, editedByHand: draft.previous.editedByHand ?? false, textAt: now, updatedAt: now });
    return { body: draft.previous.body, status, updatedAt: now };
  },
});

export const getDocument = internalQuery({
  args: { businessId: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("draftDocuments")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .unique();
    return row ? { url: row.url, syncedAt: row.syncedAt } : null;
  },
});

export const saveDocument = internalMutation({
  args: { businessId: v.string(), url: v.string(), syncedAt: v.string() },
  handler: async (ctx, args) => {
    const row = await ctx.db
      .query("draftDocuments")
      .withIndex("by_business", (q) => q.eq("businessId", args.businessId))
      .unique();
    if (row) await ctx.db.patch(row._id, args);
    else await ctx.db.insert("draftDocuments", args);
  },
});
