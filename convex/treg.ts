import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, type ActionCtx } from "./_generated/server";
import { clean, isPublicTopic, TOPIC_RULE } from "./firecrawl";
import { DEFAULT_BUSINESS_ID } from "./owner";
import { reportFailure } from "./reportFailure";

const TIMEOUT_MS = 40_000;
const MAX_ANSWER_CHARS = 3_000_000;
const MAX_POSTS = 10;
const POST_CHARS = 2_000;
const UNAVAILABLE = "Posts could not be read now. Paste the text instead.";

type Tool = "linkedin.user.posts" | "linkedin.company.posts" | "x.user.posts" | "x.search.posts" | "reddit.search.posts";
type Post = { text: string; url: string; date: string | null };
type Reserved = { day: string; network: string | null };

function apiKey(): string | undefined {
  // The key was first saved with a lower-case name.
  return (process.env.TREG_API_KEY ?? process.env.treg_api_key)?.trim() || undefined;
}

// The only place that calls Treg. ":free" stays in the address: such a call stops at Treg's limit and never becomes a paid one.
// The workspace tag comes from the verified connection, so usage can be split by customer.
// Never return Treg's own error text, because it can hold the account's balance or a payment link.
async function callTreg(ctx: ActionCtx, businessId: string, { day, network }: Reserved, tool: Tool, body: object): Promise<any[]> {
  let failure = UNAVAILABLE;
  let answer = "no answer";
  try {
    const response = await fetch(`https://treg.to/call/treg.${tool}:free`, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "X-Treg-Token": apiKey()!,
        "X-Treg-Meta": `customer=${businessId === DEFAULT_BUSINESS_ID ? "owner" : businessId}, feature=${tool}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const code = response.headers.get("X-Treg-Error-Code") ?? "";
    answer = `${response.status} ${/^\w{1,60}$/.test(code) ? code : ""}`.trim();
    const callId = response.headers.get("X-Treg-Call-Id");
    const cost = Number(response.headers.get("X-Treg-Cost-Micro") ?? 0);
    if (callId || cost) {
      await ctx.runMutation(internal.tregBudget.record, {
        businessId, day, network, tool,
        callId: (callId ?? "").slice(0, 100),
        costMicro: Number.isSafeInteger(cost) && cost > 0 ? cost : 0,
      });
    }
    if (response.status === 429) failure = "The free limit for social posts is reached for now. Paste the text instead.";
    if (response.status === 451) failure = "This person does not allow others to read their posts this way.";
    if (!response.ok || !response.body) throw new Error();
    const decoder = new TextDecoder();
    let text = "";
    for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
      text += decoder.decode(chunk, { stream: true });
      if (text.length > MAX_ANSWER_CHARS) throw new Error();
    }
    const posts = JSON.parse(text + decoder.decode())?.output?.posts;
    if (!Array.isArray(posts)) throw new Error();
    return posts;
  } catch {
    // Only the status and Treg's one-word reason, for the owner's Convex logs.
    console.error(`Treg ${tool}: ${answer}`);
    if (failure === UNAVAILABLE) await reportFailure(ctx, "research_failed");
    throw new ConvexError(failure);
  }
}

function first(...values: unknown[]): unknown {
  return values.find((value) => (typeof value === "string" && value.trim()) || typeof value === "number");
}

function dateOf(value: unknown): string | null {
  const time = typeof value === "number" ? value * (value < 1e11 ? 1000 : 1) : typeof value === "string" ? Date.parse(value) : NaN;
  return Number.isFinite(time) && Math.abs(time) < 8e15 ? new Date(time).toISOString().slice(0, 10) : null;
}

function postLink(value: unknown): string {
  try {
    const url = new URL(String(value));
    const known = ["linkedin.com", "x.com", "twitter.com", "reddit.com"].some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`));
    return known && url.protocol === "https:" ? `${url.origin}${url.pathname}` : "";
  } catch {
    return "";
  }
}

// Treg picks the provider for each call, and each provider names its fields in its own way.
function readPost(row: any): Post & { shared: boolean } {
  const old = row?.legacy;
  const text = [
    first(row?.title),
    first(row?.text, row?.content, row?.full_text, row?.selftext, row?.note_tweet?.note_tweet_results?.result?.text, old?.full_text),
  ].filter(Boolean).join("\n");
  return {
    text: text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim(),
    url: postLink(first(row?.url, row?.linkedinUrl, row?.shareUrl)),
    date: dateOf(first(row?.posted_at, row?.postedAt?.date, row?.postedAt, row?.datePublished, row?.created, row?.createdAt, row?.createdUtc, row?.created_at, row?.created_at_iso, row?.created_utc, old?.created_at)),
    // Words that another person wrote, or a reply that needs its context.
    shared: row?.kind === "repost" || !!(row?.is_retweet || row?.isReply || row?.is_reply || row?.is_repost) || /^(RT )?@\w/.test(text),
  };
}

