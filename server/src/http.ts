import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createMcpHandler } from "@modelcontextprotocol/server";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { extractExternalLink } from "./adapters/anchorbrowser.js";
import { buildManualDeliveryKit } from "./adapters/channels.js";
import { getIntegrationStatuses } from "./adapters/status.js";
import { createStore } from "./data/convex-store.js";
import { extractUrls, validateChannelDraft } from "./domain/channels.js";
import { evaluateAndFixClipQa } from "./domain/edit-qa.js";
import { DEFAULT_BUSINESS_ID, PRODUCT_TAGLINE } from "./domain/seed-data.js";
import { isSameOriginOrNoneFetchSite, safeTokenEquals } from "./domain/security.js";
import { parseLocalTranscript } from "./domain/transcript-parser.js";
import type { ContentDraft, MediaType, SkillId } from "./domain/types.js";
import { lintBrandVoice } from "./domain/voice-linter.js";
import { logger } from "./logger.js";
import { createCutroomMcpServer } from "./mcp/create-server.js";

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIST_DIR = path.resolve(MODULE_DIR, "../web");

function getAuthMode(): "none" | "static_token" {
  return (process.env.CUTROOM_AUTH_MODE ?? "none").trim().toLowerCase() === "static_token"
    ? "static_token"
    : "none";
}

function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header) return undefined;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

function getBaseUrl(req: Request): string {
  const configured = process.env.CUTROOM_PUBLIC_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const proto = String(req.headers["x-forwarded-proto"] ?? req.protocol ?? "http").split(",")[0]?.trim() || "http";
  const host = String(req.headers["x-forwarded-host"] ?? req.headers.host ?? "127.0.0.1:4317").split(",")[0]?.trim() || "127.0.0.1:4317";
  return `${proto}://${host}`;
}

