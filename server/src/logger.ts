import { redactSensitiveText } from "./domain/security.js";

export type LogLevel = "info" | "warn" | "error";

function writeStderr(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
  const safeMessage = redactSensitiveText(message);
  const safeMeta = meta ? redactSensitiveText(JSON.stringify(meta)) : "";
  const line = safeMeta
    ? `[cutroom:${level}] ${safeMessage} ${safeMeta}\n`
    : `[cutroom:${level}] ${safeMessage}\n`;
  process.stderr.write(line);
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => writeStderr("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => writeStderr("warn", message, meta),
  error: (message: string, meta?: Record<string, unknown>) => writeStderr("error", message, meta),
};
