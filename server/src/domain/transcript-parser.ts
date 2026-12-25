import type { PauseSegment, TranscriptWord } from "./types.js";
import { FILLER_WORDS } from "./edit-qa.js";

const LANDING_PAUSE_MS = 800;

export function parseLocalTranscript(rawText: string): {
  transcript: string;
  words: TranscriptWord[];
  fillerCount: number;
  keptPauses: PauseSegment[];
} {
  const cleaned = rawText.trim();
  if (!cleaned) {
    return { transcript: "", words: [], fillerCount: 0, keptPauses: [] };
  }

  const lines = cleaned.split(/\n+/);
  const words: TranscriptWord[] = [];
  const keptPauses: PauseSegment[] = [];
  let cursorMs = 0;
  let fillerCount = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const pauseMatch = trimmed.match(/\[pause\s+([\d.]+)\s*s\]/i);
    if (pauseMatch) {
      const durationMs = Math.round(Number(pauseMatch[1]) * 1000);
      if (durationMs >= LANDING_PAUSE_MS) {
        keptPauses.push({
          startMs: cursorMs,
          endMs: cursorMs + durationMs,
          durationMs,
          intentionalLanding: true,
          reason: "Explicitly marked landing pause",
        });
      }
      cursorMs += durationMs;
      continue;
    }

    const tokens = trimmed.split(/\s+/);
    for (const token of tokens) {
      const inlinePause = token.match(/^\[pause:([\d.]+)s\]$/i);
      if (inlinePause) {
        const durationMs = Math.round(Number(inlinePause[1]) * 1000);
        if (durationMs >= LANDING_PAUSE_MS) {
          keptPauses.push({
            startMs: cursorMs,
            endMs: cursorMs + durationMs,
            durationMs,
            intentionalLanding: true,
            reason: "Reframe pause preserved",
          });
        }
        cursorMs += durationMs;
        continue;
      }

      const bare = token.replace(/[^a-zA-Z']/g, "").toLowerCase();
      const isFiller = FILLER_WORDS.has(bare);
      if (isFiller) fillerCount += 1;

      const durationMs = Math.max(220, Math.min(620, bare.length * 70));
      words.push({
        text: token,
        startMs: cursorMs,
        endMs: cursorMs + durationMs,
        confidence: 1,
        isFiller,
      });
      cursorMs += durationMs + 40;
    }
    cursorMs += 300;
  }

  return {
    transcript: cleaned,
    words,
    fillerCount,
    keptPauses,
  };
}

export function extractLandingPausesFromWords(words: TranscriptWord[]): PauseSegment[] {
  const pauses: PauseSegment[] = [];
  for (let i = 1; i < words.length; i += 1) {
    const prev = words[i - 1];
    const curr = words[i];
    if (!prev || !curr) continue;
    const gap = curr.startMs - prev.endMs;
    if (gap >= LANDING_PAUSE_MS) {
      pauses.push({
        startMs: prev.endMs,
        endMs: curr.startMs,
        durationMs: gap,
        intentionalLanding: true,
        reason: prev.text.endsWith(".") || prev.text.endsWith("?")
          ? "Beat after sentence or reframe"
          : "Natural dramatic pause",
      });
    }
  }
  return pauses;
}
