import type { VoiceLintResult, VoiceProfile } from "./types.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function countWords(text: string): number {
  const words = text.trim().match(/[A-Za-z0-9'’-]+/g);
  return words ? words.length : 0;
}

export function lintBrandVoice(text: string, profile: VoiceProfile): VoiceLintResult {
  const normalized = text.toLowerCase();
  const violations: string[] = [];
  const warnings: string[] = [];
  let score = 100;

  for (const vertical of profile.prohibitedVerticals) {
    const pattern = new RegExp(`\\b${escapeRegex(vertical.toLowerCase())}\\b`, "i");
    if (pattern.test(normalized)) {
      violations.push(
        `Prohibited vertical mentioned ("${vertical}"). a11 Studio rejects scams, vapes, gambling, and prediction markets.`,
      );
      score -= 40;
    }
  }

  for (const cliche of profile.bannedCliches) {
    const pattern = new RegExp(`\\b${escapeRegex(cliche.toLowerCase())}\\b`, "i");
    if (pattern.test(normalized)) {
      warnings.push(`Contains banned cliché "${cliche}". Replace with plain, concrete language.`);
      score -= 10;
    }
  }

  const sentences = splitSentences(text);
  const wordCounts = sentences.map(countWords).filter((count) => count > 0);
  const avgSentenceWords =
    wordCounts.length > 0
      ? Number((wordCounts.reduce((sum, count) => sum + count, 0) / wordCounts.length).toFixed(1))
      : 0;

  if (avgSentenceWords > profile.maxAvgSentenceWords) {
    warnings.push(
      `Average sentence length is ${avgSentenceWords} words (target <= ${profile.maxAvgSentenceWords}). Break long lines into crisp beats.`,
    );
    score -= 12;
  }

  if (text.includes("!")) {
    warnings.push("Exclamation mark detected. Han's brand voice stays calm and lets the story carry emphasis.");
    score -= 4;
  }

  const boundedScore = Math.max(0, Math.min(100, score));
  return {
    score: boundedScore,
    avgSentenceWords,
    warnings,
    violations,
    passed: violations.length === 0 && boundedScore >= 60,
  };
}
