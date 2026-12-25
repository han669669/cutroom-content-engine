import { Sessions, Tools, client } from "anchorbrowser";
import { assertSafeExternalUrl } from "../domain/security.js";
import type { LinkDossier } from "../domain/types.js";
import { logger } from "../logger.js";

function configureClient(apiKey: string): void {
  client.setConfig({ auth: () => apiKey });
}

function getSessionBody(): Record<string, unknown> {
  // Default to Free-plan empty session body so calls never fail on plan-gated features.
  // Enable paid options only when ANCHORBROWSER_PLAN explicitly names starter/team/growth/enterprise.
  const plan = (process.env.ANCHORBROWSER_PLAN ?? "free").trim().toLowerCase();
  if (plan === "growth" || plan === "enterprise") {
    return {
      session: { proxy: { active: true, type: "anchor_proxy", country_code: "us" } },
      browser: {
        captcha_solver: { active: true },
        extra_stealth: { active: true },
        keep_http_cache: { active: true },
        adblock: { active: false },
        popup_blocker: { active: false },
      },
    };
  }
  if (plan === "starter" || plan === "team") {
    return {
      session: { proxy: { active: true, type: "anchor_proxy", country_code: "us" } },
      browser: {
        captcha_solver: { active: true },
        keep_http_cache: { active: true },
        adblock: { active: false },
        popup_blocker: { active: false },
      },
    };
  }
  return {};
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripHtmlToText(html: string): { title: string; excerpt: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = decodeBasicEntities((titleMatch?.[1] ?? "Untitled page").replace(/\s+/g, " ").trim());
  const body = decodeBasicEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
  return { title, excerpt: body.slice(0, 1400) };
}

export async function runAnchorTaskSafe(prompt: string): Promise<{
  ok: boolean;
  result?: string;
  error?: string;
}> {
  const apiKey = process.env.ANCHORBROWSER_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      error: "ANCHORBROWSER_API_KEY not set in this environment (configured in Convex production env once deployed).",
    };
  }

  configureClient(apiKey);
  let sessionId: string | undefined;
  try {
    const created = await Sessions.createSession({ body: getSessionBody() });
    sessionId = created.data?.id;
    // Never log cdp_url.
    const response = await Tools.performWebTask({
      query: sessionId ? { sessionId } : undefined,
      body: { prompt },
    });
    const resultData =
      response && typeof response === "object" && "data" in response
        ? (response as { data?: { result?: unknown; status?: string } }).data
        : undefined;
    if (resultData?.status && resultData.status !== "success") {
      return { ok: false, error: String(resultData.result ?? "Anchor task returned non-success status") };
    }
    const output = resultData?.result ?? response;
    return {
      ok: true,
      result: typeof output === "string" ? output : JSON.stringify(output),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    if (sessionId) {
      try {
        await Sessions.deleteSession({ path: { session_id: sessionId } });
      } catch (cleanupError) {
        logger.warn("Failed to close Anchor Browser session", {
          error: cleanupError instanceof Error ? cleanupError.message : String(cleanupError),
        });
      }
    }
  }
}

export async function extractExternalLink(rawUrl: string): Promise<LinkDossier> {
  const fetchedAt = new Date().toISOString();
  let safeUrl: URL;
  try {
    safeUrl = assertSafeExternalUrl(rawUrl);
  } catch (error) {
    return {
      url: rawUrl,
      title: "Blocked URL",
      excerpt: "",
      source: "blocked",
      fetchedAt,
      error: error instanceof Error ? error.message : String(error),
    };
  }

  const apiKey = process.env.ANCHORBROWSER_API_KEY?.trim();
  if (apiKey) {
    configureClient(apiKey);
    try {
      const html = await Tools.fetchWebpage({
        body: { url: safeUrl.toString() },
      });
      const parsed = stripHtmlToText(typeof html === "string" ? html : String(html ?? ""));
      return {
        url: safeUrl.toString(),
        title: parsed.title || safeUrl.hostname,
        excerpt: parsed.excerpt,
        source: "anchor_browser",
        fetchedAt,
      };
    } catch (error) {
      logger.warn("Anchor Browser fetchWebpage failed; using SSRF-safe direct fetch", {
        url: safeUrl.toString(),
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(safeUrl.toString(), {
      signal: controller.signal,
      redirect: "manual",
      headers: {
        "User-Agent": "CutroomContentEngine/0.1 (+https://commercial.a11studio.pro)",
      },
    });
    clearTimeout(timeout);
    if (!response.ok) {
      return {
        url: safeUrl.toString(),
        title: safeUrl.hostname,
        excerpt: "",
        source: "safe_fetch",
        fetchedAt,
        error: `HTTP ${response.status}`,
      };
    }
    const html = await response.text();
    const parsed = stripHtmlToText(html);
    return {
      url: safeUrl.toString(),
      title: parsed.title,
      excerpt: parsed.excerpt,
      source: "safe_fetch",
      fetchedAt,
    };
  } catch (error) {
    return {
      url: safeUrl.toString(),
      title: safeUrl.hostname,
      excerpt: "",
      source: "safe_fetch",
      fetchedAt,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function captureContraPreviewWithAnchor(input: {
  title: string;
  tags: string[];
}): Promise<{ usedAnchor: boolean; screenshotUrl?: string; note: string }> {
  const apiKey = process.env.ANCHORBROWSER_API_KEY?.trim();
  if (!apiKey) {
    return {
      usedAnchor: false,
      note: `ANCHORBROWSER_API_KEY not set in this local runtime (configured in Convex production env). Manual Contra kit ready for "${input.title}" (tags: ${input.tags.join(", ") || "none"}).`,
    };
  }

  configureClient(apiKey);
  try {
    const response = await Tools.screenshotWebpage({
      body: {
        url: "https://contra.com/community/for-you",
        wait: 1500,
      },
    });
    const imageUrl =
      response && typeof response === "object" && "data" in response
        ? String((response as { data?: { url?: string } }).data?.url ?? "")
        : "";
    return {
      usedAnchor: true,
      screenshotUrl: imageUrl || undefined,
      note: `Anchor Browser captured Contra Community feed preview for "${input.title}". Post manually via the checklist below.`,
    };
  } catch (error) {
    logger.warn("Anchor Browser screenshot failed; returning manual kit", {
      error: error instanceof Error ? error.message : String(error),
    });
    return {
      usedAnchor: false,
      note: `Anchor Browser capture failed (${error instanceof Error ? error.message : "unknown"}). Use the manual Contra posting kit below.`,
    };
  }
}
