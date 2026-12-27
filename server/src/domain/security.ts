import { createHash } from "node:crypto";

export { assertSafeExternalUrl } from "./public-url.js";

export function isSameOriginOrNoneFetchSite(headerValue: string | undefined): boolean {
  if (!headerValue) return true;
  const normalized = headerValue.trim().toLowerCase();
  return normalized === "same-origin" || normalized === "none";
}

export function computeClaudeUiDomain(serverUrl: string): string {
  const hash = createHash("sha256").update(serverUrl).digest("hex").slice(0, 32);
  return `${hash}.claudemcpcontent.com`;
}

export function redactSensitiveText(input: string): string {
  return input
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[redacted inbox]")
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [redacted]")
    .replace(/\b(sk|pk|key|tok|token|secret)[-_][A-Za-z0-9_-]{12,}\b/gi, "$1-[redacted]");
}
