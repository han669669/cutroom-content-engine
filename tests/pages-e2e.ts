// Opens every web page in Chromium at 10 screen sizes, in light and dark, with a mouse and with touch.
// It finds sideways scroll, cut text, small targets, tiny text and weak contrast. Text on photos needs a person's eye.
// Run: npm run test:pages-e2e. It needs a Chromium: npx playwright install chromium, or set CHROMIUM_PATH. PAGE_SHOTS=<folder> saves pictures.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import mcpTest from "@convex-dev/mcp/test";
import { convexTest } from "convex-test";
import type { Page } from "playwright";
import { expect, it, vi } from "vitest";
import schema from "../convex/schema";

const SITE = "https://dodo.test";
const SHOTS = process.env.PAGE_SHOTS;
const SIZES = [[320, 568], [360, 800], [390, 844], [430, 932], [744, 1133], [844, 390], [1024, 768], [1280, 800], [1920, 1080], [2560, 1440]] as const;
const modules = import.meta.glob(["../convex/**/*.ts", "./convex/**/*.ts"]);

/** Runs in the page. Returns the layout faults at the current size. */
function inspect(touch: boolean): string[] {
  const out = new Set<string>(), W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W) out.add(`page scrolls sideways ${document.documentElement.scrollWidth}>${W}`);
  const rgb = (color: string) => color.match(/[\d.]+/g)!.map(Number);
  const light = (color: number[]) => {
    const [r, g, b] = color.slice(0, 3).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  for (const e of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
    if (e.closest("script,style,svg,noscript") || !e.checkVisibility({ visibilityProperty: true })) continue;
    const box = e.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const css = getComputedStyle(e);
    const name = `${e.tagName.toLowerCase()}.${e.className} "${(e.textContent || "").trim().slice(0, 30)}"`;
    const hasText = Array.from(e.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim());
    if (!e.closest(".overflow-x-auto") && (box.right > W + 1 || box.left < -1)) out.add(`outside the screen: ${name}`);
    if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && css.display !== "inline" && css.textOverflow !== "ellipsis" && !/sr-only|overflow-x-auto|border-current/.test(e.className) && !e.matches("textarea,input,select,.hero-band,.copy-icon-btn,.nav-git")) out.add(`text cut: ${name}`);
    if (e.matches("button,summary,select,input,textarea,a") && !(e.matches("a") && css.display === "inline")) {
      const target = e.matches("input[type=radio],input[type=checkbox]") ? e.closest("label")!.getBoundingClientRect() : box;
      // The aim is 44 pixels for touch. A word can be up to 2 pixels narrower.
      const need = (touch ? 42 : 24) - (e.matches(".copy-icon-btn") ? 12 : 0) - 0.5;
      if (target.height < need || target.width < need) out.add(`small target ${Math.round(target.width)}x${Math.round(target.height)}: ${name}`);
      if (touch && e.matches("textarea,input[type=text],input[type=password],select") && parseFloat(css.fontSize) < 16) out.add(`iOS zooms on focus: ${name}`);
    }
    if (hasText && parseFloat(css.fontSize) < 11.9 && !e.matches("dt")) out.add(`tiny text ${css.fontSize}: ${name}`);
    // Flat backgrounds only.
    if (hasText && !e.closest(".hero-band") && !e.closest(":disabled")) {
      let behind: Element | null = e;
      while (behind && /, 0\)$|transparent/.test(getComputedStyle(behind).backgroundColor)) behind = behind.parentElement;
      const ground = behind ? getComputedStyle(behind).backgroundColor : "rgb(255,255,255)";
      const a = light(rgb(css.color)), b = light(rgb(ground));
      const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (contrast < 4.5 && !/rgba|\/ /.test(ground)) out.add(`contrast ${contrast.toFixed(1)}: ${name}`);
    }
  }
  return [...out];
}

const openAll = (page: Page) => page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)));
const STATES: [string, string, ((page: Page) => Promise<unknown>)?][] = [
  ["home", "/"], ["home-x", "/", (p) => p.getByRole("tab", { name: "X" }).click()], ["home-contra", "/", (p) => p.getByRole("tab", { name: "Contra" }).click()],
  ["connect", "/connect"], ["connect-chatgpt", "/connect#chatgpt"], ["connect-other", "/connect", (p) => p.getByRole("tab", { name: "Other" }).click()],
  ["connect-grok", "/connect#grok"], ["connect-grok-build", "/connect#grok", (p) => p.locator("#tab-grok-build").click()], ["connect-grok-terminal", "/connect#grok", (p) => p.locator("#tab-grok-terminal").click()], ["connect-muse", "/connect#muse"],
  ["pricing", "/pricing", openAll], ["about", "/about"], ["subprocessors", "/subprocessors"], ["brand", "/brand"],
  ["consent", "/consent-new"], ["consent-key", "/consent-new", (p) => p.locator("input[value=key]").check()], ["consent-known", "/consent-known", (p) => p.locator("input[value=key]").check()],
  ["settings", "/settings-open", openAll], ["settings-none", "/connect/settings"], ["expired", "/connect?request=x"],
];

