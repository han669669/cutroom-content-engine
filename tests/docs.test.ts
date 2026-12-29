import { existsSync, readFileSync, readdirSync } from "node:fs";
import mcpTest from "@convex-dev/mcp/test";
import { convexTest } from "convex-test";
import { beforeEach, expect, it, vi } from "vitest";
import http from "../convex/http";
import { MUSE_CLIENT_ID, OWNER_TOOLS } from "../convex/mcpHttp";
import { GUEST_LIMITS } from "../convex/notifications";
import { MONTHLY_CREDITS, DAY_CREDITS, WORKSPACE_CREDITS, NETWORK_CREDITS, NETWORK_DAY_CREDITS, RUN_CREDITS } from "../convex/researchBudget";
import { GUEST_DAY_PAGES, GUEST_MONTH_PAGES, GUEST_WORKSPACE_DAY_PAGES } from "../convex/research";
import { MAX_COST_MICRO, SOCIAL_LIMITS } from "../convex/tregBudget";
import schema from "../convex/schema";
import { siteUrl } from "../convex/site";
import { MAX_NEW_WORKSPACES_PER_HOUR, MAX_NEW_WORKSPACES_PER_SOURCE_DAY } from "../convex/workspace";
import { BRAND_FILES, BRAND_MARK, CUT, FAVICON_LINK, NAME, RIVER, SLOGAN, WORDMARK } from "../convex/brand";

// These tests compare the documents with the code. When one fails, correct the document or the code, whichever is wrong.
const LIVE = new URL(siteUrl()).origin;
const read = (path: string) => readFileSync(path, "utf8");
const README = read("README.md");
const ASSISTANTS = read("docs/assistants.md");
// hackathon.md is a log and the first plans are historical, so they can name files that no longer exist.
const CURRENT = ["README.md", "AGENTS.md", "web/public/llms.txt", ...readdirSync("docs").filter((name) => name.endsWith(".md")).map((name) => `docs/${name}`)];
const modules = import.meta.glob(["../convex/**/*.ts", "./convex/**/*.ts"]);

let t: ReturnType<typeof convexTest>;
beforeEach(() => {
  vi.stubEnv("CONVEX_SITE_URL", LIVE);
  t = convexTest(schema, { ...modules, "../convex/_generated/api.ts": modules["./convex/generated-api.ts"] });
  mcpTest.register(t);
});

/** Every page that a search engine can list: HTML without a noindex header. */
async function publicPages(): Promise<string[]> {
  const pages = [];
  for (const [path, method] of http.getRoutes()) {
    // The MCP component serves the sign-in endpoints under /mcp.
    if (method !== "GET" || path.endsWith("*") || path.startsWith("/mcp")) continue;
    const response = await t.fetch(path);
    if (response.headers.get("Content-Type")?.startsWith("text/html") && !response.headers.get("X-Robots-Tag")) pages.push(path);
  }
  return pages.sort();
}

it("uses the live address in every document and in the deploy check", () => {
  const live = new URL(LIVE).hostname.replace(/\.site$/, "");
  for (const path of [...CURRENT, "hackathon.md", ".env.example", ".github/workflows/ci.yml"]) {
    for (const [, host] of read(path).matchAll(/([\w-]+\.convex)\.(?:site|cloud)/g)) expect(host, path).toBe(live);
  }
});

it("lists every public page in the sitemap, llms.txt, the README and the deploy check", async () => {
  const pages = await publicPages();
  expect(pages).toContain("/pricing");
  const sitemap = await (await t.fetch("/sitemap.xml")).text();
  expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname).sort()).toEqual(pages);
  const llms = await (await t.fetch("/llms.txt")).text();
  const listed = llms.split("## Pages")[1].split("\n## ")[0];
  expect([...listed.matchAll(/\]\((.*?)\)/g)].map(([, url]) => new URL(url).pathname).sort()).toEqual(pages);
  const deployCheck = read(".github/workflows/ci.yml").match(/for route in (.*?); do/)![1].split(" ");
  for (const page of pages) {
    expect(README).toContain(`\`${siteUrl(page)}\``);
    expect(deployCheck).toContain(page);
  }
});

