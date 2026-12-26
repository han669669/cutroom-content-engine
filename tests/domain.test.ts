import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractExternalLink } from "../server/src/adapters/anchorbrowser.js";
import { buildManualDeliveryKit } from "../server/src/adapters/channels.js";
import { getIntegrationStatuses } from "../server/src/adapters/status.js";
import { LocalFileStore } from "../server/src/data/local-store.js";
import { CHANNEL_PLAYBOOKS, validateChannelDraft } from "../server/src/domain/channels.js";
import { evaluateAndFixClipQa } from "../server/src/domain/edit-qa.js";
import { PRODUCT_TAGLINE, buildSeedDatabase, buildSeedVoiceProfile } from "../server/src/domain/seed-data.js";
import {
  assertSafeExternalUrl,
  computeClaudeUiDomain,
  isSameOriginOrNoneFetchSite,
  redactSensitiveText,
} from "../server/src/domain/security.js";
import { parseLocalTranscript } from "../server/src/domain/transcript-parser.js";
import { lintBrandVoice } from "../server/src/domain/voice-linter.js";

describe("Brand voice linter & locked tagline", () => {
  const voice = buildSeedVoiceProfile();

  it("uses Han's exact Cutroom tagline", () => {
    expect(PRODUCT_TAGLINE).toBe("Cutroom, your written content that made the cut.");
    expect(voice.tagline).toBe(PRODUCT_TAGLINE);
  });

  it("rewards crisp short-sentence storytelling", () => {
    const res = lintBrandVoice("Two firefighters. One camera. Tape a cinnamon roll to the lens.", voice);
    expect(res.passed).toBe(true);
    expect(res.violations).toHaveLength(0);
    expect(res.score).toBeGreaterThanOrEqual(90);
  });

  it("blocks prohibited verticals", () => {
    const res = lintBrandVoice("We launch commercials for vape brands and prediction markets.", voice);
    expect(res.passed).toBe(false);
    expect(res.violations.length).toBeGreaterThanOrEqual(2);
  });

  it("warns on banned clichés and exclamation marks", () => {
    const res = lintBrandVoice("This game-changer will supercharge your launch!", voice);
    expect(res.warnings.length).toBeGreaterThanOrEqual(2);
    expect(res.score).toBeLessThan(85);
  });
});

describe("Manual-only channel rules & delivery kits", () => {
  it("provides manual steps and compose URLs for all 3 channels", async () => {
    const seed = buildSeedDatabase();
    for (const channel of ["linkedin_company", "x_company", "contra_community"] as const) {
      const draft = seed.drafts.find((d) => d.channel === channel)!;
      const kit = await buildManualDeliveryKit({ draft, useAnchorPreview: false });
      expect(kit.composeUrl).toBe(CHANNEL_PLAYBOOKS[channel].composeUrl);
      expect(kit.steps.length).toBeGreaterThanOrEqual(3);
      expect(kit.copyText).toBe(draft.body);
    }
  });

  it("rejects posts exceeding channel character limit", () => {
    const res = validateChannelDraft({
      channel: "x_company",
      body: "a".repeat(281),
      urls: [],
      tags: [],
    });
    expect(res.passed).toBe(false);
    expect(res.violations.length).toBe(1);
  });

  it("warns cleanly when an X post includes a URL (no API billing fields in MVP)", () => {
    const res = validateChannelDraft({
      channel: "x_company",
      body: "Watch our video https://commercial.a11studio.pro",
      urls: [],
      tags: [],
    });
    expect(res.hasUrl).toBe(true);
    expect(res.warnings.length).toBeGreaterThanOrEqual(1);
  });
});