const NOT_X_USERS = /^(home|explore|search|settings|messages|notifications|i|intent|share|hashtag|login|signup|tos|privacy)$/i;

/** Only a LinkedIn profile, a LinkedIn company page or an X profile. The address is built again, so nothing else in it is sent. */
export function parseProfile(raw: string): { tool: Tool; body: object } | null {
  try {
    const url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`);
    const host = url.hostname.toLowerCase();
    const [kind, name = ""] = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    if (host === "linkedin.com" || host.endsWith(".linkedin.com")) {
      if (!/^[\p{L}\p{M}\p{N}_.&'’-]{1,120}$/u.test(name)) return null;
      const link = `https://www.linkedin.com/${kind}/${encodeURIComponent(name)}`;
      if (kind === "in") return { tool: "linkedin.user.posts", body: { linkedin_url: link, limit: MAX_POSTS } };
      if (kind === "company") return { tool: "linkedin.company.posts", body: { linkedin_url: link, limit: MAX_POSTS } };
      return null;
    }
    if (/^((www|mobile)\.)?(x|twitter)\.com$/.test(host) && /^\w{1,15}$/.test(kind ?? "") && !NOT_X_USERS.test(kind)) {
      return { tool: "x.user.posts", body: { username: kind } };
    }
  } catch {
    // Not an address.
  }
  return null;
}

export const readProfile = internalAction({
  args: { businessId: v.string(), profile: v.string() },
  handler: async (ctx, { businessId, profile }): Promise<{ posts: Post[]; warning?: string }> => {
    const target = parseProfile(profile);
    if (!target) throw new ConvexError("Use a LinkedIn profile, a LinkedIn company page or an X profile, for example linkedin.com/in/your-name.");
    if (!apiKey()) throw new ConvexError(UNAVAILABLE);
    const reserved = await ctx.runMutation(internal.tregBudget.reserve, { businessId, calls: 1 });
    if ("error" in reserved) throw new ConvexError(reserved.error);
    const posts = (await callTreg(ctx, businessId, reserved, target.tool, target.body))
      .map(readPost)
      .filter((post) => post.text && !post.shared)
      .slice(0, MAX_POSTS)
      .map(({ text, url, date }) => ({ text: text.slice(0, POST_CHARS), url, date }));
    return posts.length ? { posts } : { posts, warning: "No public posts found. Ask the user to paste a post." };
  },
});

const WINDOW_DAYS = { day: 1, week: 7, month: 31 };

type Source = { title: string; url: string; date: string | null; evidence: string; kind: "post" };

export const searchPosts = internalAction({
  args: { businessId: v.string(), topic: v.string(), window: v.union(v.literal("day"), v.literal("week"), v.literal("month")) },
  handler: async (ctx, { businessId, topic, window }): Promise<{ sources: Source[]; cached: boolean; warning?: string }> => {
    const empty = (warning: string) => ({ sources: [], cached: false, warning });
    const q = topic.trim().replace(/\s+/g, " ");
    if (!isPublicTopic(q)) return empty(TOPIC_RULE);
    if (!apiKey()) return empty(UNAVAILABLE);
    const reserved = await ctx.runMutation(internal.tregBudget.reserve, { businessId, calls: 2 });
    if ("error" in reserved) return empty(reserved.error);
    const sites = [["X", "x.search.posts"], ["Reddit", "reddit.search.posts"]] as const;
    const answers = await Promise.allSettled(sites.map(([, tool]) => callTreg(ctx, businessId, reserved, tool, { q })));
    const oldest = new Date(Date.now() - WINDOW_DAYS[window] * 86_400_000).toISOString().slice(0, 10);
    const sources = answers.flatMap((answer, i) =>
      answer.status === "rejected" ? [] : answer.value
        .map(readPost)
        // Names, handles and links in the text are not needed. The link to the post shows who wrote it.
        .map((post) => ({ title: `Post on ${sites[i]![0]}`, url: post.url, date: post.date, evidence: clean(post.text.replace(/https?:\/\/\S+|\/?\bu\/\w+|@\w+/g, " "), 400), kind: "post" as const }))
        .filter((post) => post.url && post.evidence && post.date && post.date >= oldest)
        .slice(0, 5),
    );
    const failed = answers.flatMap((answer, i) => (answer.status === "rejected" ? [`${sites[i]![0]}: ${answer.reason instanceof ConvexError ? answer.reason.data : UNAVAILABLE}`] : []));
    if (!sources.length && !failed.length) failed.push("No posts found in this time. Try a longer time or other words.");
    return { sources, cached: false, ...(failed.length ? { warning: failed.join(" ") } : {}) };
  },
});