it("lists only live addresses in the README", async () => {
  const table = README.split("## Live URLs")[1].split("\n## ")[0];
  const paths = [...table.matchAll(/`(https:[^`]+)`/g)].map(([, url]) => new URL(url).pathname);
  expect(paths.length).toBeGreaterThan(8);
  for (const path of paths) expect((await t.fetch(path)).status, path).toBeLessThan(400);
});

it("names the same assistants in the guide, llms.txt and the Connect page", async () => {
  const apps = [...ASSISTANTS.matchAll(/^\| ([A-Z][\w ]+?)(?: \(.*?\))? \|/gm)].map(([, name]) => name).filter((name) => name !== "App");
  expect(apps).toContain("Muse");
  const connect = await (await t.fetch("/connect")).text();
  const llms = await (await t.fetch("/llms.txt")).text();
  const steps = llms.match(/steps for (.*)/)![1].split(/, | and /);
  for (const app of apps) expect(steps).toContain(app);
  for (const app of steps) expect(connect, app).toContain(app);
  for (const app of ["Claude", "ChatGPT", ...apps]) expect(README).toContain(app);
});

it("gives the Muse client ID that the server accepts", async () => {
  expect(await (await t.fetch("/llms.txt")).text()).toContain(`The Client ID is ${MUSE_CLIENT_ID} `);
  expect(ASSISTANTS).toContain(`client ID \`${MUSE_CLIENT_ID}\``);
});