async function start(): Promise<void> {
  const store = createStore();
  const port = Number(process.env.PORT ?? "4317");
  const host = process.env.HOST?.trim() || "0.0.0.0";

  const app = express();
  app.use(cors());

  app.use((req: Request, res: Response, next: NextFunction) => {
    const isMutating = req.method !== "GET" && req.method !== "HEAD" && req.method !== "OPTIONS";
    if (isMutating && req.path.startsWith("/api/")) {
      const secFetchSite = req.headers["sec-fetch-site"];
      const headerVal = Array.isArray(secFetchSite) ? secFetchSite[0] : secFetchSite;
      if (!isSameOriginOrNoneFetchSite(headerVal)) {
        res.status(403).json({ error: "Cross-site state-changing request refused." });
        return;
      }
    }
    next();
  });

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: "cutroom",
      tagline: PRODUCT_TAGLINE,
      mcpSpec: "2026-07-28",
      backend: store.backend,
      authMode: getAuthMode(),
    });
  });

  app.get("/llms.txt", async (_req: Request, res: Response) => {
    try {
      const text = await readFile(path.join(WEB_DIST_DIR, "llms.txt"), "utf-8");
      res.type("text/plain").send(text);
    } catch {
      res.type("text/plain").send(`# Cutroom\n\n> ${PRODUCT_TAGLINE}\n`);
    }
  });

  const mcpWebHandler = createMcpHandler(() => createCutroomMcpServer(store), {
    legacy: "stateless",
  });

  app.post("/mcp", express.json({ limit: "4mb" }), async (req: Request, res: Response) => {
    if (getAuthMode() === "static_token") {
      const token = extractBearerToken(req);
      if (!safeTokenEquals(token, process.env.CUTROOM_API_KEY?.trim())) {
        res
          .status(401)
          .set("WWW-Authenticate", 'Bearer error="invalid_token"')
          .json({ error: "invalid_token", error_description: "Bearer token required." });
        return;
      }
    }

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (key.toLowerCase() === "content-length" || key.toLowerCase() === "transfer-encoding") {
        continue;
      }
      if (typeof value === "string") headers.set(key, value);
      else if (Array.isArray(value)) {
        for (const item of value) headers.append(key, item);
      }
    }
    if (!headers.has("content-type")) headers.set("content-type", "application/json");
    const webReq = new Request(`${getBaseUrl(req)}/mcp`, {
      method: "POST",
      headers,
      body: JSON.stringify(req.body),
    });
    const webRes = await mcpWebHandler.fetch(webReq, { parsedBody: req.body });
    res.status(webRes.status);
    webRes.headers.forEach((value, key) => {
      if (key.toLowerCase() !== "content-encoding" && key.toLowerCase() !== "content-length") {
        res.setHeader(key, value);
      }
    });
    res.send(await webRes.text());
  });

  app.get("/mcp", (_req: Request, res: Response) => {
    res.status(405).json({ error: "Stateless Streamable HTTP endpoint accepts POST /mcp." });
  });

  app.delete("/mcp", (_req: Request, res: Response) => {
    res.status(200).json({ ok: true });
  });

  app.use("/api", express.json({ limit: "4mb" }));

  app.get("/api/studio", async (_req: Request, res: Response) => {
    res.json({
      tagline: PRODUCT_TAGLINE,
      backend: store.backend,
      authMode: getAuthMode(),
      snapshot: await store.getSnapshot(),
      integrations: getIntegrationStatuses(),
    });
  });

  app.post("/api/drafts/:id/review", async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const draft = await store.getDraft(id);
    if (!draft) {
      res.status(404).json({ error: "Draft not found." });
      return;
    }
    const body = req.body as {
      decision?: "approve" | "needs_changes" | "reject" | "edit";
      humanFeedback?: string;
      updatedTopHook?: string;
      updatedBody?: string;
      overrideViolations?: boolean;
    };
    const decision = body.decision ?? "edit";
    const voice = await store.getVoiceProfile();
    const nextHook = body.updatedTopHook ?? draft.topHook;
    const nextBody = body.updatedBody ?? draft.body;
    const mergedUrls = [...new Set([...draft.urls.filter((u) => nextBody.includes(u)), ...extractUrls(nextBody)])];
    const voiceLint = lintBrandVoice(`${nextHook}\n\n${nextBody}`, voice);
    const channelValidation = validateChannelDraft({
      channel: draft.channel,
      body: nextBody,
      urls: mergedUrls,
      tags: draft.tags,
    });
    if (
      decision === "approve" &&
      (voiceLint.violations.length > 0 || channelValidation.violations.length > 0) &&
      !body.overrideViolations
    ) {
      res.status(400).json({
        error: "Draft has hard brand-voice or channel violations.",
        voiceViolations: voiceLint.violations,
        channelViolations: channelValidation.violations,
      });
      return;
    }
    const nextStatus: ContentDraft["status"] =
      decision === "approve"
        ? "approved"
        : decision === "needs_changes"
          ? "needs_changes"
          : decision === "reject"
            ? "rejected"
            : draft.status;
    const saved = await store.upsertDraft({
      ...draft,
      topHook: nextHook,
      body: nextBody,
      urls: mergedUrls,
      voiceLint,
      channelValidation,
      status: nextStatus,
      humanFeedback: body.humanFeedback ?? draft.humanFeedback,
      updatedAt: new Date().toISOString(),
    });
    res.json({ draft: saved });
  });

  app.post("/api/drafts/:id/manual-kit", async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const draft = await store.getDraft(id);
    if (!draft) {
      res.status(404).json({ error: "Draft not found." });
      return;
    }
    if (draft.status !== "approved" && draft.status !== "scheduled" && draft.status !== "published") {
      res.status(400).json({ error: `Approve draft first (current: ${draft.status}).` });
      return;
    }
    const { useAnchorPreview } = (req.body ?? {}) as { useAnchorPreview?: boolean };
    const kit = await buildManualDeliveryKit({ draft, useAnchorPreview });
    await store.addPublishLog({
      id: `pub-${randomUUID().slice(0, 8)}`,
      businessId: draft.businessId,
      draftId: draft.id,
      channel: draft.channel,
      action: kit.screenshotUrl ? "anchor_preview" : "kit_built",
      provider: kit.screenshotUrl ? "anchor_browser" : "manual_handoff",
      idempotencyKey: `kit-${draft.id}-${Date.now()}`,
      screenshotUrl: kit.screenshotUrl,
      message: kit.note,
      createdAt: new Date().toISOString(),
    });
    res.json({ kit });
  });

  app.post("/api/drafts/:id/mark-posted", async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const draft = await store.getDraft(id);
    if (!draft) {
      res.status(404).json({ error: "Draft not found." });
      return;
    }
    const { publishedUrl } = (req.body ?? {}) as { publishedUrl?: string };
    const now = new Date().toISOString();
    const updated = await store.upsertDraft({
      ...draft,
      status: "published",
      publishedUrl: publishedUrl?.trim() || draft.publishedUrl,
      publishedAt: now,
      updatedAt: now,
    });
    const log = await store.addPublishLog({
      id: `pub-${randomUUID().slice(0, 8)}`,
      businessId: draft.businessId,
      draftId: draft.id,
      channel: draft.channel,
      action: "posted_manually",
      provider: "manual_handoff",
      idempotencyKey: `posted-${draft.id}`,
      externalUrl: publishedUrl?.trim() || undefined,
      message: publishedUrl?.trim()
        ? `Marked posted manually (${publishedUrl.trim()}).`
        : "Marked posted manually.",
      createdAt: now,
    });
    res.json({ draft: updated, log });
  });

  app.post("/api/ingest", async (req: Request, res: Response) => {
    const body = req.body as {
      type?: MediaType;
      title?: string;
      sourceUrl?: string;
      rawText?: string;
    };
    if (!body.title?.trim()) {
      res.status(400).json({ error: "Title is required." });
      return;
    }
    const type: MediaType = body.type ?? "text";
    const links = [
      ...new Set([
        ...(body.rawText ? extractUrls(body.rawText) : []),
        ...(type === "link" && body.sourceUrl ? [body.sourceUrl] : []),
      ]),
    ];
    const linkDossiers = await Promise.all(links.slice(0, 4).map((url) => extractExternalLink(url)));
    const parsed = body.rawText?.trim()
      ? parseLocalTranscript(body.rawText)
      : { transcript: "", words: [], fillerCount: 0, keptPauses: [] };
    const now = new Date().toISOString();
    const mediaItem = await store.addMediaItem({
      id: `media-${randomUUID().slice(0, 8)}`,
      businessId: DEFAULT_BUSINESS_ID,
      type,
      title: body.title.trim(),
      sourceUrl: body.sourceUrl?.trim() || undefined,
      rawText: body.rawText,
      externalLinks: links,
      linkDossiers,
      transcript: parsed.transcript || undefined,
      words: parsed.words,
      fillerCount: parsed.fillerCount,
      keptPauses: parsed.keptPauses,
      transcriptionProvider: parsed.transcript ? "local_parser" : "not_applicable",
      status: "needs_analysis",
      createdAt: now,
      updatedAt: now,
    });
    res.status(201).json({ mediaItem });
  });

  app.post("/api/clips/qa", async (req: Request, res: Response) => {
    const body = req.body as {
      title?: string;
      openingVerbalHook?: string;
      topTextHook?: string;
      captionText?: string;
      cutOffWordDetected?: boolean;
      audioSyncDriftMs?: number;
    };
    if (!body.title?.trim() || !body.captionText?.trim()) {
      res.status(400).json({ error: "title and captionText are required." });
      return;
    }
    const qa = evaluateAndFixClipQa({
      openingVerbalHook: body.openingVerbalHook ?? "",
      topTextHook: body.topTextHook ?? "",
      trimmedLeadInMs: 0,
      rawCaptions: [{ startMs: 0, endMs: 12000, text: body.captionText }],
      keptPauses: [{ startMs: 4200, endMs: 5200, durationMs: 1000, intentionalLanding: true, reason: "Reframe pause" }],
      cutOffWordDetected: Boolean(body.cutOffWordDetected),
      audioSyncDriftMs: Number(body.audioSyncDriftMs ?? 0),
      aspectRatio: "9:16",
      framing: "centre_crop",
    });
    const now = new Date().toISOString();
    const clip = await store.addClip({
      id: `clip-${randomUUID().slice(0, 8)}`,
      businessId: DEFAULT_BUSINESS_ID,
      mediaItemId: "manual",
      title: body.title.trim(),
      startMs: 0,
      endMs: 12000,
      trimmedLeadInMs: 0,
      openingVerbalHook: body.openingVerbalHook ?? "",
      topTextHook: body.topTextHook ?? "",
      standaloneReason: "Checked via Edit Skill QA.",
      retentionDriver: "Hook + preserved landing pause.",
      aspectRatio: "9:16",
      framing: "centre_crop",
      rawCaptions: [{ startMs: 0, endMs: 12000, text: body.captionText }],
      cleanedCaptions: qa.cleanedCaptions,
      removedFillers: qa.removedFillers,
      keptPauses: [{ startMs: 4200, endMs: 5200, durationMs: 1000, intentionalLanding: true, reason: "Reframe pause" }],
      cutOffWordDetected: Boolean(body.cutOffWordDetected),
      audioSyncDriftMs: Number(body.audioSyncDriftMs ?? 0),
      qaIssues: qa.qaIssues,
      qaStatus: qa.qaStatus,
      createdAt: now,
      updatedAt: now,
    });
    res.status(201).json({ clip });
  });

  app.post("/api/skills/:id", async (req: Request, res: Response) => {
    try {
      const skillId = String(req.params.id) as SkillId;
      const current = await store.getSkill(skillId);
      const body = req.body as { learning?: string; instructions?: string };
      const updated = await store.upsertSkill({
        ...current,
        version: current.version + 1,
        instructions: body.instructions ?? current.instructions,
        learnings: body.learning?.trim() ? [...current.learnings, body.learning.trim()] : current.learnings,
        updatedAt: new Date().toISOString(),
      });
      res.json({ skill: updated });
    } catch (error) {
      res.status(404).json({ error: error instanceof Error ? error.message : String(error) });
    }
  });

  app.post("/api/routines/morning", async (_req: Request, res: Response) => {
    const snapshot = await store.getSnapshot();
    const approved = snapshot.drafts.filter((d) => d.status === "approved");
    const awaiting = snapshot.drafts.filter((d) => d.status === "in_review");
    const flagged = snapshot.clips.filter((c) => c.qaStatus === "flagged");
    const notification = await store.addNotification({
      id: `notif-${randomUUID().slice(0, 8)}`,
      businessId: DEFAULT_BUSINESS_ID,
      kind: "morning_report",
      title: `Cutroom Morning Report (${new Date().toISOString().slice(0, 10)})`,
      body: `Awaiting review: ${awaiting.length}. Ready to post manually: ${approved.length}. Flagged clips: ${flagged.length}.`,
      status: "recorded",
      createdAt: new Date().toISOString(),
    });
    res.json({ notification });
  });

  app.use(express.static(WEB_DIST_DIR));
  app.get("/{*splat}", (_req: Request, res: Response) => {
    res.sendFile(path.join(WEB_DIST_DIR, "index.html"));
  });

  app.listen(port, host, () => {
    logger.info("Cutroom HTTP + MCP server listening", {
      url: `http://${host}:${port}`,
      mcpEndpoint: `http://${host}:${port}/mcp`,
      backend: store.backend,
      authMode: getAuthMode(),
    });
  });
}

start().catch((error) => {
  logger.error("Fatal HTTP server error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