// An expired sign-in refuses on purpose. Every other page and picture must answer 200.
const REFUSED: Record<string, number> = { "/connect?request=x": 410 };

it("shows every page without layout faults", async () => {
  vi.stubEnv("CONVEX_SITE_URL", SITE);
  const t = convexTest(schema, { ...modules, "../convex/_generated/api.ts": modules["./convex/generated-api.ts"] });
  mcpTest.register(t);
  const get = async (path: string, init?: RequestInit) => {
    const r = await t.fetch(path.replace(SITE, ""), init);
    return { status: r.status, headers: Object.fromEntries(r.headers), body: Buffer.from(await r.arrayBuffer()) };
  };

  // Sign in once, so that the pages with a workspace exist too.
  const redirect_uri = "https://claude.ai/cb";
  const { client_id } = JSON.parse(String((await get("/mcp/oauth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ client_name: "Claude", redirect_uris: [redirect_uri] }) })).body));
  const authorize = async () => (await get(`/mcp/oauth/authorize?${new URLSearchParams({ client_id, redirect_uri, response_type: "code", code_challenge: createHash("sha256").update("v".repeat(50)).digest("base64url"), code_challenge_method: "S256" })}`)).headers.location!;
  const first = await authorize();
  const consentNew = await get(first);
  const allowed = await get("/connect", { method: "POST", headers: { Origin: SITE, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ request: new URL(first).searchParams.get("request")!, decision: "allow", workspace: "new" }).toString() });
  const signedIn = { headers: { Cookie: allowed.headers["set-cookie"]!.split(";")[0]! } };
  const answers = new Map<string, Awaited<ReturnType<typeof get>>>([
    ["/consent-new", consentNew],
    ["/consent-known", await get(await authorize(), signedIn)],
    ["/settings-open", await get("/connect/settings?done=replaced", signedIn)],
  ]);
  for (const [, path] of STATES) if (!answers.has(path)) answers.set(path.split("#")[0]!, await get(path.split("#")[0]!));

  // Playwright uses timers, which convex-test forbids while it runs a function. So get every file first.
  const files = [...answers.values()].flatMap(({ body }) => [...String(body).matchAll(/["'( ,](\/(?:images|brand)\/[\w./-]+)/g)].map(([, path]) => path!));
  for (const path of new Set(files)) answers.set(path, await get(path));
  for (const [path, { status }] of answers) expect(status, path).toBe(REFUSED[path] ?? 200);

  const { chromium } = await import("playwright");
  const local = process.env.CHROMIUM_PATH ?? "/opt/pw-browsers/chromium";
  const browser = await chromium.launch(existsSync(local) ? { executablePath: local } : {});
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const faults = new Map<string, Set<string>>();
  let views = 0;
  try {
    await Promise.all((["light", "dark"] as const).flatMap((colorScheme) => [false, true].map(async (touch) => {
      const context = await browser.newContext({ colorScheme, hasTouch: touch, isMobile: touch, reducedMotion: "reduce" });
      await context.addInitScript("globalThis.__name = (f) => f"); // The test compiler adds this helper to named functions.
      await context.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        const answer = url.origin === SITE && answers.get(url.pathname + url.search);
        return answer ? route.fulfill(answer) : route.abort();
      });
      for (const [id, path, act] of STATES) {
        const page = await context.newPage();
        const add = (fault: string, where: string) => faults.set(`${id}: ${fault}`, (faults.get(`${id}: ${fault}`) ?? new Set()).add(where));
        page.on("pageerror", (error) => add(String(error), "script"));
        await page.goto(SITE + path, { waitUntil: "domcontentloaded" });
        await act?.(page);
        await page.waitForTimeout(150);
        for (const [width, height] of SIZES) {
          if (touch && width > 1100) continue;
          await page.setViewportSize({ width, height });
          await page.waitForTimeout(30);
          views += 1;
          let found = await page.evaluate(inspect, touch);
          if (found.length) { // A resize can still be moving things. Look again once it is still.
            await page.waitForTimeout(400);
            found = await page.evaluate(inspect, touch);
          }
          for (const fault of found) add(fault, `${width} ${colorScheme}${touch ? " touch" : ""}`);
          if (SHOTS && !touch && [390, 1280].includes(width)) await page.screenshot({ path: `${SHOTS}/${id}-${width}-${colorScheme}.jpg`, type: "jpeg", fullPage: true });
        }
        await page.close();
      }
    })));
  } finally {
    await browser.close();
  }
  console.log(`${views} page views`);
  expect([...faults].map(([fault, where]) => `${fault} @ ${[...where].join(", ")}`)).toEqual([]);
}, 180_000);