it("gives the limits and tool counts that the code applies", () => {
  const tools = read("convex/mcp.ts").match(/^ {4}\w+: tool\(\{/gm)!;
  const { dayMb, totalMb, allDayMb, allTotalMb, writesPerMinute } = GUEST_LIMITS;
  for (const fact of [
    `\`${tools.length}\` tools (\`${OWNER_TOOLS.size}\` for the owner only)`,
    `\`${writesPerMinute}\`/min write limit`,
    `${RUN_CREDITS} credits per run, ${WORKSPACE_CREDITS} per workspace, ${NETWORK_CREDITS} per network and ${MONTHLY_CREDITS} shared per rolling 31 days`,
    `In any 24 hours, at most ${NETWORK_DAY_CREDITS} per network and ${DAY_CREDITS} shared`,
    `In one UTC day, ${SOCIAL_LIMITS.workspace.day} per workspace, ${SOCIAL_LIMITS.network.day} per network and ${SOCIAL_LIMITS.everyone.day} shared. Over 31 days, ${SOCIAL_LIMITS.workspace.month} per workspace, ${SOCIAL_LIMITS.network.month} per network and ${SOCIAL_LIMITS.everyone.month} shared`,
    `reports ${(MAX_COST_MICRO / 1_000_000).toFixed(2)} USD in 31 days`,
    `${dayMb} MB each day and ${totalMb} MB in total for one workspace`,
    `${allDayMb} MB each day and ${allTotalMb} MB in total for all guests`,
    `can read ${GUEST_WORKSPACE_DAY_PAGES} web pages each day, and all guests together ${GUEST_DAY_PAGES} each day and ${GUEST_MONTH_PAGES} each month`,
    `can create ${MAX_NEW_WORKSPACES_PER_SOURCE_DAY} workspaces in 24 hours, and all guests together ${MAX_NEW_WORKSPACES_PER_HOUR} in one hour`,
  ]) {
    expect(README).toContain(fact);
  }
  expect(read("AGENTS.md")).toContain(
    `${GUEST_DAY_PAGES} pages a day and ${GUEST_MONTH_PAGES} a month (${GUEST_WORKSPACE_DAY_PAGES} a day for each workspace)`,
  );
});

it("names only files and commands that exist", () => {
  const { scripts } = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
  for (const doc of CURRENT) {
    const text = read(doc);
    for (const [, path] of text.matchAll(/`((?:convex|docs|scripts|server|tests|web|\.github)\/[\w./-]*)`/g)) {
      expect(existsSync(path), `${doc} names ${path}`).toBe(true);
    }
    for (const [, script] of text.matchAll(/npm run ([\w:-]+)/g)) expect(scripts, `${doc} names ${script}`).toHaveProperty(script);
  }
});

it("links every current document from the README", () => {
  for (const doc of CURRENT.filter((path) => path.startsWith("docs/"))) expect(README).toContain(`\`${doc}\``);
});

it("draws one Dodo logo on the site and in the local Studio", () => {
  const paths = [...BRAND_MARK.matchAll(/ d="([^"]+)"/g)].map((match) => match[1]!);
  expect(paths).toHaveLength(2);
  for (const path of paths) expect(read("web/src/StudioShell.tsx")).toContain(path);
  expect(FAVICON_LINK).toContain(paths[0]!);
  expect(read("web/index.html")).toContain(FAVICON_LINK);
  expect([...read("web/src/styles.css").matchAll(/--brand-cut: ?(#\w+)/g)].map((match) => match[1])).toEqual([CUT.onLight, CUT.onDark]);
});

it("shows the current brand on the brand page, with working downloads", async () => {
  const page = await (await t.fetch("/brand")).text();
  for (const value of [NAME, SLOGAN, CUT.onLight, CUT.onDark, ...RIVER]) expect(page).toContain(value);
  // The outlined name must match the name. The pages also draw the logo with these colours.
  expect(WORDMARK.text).toBe(NAME);
  for (const path of ["convex/pages.ts", "convex/draftsApp.ts"]) expect(read(path)).not.toMatch(/--cut: ?#|#141414|#fafafa/);
  const files = [...page.matchAll(/href="(\/(?:brand|images)\/[^"]+)" download=/g)].map(([, path]) => path);
  expect(files.filter((path) => path.startsWith("/brand/")).map((path) => path.slice(7)).sort()).toEqual(Object.keys(BRAND_FILES).sort());
  for (const path of files) {
    const response = await t.fetch(path);
    expect(response.status, path).toBe(200);
    expect(response.headers.get("Content-Type")).toBe(path.endsWith(".svg") ? "image/svg+xml" : "image/jpeg");
  }
  expect((await t.fetch("/brand/constructor")).status).toBe(404);
});

it("keeps the hackathon log in the organiser's format", () => {
  const log = read("hackathon.md");
  const field = (name: string) => log.match(new RegExp(`^- \\*\\*${name}:\\*\\* (.+)$`, "m"))?.[1] ?? "";
  expect(field("What it does")).toMatch(/^[^.]{20,250}\.$/);
  expect(field("Auth")).toMatch(/^(Convex Auth|WorkOS|Clerk|Better Auth|none|Other \([^)]+\))$/);
  for (const name of ["Started", "Last updated"]) expect(field(name)).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  const entries = [...log.matchAll(/^### (.*)$/gm)].map(([, heading]) => heading!);
  expect(entries.length).toBeGreaterThan(0);
  // Only the newest entry can wait for its commit.
  for (const entry of entries.slice(0, -1)) expect(entry).toMatch(/^\d{4}-\d\d-\d\d - [0-9a-f]{7}$/);
  expect(entries.at(-1)).toMatch(/^\d{4}-\d\d-\d\d - ([0-9a-f]{7}|working tree)$/);
  const dates = entries.map((entry) => entry.slice(0, 10));
  expect(dates).toEqual([...dates].sort());
});

it("keeps the words of every button in the span that centres them", () => {
  for (const file of ["pages.ts", "consent.ts", "draftsApp.ts"]) {
    const source = readFileSync(`convex/${file}`, "utf8");
    const buttons = source.match(/<(a|button) (?:[^<]*? )?class="(?:[^"]* )?(?:btn|tab-btn|nav-text)(?: [^"]*)?".*?<\/\1>/g) ?? [];
    expect(buttons.length).toBeGreaterThan(0);
    // A button with only a logo has an aria-label and no words.
    expect(buttons.filter((html) => !html.includes('<span class="btn-text">') && !/aria-label="[^"]+"[^<]*>\$\{LOGOS\.\w+\}</.test(html))).toEqual([]);
  }
});
