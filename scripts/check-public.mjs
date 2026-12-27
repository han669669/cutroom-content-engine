import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IGNORE_DIRS = new Set([".git", "node_modules", "dist", ".cutroom-data", ".convex"]);
const IGNORE_FILES = new Set(["scripts/check-public.mjs"]);
const TEXT_EXTS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".md",
  ".yml",
  ".yaml",
  ".css",
  ".html",
  ".txt",
  ".example",
]);

const SECRET_PATTERNS = [
  { name: "Private key", re: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/ },
  { name: "Convex key", re: /\b(?:prod|dev|preview):[\w:-]+\|[\w-]{16,}/ },
  { name: "Provider token", re: /\b(?:gh[pousr]_|github_pat_|sk-(?:proj-)?|AKIA|ASIA|xox[baprs]-|AIza)[\w-]{16,}/ },
  { name: "Local access key", re: /CUTROOM_API_KEY\s*=\s*["']?[\w-]{16,}/ },

  { name: "ANCHORBROWSER_API_KEY value", re: /ANCHORBROWSER_API_KEY\s*=\s*["']?[A-Za-z0-9_\-.]{8,}/ },
  { name: "CONVEX_DEPLOY_KEY value", re: /CONVEX_DEPLOY_KEY\s*=\s*["']?[A-Za-z0-9_\-:.]{8,}/ },
  { name: "OpenAI/sk key", re: /\bsk-[A-Za-z0-9]{16,}/ },
  { name: "GitHub token", re: /\bghp_[A-Za-z0-9]{16,}/ },
  { name: "cdp_url value", re: /cdp_url\s*=\s*["']?wss?:/i },
  { name: "Singapore UEN/NRIC pattern", re: /\b(?:\d{8,9}[A-Z]|[STFG]\d{7}[A-Z])\b/ },
  { name: "Email address", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(?:com|pro|io|net|org|sg|dev|ai)\b/i },
];

const NO_EM_DASH_FILES = new Set([
  "convex/pages.ts",
  "convex/mcp.ts",
  "convex/seed.ts",
  "server/src/domain/seed-data.ts",
]);

const NO_DEMO_PREFIXES = ["convex/", "server/", "web/", "tests/"];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".env") && entry.name !== ".env.example") continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(ROOT, full).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      if (!IGNORE_DIRS.has(entry.name)) walk(full, out);
    } else if (entry.isFile()) {
      if (IGNORE_FILES.has(rel)) continue;
      if (TEXT_EXTS.has(path.extname(entry.name)) || entry.name === ".env.example") {
        out.push({ full, rel });
      }
    }
  }
  return out;
}

const findings = [];
for (const { full, rel } of walk(ROOT)) {
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const rule of SECRET_PATTERNS) {
      if (rule.re.test(line)) {
        findings.push(`${rel}:${i + 1} [${rule.name}]`);
      }
    }
    if (NO_EM_DASH_FILES.has(rel) && line.includes("\u2014")) {
      findings.push(`${rel}:${i + 1} [em dash]`);
    }
    if (NO_DEMO_PREFIXES.some((p) => rel.startsWith(p)) && /\/demo\b/.test(line)) {
      findings.push(`${rel}:${i + 1} [stale /demo route]`);
    }
  }
}

if (findings.length > 0) {
  console.error(`check:public FAILED (${findings.length} finding(s)):`);
  for (const f of findings) console.error(`  ${f}`);
  process.exit(1);
}

console.log("check:public OK: no configured patterns matched.");