describe("Edit Skill QA validator", () => {
  it("strips filler words, recases sentence starts, and preserves landing pauses", () => {
    const qa = evaluateAndFixClipQa({
      openingVerbalHook: "Most AI launch videos fail immediately.",
      topTextHook: "Skip the product demo.",
      trimmedLeadInMs: 1200,
      rawCaptions: [{ startMs: 0, endMs: 4000, text: "Um, most demos, uh, show a chat box." }],
      keptPauses: [{ startMs: 4000, endMs: 5100, durationMs: 1100, intentionalLanding: true, reason: "Reframe" }],
      cutOffWordDetected: false,
      audioSyncDriftMs: 20,
      aspectRatio: "9:16",
      framing: "centre_crop",
    });
    expect(qa.qaStatus).toBe("auto_fixed");
    expect(qa.cleanedCaptions[0]?.text).toBe("Most demos show a chat box.");
    expect(qa.qaIssues.some((i) => i.code === "landing_pauses_kept")).toBe(true);
  });

  it("flags >5-word top hooks, cut-off words, and sync drift >80ms with reasons", () => {
    const qa = evaluateAndFixClipQa({
      openingVerbalHook: "Most launches show menus.",
      topTextHook: "This top hook definitely has way too many words",
      trimmedLeadInMs: 0,
      rawCaptions: [{ startMs: 0, endMs: 3000, text: "Clean caption." }],
      keptPauses: [],
      cutOffWordDetected: true,
      audioSyncDriftMs: 140,
      aspectRatio: "9:16",
      framing: "centre_crop",
    });
    expect(qa.qaStatus).toBe("flagged");
    const codes = qa.qaIssues.map((i) => i.code);
    expect(codes).toContain("top_hook_too_long");
    expect(codes).toContain("cutoff_word");
    expect(codes).toContain("audio_sync_drift");
  });
});

describe("Local transcript parser & lean MVP adapters", () => {
  it("detects filler words and explicit landing pause markers", () => {
    const parsed = parseLocalTranscript("Um hello world.\n[pause 1.1s]\nUh here is the point.");
    expect(parsed.fillerCount).toBe(2);
    expect(parsed.keptPauses).toHaveLength(1);
    expect(parsed.keptPauses[0]?.durationMs).toBe(1100);
  });

  it("blocks SSRF through Anchor Browser link extractor", async () => {
    const dossier = await extractExternalLink("http://169.254.169.254/latest/meta-data");
    expect(dossier.source).toBe("blocked");
    expect(dossier.error).toMatch(/Blocked/);
  });

  it("lists only the lean MVP integration stack (Convex + Anchor + 3 manual channels)", () => {
    const ids = getIntegrationStatuses().map((i) => i.id);
    expect(ids).toEqual(["convex", "anchorbrowser", "linkedin", "x", "contra"]);
  });
});

describe("OpSec, SSRF, CSRF, redaction & persistence", () => {
  it("blocks private/loopback URLs", () => {
    expect(() => assertSafeExternalUrl("http://127.0.0.1:8080/secret")).toThrow();
    expect(() => assertSafeExternalUrl("http://10.0.0.5/internal")).toThrow();
    expect(assertSafeExternalUrl("https://commercial.a11studio.pro").hostname).toBe("commercial.a11studio.pro");
  });

  it("enforces Sec-Fetch-Site same-origin or none", () => {
    expect(isSameOriginOrNoneFetchSite(undefined)).toBe(true);
    expect(isSameOriginOrNoneFetchSite("same-origin")).toBe(true);
    expect(isSameOriginOrNoneFetchSite("none")).toBe(true);
    expect(isSameOriginOrNoneFetchSite("cross-site")).toBe(false);
  });

  it("matches Claude's SHA-256 UI domain formula", () => {
    expect(computeClaudeUiDomain("https://example.com/mcp")).toBe(
      "c3d80a4ed901ee05b21755a88273b4a4.claudemcpcontent.com",
    );
  });

  it("redacts emails and bearer tokens", () => {
    const sampleAddress = ["person", "example.com"].join("@");
    const out = redactSensitiveText(`Contact ${sampleAddress} with Bearer abc.def.ghi`);
    expect(out).not.toContain(sampleAddress);
    expect(out).toContain("[redacted inbox]");
  });

  it("persists state in LocalFileStore across instances", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "cutroom-store-"));
    try {
      const store1 = new LocalFileStore(dir);
      await store1.upsertSkill({
        ...(await store1.getSkill("taste_clipping")),
        version: 2,
        learnings: ["Box.com recording test"],
      });
      const store2 = new LocalFileStore(dir);
      const skill = await store2.getSkill("taste_clipping");
      expect(skill.version).toBe(2);
      expect(skill.learnings).toContain("Box.com recording test");
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
