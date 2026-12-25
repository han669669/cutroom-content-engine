import type { CaptionCue, ClipCandidate, PauseSegment, QaIssue } from "./types.js";

export const FILLER_WORDS = new Set(["um", "uh", "erm", "er", "umm", "uhh"]);
const LANDING_PAUSE_MS = 800;
const MAX_SYNC_DRIFT_MS = 80;
const MAX_TOP_HOOK_WORDS = 5;

export function countHookWords(hook: string): number {
  const tokens = hook.trim().match(/[A-Za-z0-9'’-]+/g);
  return tokens ? tokens.length : 0;
}

export function stripFillersFromText(text: string): {
  cleaned: string;
  removed: string[];
} {
  const removed: string[] = [];
  const cleaned = text
    .replace(/,\s*\b(um+|uh+|erm|er)\b\s*,/gi, (_match, filler: string) => {
      const bare = filler.toLowerCase();
      if (FILLER_WORDS.has(bare)) removed.push(bare);
      return " ";
    })
    .replace(/\b(um+|uh+|erm|er)\b[,.\s]*/gi, (match) => {
      const bare = match.replace(/[,.\s]+$/g, "").toLowerCase();
      if (FILLER_WORDS.has(bare)) {
        removed.push(bare);
      }
      return "";
    })
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.!?])/g, "$1")
    .trim();

  // Capitalize start of text and sentence starts after leading filler excision.
  const recased = cleaned.replace(/(^|[.!?]\s+)([a-z])/g, (_m, prefix: string, ch: string) => {
    return `${prefix}${ch.toUpperCase()}`;
  });

  return { cleaned: recased, removed };
}

export interface EditQaInput {
  openingVerbalHook: string;
  topTextHook: string;
  trimmedLeadInMs: number;
  rawCaptions: CaptionCue[];
  keptPauses: PauseSegment[];
  cutOffWordDetected: boolean;
  audioSyncDriftMs: number;
  aspectRatio: "9:16";
  framing: "centre_crop";
}

export interface EditQaResult {
  cleanedCaptions: CaptionCue[];
  removedFillers: string[];
  qaIssues: QaIssue[];
  qaStatus: ClipCandidate["qaStatus"];
}

export function evaluateAndFixClipQa(input: EditQaInput): EditQaResult {
  const qaIssues: QaIssue[] = [];
  const removedFillers: string[] = [];
  let hasError = false;
  let hasAutoFix = false;

  const cleanedCaptions: CaptionCue[] = input.rawCaptions.map((cue) => {
    const { cleaned, removed } = stripFillersFromText(cue.text);
    if (removed.length > 0) {
      removedFillers.push(...removed);
      hasAutoFix = true;
    }
    const normalized = cleaned.replace(/\s+/g, " ").trim();
    if (normalized !== cue.text) {
      hasAutoFix = true;
    }
    return {
      startMs: cue.startMs,
      endMs: Math.max(cue.startMs + 100, cue.endMs),
      text: normalized,
    };
  });

  if (removedFillers.length > 0) {
    qaIssues.push({
      code: "fillers_removed",
      severity: "auto_fixed",
      message: `Removed ${removedFillers.length} filler word(s) from captions.`,
      fixApplied: `Stripped: ${[...new Set(removedFillers)].join(", ")}`,
    });
  }

  const landingPauses = input.keptPauses.filter((pause) => pause.durationMs >= LANDING_PAUSE_MS && pause.intentionalLanding);
  if (landingPauses.length > 0) {
    qaIssues.push({
      code: "landing_pauses_kept",
      severity: "auto_fixed",
      message: `Preserved ${landingPauses.length} intentional landing pause(s) (>= ${LANDING_PAUSE_MS}ms).`,
      fixApplied: "Marked pauses excluded from auto-trim.",
    });
  }

  if (input.openingVerbalHook.trim().length < 5) {
    hasError = true;
    qaIssues.push({
      code: "weak_opening_hook",
      severity: "error",
      message: "First 3 seconds lack a strong verbal hook.",
      reasonUnfixable: "Cannot invent spoken audio. Choose a different clip start timestamp or record a pickup line.",
    });
  }

  if (input.trimmedLeadInMs < 0) {
    hasError = true;
    qaIssues.push({
      code: "invalid_lead_in_trim",
      severity: "error",
      message: "Lead-in trim duration cannot be negative.",
      reasonUnfixable: "Provide a non-negative pre-hook trim value in milliseconds.",
    });
  }

  const hookWords = countHookWords(input.topTextHook);
  if (hookWords === 0) {
    hasError = true;
    qaIssues.push({
      code: "missing_top_hook",
      severity: "error",
      message: "Top text hook is empty.",
      reasonUnfixable: "A stranger needs 5 words or fewer at the top to understand the clip.",
    });
  } else if (hookWords > MAX_TOP_HOOK_WORDS) {
    hasError = true;
    qaIssues.push({
      code: "top_hook_too_long",
      severity: "error",
      message: `Top text hook has ${hookWords} words (limit is ${MAX_TOP_HOOK_WORDS}).`,
      reasonUnfixable: "Refusing to silently delete words that may change meaning. Tighten hook with Claude or Han.",
    });
  }

  if (input.cutOffWordDetected) {
    hasError = true;
    qaIssues.push({
      code: "cutoff_word",
      severity: "error",
      message: "Cut-off word detected at clip boundary.",
      reasonUnfixable: "Requires re-cutting source media boundary; metadata QA cannot regenerate clipped audio.",
    });
  }

  if (Math.abs(input.audioSyncDriftMs) > MAX_SYNC_DRIFT_MS) {
    hasError = true;
    qaIssues.push({
      code: "audio_sync_drift",
      severity: "error",
      message: `Audio sync drift is ${input.audioSyncDriftMs}ms (limit +/-${MAX_SYNC_DRIFT_MS}ms).`,
      reasonUnfixable: "Requires re-muxing audio/video track offsets in your editor or v2 FFmpeg worker.",
    });
  }

  const qaStatus: ClipCandidate["qaStatus"] = hasError
    ? "flagged"
    : hasAutoFix
      ? "auto_fixed"
      : "pass";

  return {
    cleanedCaptions,
    removedFillers,
    qaIssues,
    qaStatus,
  };
}
