import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";
import { assertSafeExternalUrl } from "../server/src/domain/public-url";
import { RUN_CREDITS } from "./researchBudget";
import { reportFailure } from "./reportFailure";

const providerDomains = ["linkedin.com", "instagram.com", "tiktok.com", "x.com", "twitter.com"];

function billed(value: unknown, fallback: number) {
  const amount = Number(value);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : fallback;
}

type Source = { title: string; url: string; date: string | null; evidence: string; kind: "snippet" | "page" };
type Result = { sources: Source[]; cached: boolean; warning?: string };
const unavailable = "Research unavailable. Use a public source you already have.";
const sensitive = /@|https?:|www\.|(?:token|password|secret|api[-_ ]?key|bearer)\b|[a-z0-9_-]{32,}|(?:\d[ -]?){8,}/i;

export function clean(value: unknown, limit: number) {
  if (typeof value !== "string") return "";
  return value.slice(0, 8000).replace(/<[^>]*>/g, " ").replace(/\[[^\]\n]{0,250}]\([^)\n]{0,500}\)/g, " ")
    .split(/\r?\n/).filter(line => !sensitive.test(line) && !/ignore (all |the )?(prior|previous)|system prompt|call (the )?tool/i.test(line))
    .join(" ").replace(/\s+/g, " ").trim().slice(0, limit);
}

export const TOPIC_RULE = "Use a short public topic only. No links, identifiers, or personal details.";

export function isPublicTopic(query: string): boolean {
  return query.length >= 3 && query.length <= 120 && !sensitive.test(query) && /^[\p{L}\p{M}\p{N} ,.'’&-]+$/u.test(query);
}

function reportedDate(value: unknown) {
  if (typeof value !== "string" || value.length > 50) return null;
  if (/^\d+ (minute|hour|day|week|month)s? ago$/i.test(value)) return value;
  return Number.isFinite(Date.parse(value)) && /^[\w ,:+./-]+$/.test(value) ? value : null;
}

function publicLink(value: unknown) {
  if (typeof value !== "string" || value.length > 500) return;
  try {
    const url = assertSafeExternalUrl(value);
    if (providerDomains.some(domain => url.hostname === domain || url.hostname.endsWith(`.${domain}`))) return;
    if (url.protocol !== "https:" || url.port || url.search || url.hash ||
        !/\.[a-z]{2,}$/i.test(url.hostname) || /\.(test|invalid|lan|home|corp|arpa|onion)$/i.test(url.hostname) ||
        sensitive.test(decodeURIComponent(url.pathname)) || /\.(pdf|docx?|xlsx?|pptx?|zip)$/i.test(url.pathname)) return;
    return url;
  } catch {
    return;
  }
}

async function request(endpoint: "search" | "scrape", body: object) {
  const response = await fetch(`https://api.firecrawl.dev/v2/${endpoint}`, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(12_000),
    headers: { Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok || !response.body) throw new Error(unavailable);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    if (text.length > 500_000) {
      await reader.cancel();
      throw new Error(unavailable);
    }
  }
  const data = JSON.parse(text + decoder.decode());
  if (data?.success !== true || !data.data) throw new Error(unavailable);
  return data;
}

export const search = internalAction({
  args: {
    businessId: v.string(), topic: v.string(),
    source: v.union(v.literal("web"), v.literal("news")),
    window: v.union(v.literal("day"), v.literal("week"), v.literal("month")),
  },
  handler: async (ctx, { businessId, topic, source, window }): Promise<Result> => {
    const empty = (warning: string) => ({ sources: [], cached: false, warning });
    const query = topic.trim().replace(/\s+/g, " ");
    if (!isPublicTopic(query)) return empty(TOPIC_RULE);
    if (!process.env.FIRECRAWL_API_KEY) return empty(unavailable);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify([query, source, window])));
    const cacheKey = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
    const run = { businessId, cacheKey, lease: crypto.randomUUID() };
    const reservation = await ctx.runMutation(internal.researchBudget.reserve, run);
    if (reservation.cached) return { ...JSON.parse(reservation.cached), cached: true };
    if (reservation.error) return empty(reservation.error);
    let credits = RUN_CREDITS;
    const sources: Source[] = [];
    let warning: string | undefined;
    let failed = false;
    try {
      const response = await request("search", {
        query, sources: [{ type: source }], lane: "instant", domainTools: false, limit: 5, excludeDomains: providerDomains,
        tbs: `qdr:${{ day: "d", week: "w", month: "m" }[window]}`, timeout: 10000,
      });
      const charge = billed(response.creditsUsed ?? response.data.creditsUsed, 2);
      credits = charge;
      if (charge > 2) {
        throw new Error(unavailable);
      }
      const domains = new Set<string>();
      for (const hit of response.data[source].slice(0, 5)) {
        const url = publicLink(hit?.url);
        if (!url) continue;
        const domain = url.hostname.replace(/^www\./, "");
        const title = clean(hit.title, 160);
        const evidence = clean(hit.description ?? hit.snippet, 400);
        if (!title || !evidence || domains.has(domain)) continue;
        domains.add(domain);
        sources.push({ title, url: url.href, date: reportedDate(hit.date ?? hit.publishedDate), evidence, kind: "snippet" });
      }
      if (!sources.length) {
        warning = "No usable public sources. Try a different topic.";
      } else {
        const first = sources[0];
        credits = charge + 1;
        const page = await request("scrape", {
          url: first.url, formats: ["markdown"], onlyMainContent: true, proxy: "basic",
          parsers: [{ type: "pdf", mode: "fast", maxPages: 1 }], timeout: 10000, domainTools: false,
        });
        const meta = page.data.metadata;
        credits = charge + billed(page.creditsUsed ?? meta?.provider?.creditsCost ?? meta?.creditsUsed ?? meta?.creditsCost, 1);
        const text = clean(page.data.markdown, 1200);
        if (!text || meta?.statusCode !== 200 || publicLink(meta.url ?? meta.sourceURL)?.href !== first.url) {
          throw new Error(unavailable);
        }
        first.evidence = text;
        first.kind = "page";
        first.date = reportedDate(meta.publishedTime ?? meta["article:published_time"]) ?? first.date;
      }
    } catch {
      failed = true;
      warning = sources.length ? "Search snippets only. Verify the original pages before drafting." : unavailable;
    } finally {
      await ctx.runMutation(internal.researchBudget.settle, {
        ...run, credits, result: sources.length ? JSON.stringify({ sources, warning }) : undefined,
      });
    }
    if (failed) await reportFailure(ctx, "research_failed");
    return { sources, cached: false, ...(warning ? { warning } : {}) };
  },
});
