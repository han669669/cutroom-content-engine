import { checkCopy, openingLine } from "./copy-craft.js";
import type { ChannelId, ChannelValidationResult } from "./types.js";

export interface ChannelPlaybook {
  id: ChannelId;
  label: string;
  charLimit: number;
  composeUrl: string;
  deliveryMode: "manual_kit";
  manualSteps: string[];
  formattingRules: string[];
}

export const CHANNEL_PLAYBOOKS: Record<ChannelId, ChannelPlaybook> = {
  linkedin_company: {
    id: "linkedin_company",
    label: "LinkedIn Company Page",
    charLimit: 3000,
    composeUrl: "https://www.linkedin.com/feed/?shareActive=true",
    deliveryMode: "manual_kit",
    manualSteps: [
      "Copy the approved post text below.",
      "Open LinkedIn and switch posting identity to your a11 Studio company page.",
      "Paste the post, confirm the first line stays readable before '...see more', and attach media if ready.",
      "Click Post on LinkedIn, then click 'Mark posted manually' in Cutroom with the post URL.",
    ],
    formattingRules: [
      "First line under 140 chars that says something complete and specific before '...see more'.",
      "Short paragraphs with generous white space.",
      "End on the most useful line. Ask a question only if you want the answer.",
    ],
  },
  x_company: {
    id: "x_company",
    label: "X Company Account",
    charLimit: 280,
    composeUrl: "https://x.com/compose/post",
    deliveryMode: "manual_kit",
    manualSteps: [
      "Copy the approved post text below (verify <= 280 characters).",
      "Open X logged into your professional company brand account.",
      "Paste the post, attach your video clip or image if ready, and avoid extra hashtags.",
      "Click Post on X, then click 'Mark posted manually' in Cutroom with the post URL.",
    ],
    formattingRules: [
      "Stay within 280 characters for a crisp single beat.",
      "Put the link in a reply or bio if you want a cleaner main post.",
      "Zero hashtag stuffing.",
    ],
  },
  contra_community: {
    id: "contra_community",
    label: "Contra Community Feed",
    charLimit: 2000,
    composeUrl: "https://contra.com/community/for-you",
    deliveryMode: "manual_kit",
    manualSteps: [
      "Copy the approved post text and tool/skill tags below.",
      "Open Contra Home / Community Feed and click 'What are you working on'.",
      "Paste the copy, attach images/video/links, and add the listed tags.",
      "Toggle 'Add work to profile' when sharing a finished commercial or case study.",
      "Click Post on Contra, then click 'Mark posted manually' in Cutroom with the post URL.",
    ],
    formattingRules: [
      "Include relevant skill/tool tags for discoverability.",
      "Toggle 'Add work to profile' when showcasing a finished video or case study.",
      "Show founders and creative teams the goal, the decision and what was delivered.",
    ],
  },
};

const URL_PATTERN = /https?:\/\/[^\s)]+/gi;

export function extractUrls(text: string): string[] {
  const matches = text.match(URL_PATTERN) ?? [];
  return [...new Set(matches.map((url) => url.replace(/[.,;!?]+$/, "")))];
}

export function validateChannelDraft(input: {
  channel: ChannelId;
  body: string;
  urls: string[];
  tags: string[];
  sourceText?: string;
}): ChannelValidationResult {
  const playbook = CHANNEL_PLAYBOOKS[input.channel];
  const detectedUrls = [...new Set([...input.urls, ...extractUrls(input.body)])];
  const hasUrl = detectedUrls.length > 0;
  const charCount = input.body.length;
  const warnings = checkCopy(input.body, input.sourceText, input.channel);
  const violations: string[] = [];

  if (charCount === 0) {
    violations.push("Draft body cannot be empty.");
  }

  if (charCount > playbook.charLimit) {
    violations.push(
      `Draft is ${charCount} chars, exceeding ${playbook.label} limit of ${playbook.charLimit}.`,
    );
  }

  switch (input.channel) {
    case "x_company": {
      if (input.tags.length > 2) {
        warnings.push("More than 2 hashtags hurts Han's calm brand tone on X.");
      }
      if (hasUrl) {
        warnings.push("Contains a URL. Consider placing the link in a reply for cleaner reach.");
      }
      break;
    }
    case "linkedin_company": {
      const firstLine = openingLine(input.body);
      if (firstLine.length > 140) {
        warnings.push("First line exceeds 140 chars and may truncate before '...see more'.");
      }
      break;
    }
    case "contra_community": {
      if (input.tags.length === 0) {
        warnings.push("Add at least 1 skill/tool tag so Contra surfaces the post properly.");
      }
      break;
    }
    default: {
      const _exhaustive: never = input.channel;
      throw new Error(`Unhandled channel: ${String(_exhaustive)}`);
    }
  }

  return {
    channel: input.channel,
    charCount,
    charLimit: playbook.charLimit,
    hasUrl,
    warnings,
    violations,
    passed: violations.length === 0,
  };
}
