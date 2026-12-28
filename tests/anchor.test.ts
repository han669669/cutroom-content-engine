import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import mcpTest from "@convex-dev/mcp/test";
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import schema from "../convex/schema";
import { comparePost, pageProblem, parsePage } from "../convex/pageText";
import { assertSafeExternalUrl } from "../server/src/domain/security";
import { internal } from "./convex/generated-api";

const SITE = "https://cutroom.test";
const OWNER = "owner-test";
const guest = (digit: string) => `ws_${digit.repeat(32)}`;
const modules = import.meta.glob(["../convex/**/*.ts", "./convex/**/*.ts"]);

let t: ReturnType<typeof convexTest>;
// Stands in for the Anchor Browser API. Each test sets the replies, and calls records what was sent.
let replies: Record<string, () => Response>;
let calls: { route: string; body: any; key: string | null }[];

beforeEach(() => {
  vi.stubEnv("CONVEX_SITE_URL", SITE);
  vi.stubEnv("CUTROOM_OWNER_ID", OWNER);
  vi.stubEnv("ANCHORBROWSER_API_KEY", "test-key");
  t = convexTest(schema, { ...modules, "../convex/_generated/api.ts": modules["./convex/generated-api.ts"] });
  mcpTest.register(t);
  calls = [];
  replies = {};
  vi.stubGlobal("fetch", async (input: string, init: RequestInit) => {
    const url = new URL(input);
    const route = url.origin === "https://publish.x.com" ? "X" : `${init.method} ${url.pathname}${url.search}`;
    if (route !== "X") expect(url.origin).toBe("https://api.anchorbrowser.io");
    if (route === "X") expect(url.searchParams.get("url")).toBe("https://x.com/i/status/12");
    if (route === "X") expect(new Headers(init.headers).has("anchor-api-key")).toBe(false);
    calls.push({ route, body: init.body ? JSON.parse(String(init.body)) : null, key: new Headers(init.headers).get("anchor-api-key") });
    const reply = replies[route];
    if (!reply) throw new Error(`No reply for ${route}`);
    return reply();
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const data = (value: unknown) => () => Response.json({ data: value });
const page = (html: string) => () => new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
const sent = (route: string) => calls.filter((call) => call.route === route);

async function connect(userId: string) {
  if (userId !== OWNER) await t.run((ctx) => ctx.db.insert("workspaces", { workspaceId: userId, keyHash: userId }));
  const { apiKey } = await t.action(internal.mcp.createApiKeyForUser, { userId, name: "test" });
  const client = new Client({ name: "anchor-test", version: "1.0.0" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${SITE}/mcp`), {
      fetch: (async (input: string | URL, init?: RequestInit) => {
        const url = new URL(input);
        return await t.fetch(url.pathname + url.search, init);
      }) as typeof fetch,
      requestInit: { headers: { Authorization: `Bearer ${apiKey}` } },
    }),
  );
  return client;
}

async function call(client: Client, name: string, args: Record<string, unknown> = {}): Promise<any> {
  const result: any = await client.callTool({ name, arguments: args });
  if (result.isError) throw new Error(result.content[0].text);
  return result.structuredContent ?? JSON.parse(result.content[0].text);
}

const UNLOCK = "POST /v1/tools/fetch/webpage";
const START = "POST /v1/sessions";
const TASK = "POST /v1/tools/perform-web-task?sessionId=s1";
const STATUS = "GET /v1/tools/perform-web-task/w1/status";
const END = "DELETE /v1/sessions/s1";

function readyForResearch() {
  replies["GET /v1/billing"] = data({ credits: 4.2, credits_used: 0.8, included_credits: 5, tier: "free", billing_period: "2026-12" });
  replies[START] = data({ id: "s1", cdp_url: "wss://secret", live_view_url: "https://live.example/control", live_view_read_only_url: "https://live.example/s1" });
  replies[TASK] = data({ status: "running", workflow_id: "w1" });
  replies[END] = data({ status: "completed" });
  replies["GET /v1/sessions/s1"] = data({ credits_used: 0.09, exit_reason: null });
  replies["GET /v1/sessions/s1/recordings"] = data({ items: [{ is_primary: true, file_link: "https://api.example/replay" }] });
}

it("reads pages for a guest and keeps a failed page separate", async () => {
  const client = await connect(guest("a"));
  let count = 0;
  replies[UNLOCK] = () =>
    count++ === 0
      ? page("<head><title>Tide &amp; Co</title><meta name='description' content='Sea first'></head><body><script>x()</script><h1>Hi</h1><p>We make\n boats.</p></body>")()
      : Response.json({ error: "no" }, { status: 422 });
  const { pages } = await call(client, "read_web_pages", { urls: ["https://tide.example", "https://gone.example"] });
  expect(pages[0]).toMatchObject({ ok: true, title: "Tide & Co", description: "Sea first", text: "Hi\nWe make boats.", truncated: false });
  expect(pages[1]).toMatchObject({ ok: false, error: "Anchor Browser could not open this address." });
  expect(calls[0].key).toBe("test-key");
});

it("refuses private addresses and files before or after the fetch", async () => {
  const client = await connect(OWNER);
  for (const url of ["http://127.0.0.1/", "http://100.64.0.1/", "http://[fd00::1]/", "http://[::]/", "http://[fe90::1]/", "http://foo.local./", "http://localhost./", "http://a.localhost/", "https://user:pass@a.example/", "http://metadata.google.internal./"]) {
    await expect(call(client, "read_web_pages", { urls: [url] })).rejects.toThrow("public http or https address");
  }
  expect(calls).toEqual([]);
  expect(assertSafeExternalUrl("https://fda.gov/").hostname).toBe("fda.gov");
  const outsider = await connect(guest("c"));
  await expect(call(outsider, "read_web_pages", { urls: ["https://a.example", "http://foo.internal./"] })).rejects.toThrow("public http");
  expect(await t.run((ctx) => ctx.db.query("guestPageReads").collect())).toEqual([]);
  replies[UNLOCK] = () => new Response("%PDF", { headers: { "Content-Type": "application/pdf" } });
  expect((await call(client, "read_web_pages", { urls: ["https://a.example/x.pdf"] })).pages[0]).toMatchObject({ ok: false });
});

it("stops guests at the daily page limits, but not the owner", async () => {
  replies[UNLOCK] = page("<p>ok</p>");
  const urls = (n: number) => Array.from({ length: n }, (_, i) => `https://a.example/${i}`);
  const clients = await Promise.all(["1", "2", "3", "4", "5", "6"].map((digit) => connect(guest(digit))));
  for (const client of clients.slice(0, 5)) {
    await call(client, "read_web_pages", { urls: urls(5) });
    await call(client, "read_web_pages", { urls: urls(5) });
  }
  await expect(call(clients[0], "read_web_pages", { urls: urls(1) })).rejects.toThrow("limit for web pages");
  await expect(call(clients[5], "read_web_pages", { urls: urls(1) })).rejects.toThrow("limit for web pages");
  expect(calls).toHaveLength(50);
  expect(await t.run((ctx) => ctx.db.query("guestUsage").collect())).toEqual([]);
  await call(await connect(OWNER), "read_web_pages", { urls: urls(1) });

  await t.run(async (ctx) => {
    for (const row of await ctx.db.query("guestPageReads").collect()) await ctx.db.patch(row._id, { day: "2020-01-01" });
  });
  expect((await call(clients[5], "read_web_pages", { urls: urls(1) })).pages).toHaveLength(1);

  const setAll = (value: object) =>
    t.run(async (ctx) => {
      const all = (await ctx.db.query("guestPageReads").collect()).find((row) => row.scope === "all")!;
      await ctx.db.patch(all._id, value);
    });
  const today = new Date().toISOString().slice(0, 10);
  await setAll({ day: today, count: 0, monthCount: 299 });
  await call(clients[5], "read_web_pages", { urls: urls(1) });
  await expect(call(clients[5], "read_web_pages", { urls: urls(1) })).rejects.toThrow("limit for web pages");
  await setAll({ day: "2020-01-31" });
  expect((await call(clients[5], "read_web_pages", { urls: urls(1) })).pages).toHaveLength(1);
});

it("compares a published post with the saved draft of the same workspace only", async () => {
  const [ana, ben] = [await connect(guest("a")), await connect(guest("b"))];
  const body = "Nobody asked for this video.\n\nWe made it anyway.";
  const { results } = await call(ana, "save_content_drafts", { drafts: [{ channel: "x_company", title: "T", topHook: "H", body }] });
  const externalId = results[0].externalId;
  await expect(call(ana, "check_published_post", { externalId })).rejects.toThrow("no publishedUrl");
  await call(ana, "update_draft_status", { externalId, status: "published", publishedUrl: "https://x.example/1" });
  expect((await call(ana, "open_drafts")).drafts[0].publishedUrl).toBe("https://x.example/1");
  await expect(call(ben, "check_published_post", { externalId })).rejects.toThrow("Draft not found");

  replies[UNLOCK] = page("<div>Tide</div><p>Nobody asked for this video.</p><p>We made it anyway.</p>");
  expect(await call(ana, "check_published_post", { externalId })).toMatchObject({ match: "same", publishedUrl: "https://x.example/1" });
  replies[UNLOCK] = page("<p>Nobody asked for this video.</p><p>We made it.</p>");
  expect(await call(ana, "check_published_post", { externalId })).toMatchObject({ match: "different", missingLines: ["We made it anyway."] });
  replies[UNLOCK] = page("<p>Sign in to continue</p>");
  expect(await call(ana, "check_published_post", { externalId })).toMatchObject({ match: "not_found" });
  // A wall that holds one short line of the post by chance is not a different post.
  expect(comparePost("Join now.\nNobody asked for this video.\nWe made it anyway.", "<p>Join now</p>").match).toBe("not_found");
  expect(comparePost("Nobody asked for this video.\nWe made it.\nThen we made two.", "<p>Nobody asked for this video.</p>")).toMatchObject({ match: "different", missingLines: ["We made it.", "Then we made two."] });
});

it("reads an X post from X's own embed address, without Anchor credits", async () => {
  const ana = await connect(guest("a"));
  const { results } = await call(ana, "save_content_drafts", { drafts: [{ channel: "x_company", title: "T", topHook: "H", body: "Nobody asked for this video. We made it anyway." }] });
  const externalId = results[0].externalId;
  await call(ana, "update_draft_status", { externalId, status: "published", publishedUrl: "https://x.com/tide/status/12/video/1?s=20" });
  const embed = (text: string) => () => Response.json({ html: `<blockquote><p>${text} <a href="https://t.co/a">https://t.co/a</a></p>&mdash; Tide (@tide)</blockquote>` });

  replies.X = embed("Nobody asked for this video. We made it anyway.");
  expect(await call(ana, "check_published_post", { externalId })).toMatchObject({ match: "same" });
  replies.X = embed("Nobody asked for this video.");
  expect(await call(ana, "check_published_post", { externalId })).toMatchObject({ match: "different", missingLines: ["We made it anyway."] });
  replies.X = () => new Response("", { status: 404 });
  await expect(call(ana, "check_published_post", { externalId })).rejects.toThrow("X does not show this post");
  replies.X = embed("Nobody asked for this video.");
  expect((await call(ana, "read_web_pages", { urls: ["https://twitter.com/i/web/status/12"] })).pages[0].text).toContain("Nobody asked for this video.");
  expect(sent(UNLOCK)).toEqual([]);
  // X swaps a bare domain for its own link. Other sites keep it, so there a changed domain still counts.
  expect(comparePost("See more at a11studio.pro today.", '<p>See more at <a href="https://t.co/a">https://t.co/a</a> today.</p>').match).toBe("same");
  expect(comparePost("Nobody asked for this video.\nSee a11studio.pro.", "<p>Nobody asked for this video.</p><p>See other.pro.</p>").match).toBe("different");
});

it("never calls a sign-in or block page a different post", () => {
  const post = "Nobody asked for this video at all.\nWe made it anyway.";
  for (const wall of [
    "<head><title>Nobody asked for this video at all. | Social</title></head><body>Sign in to continue</body>",
    "<head><title>Sign Up | LinkedIn</title><meta name='description' content='Nobody asked for this video at all.'></head><body>Join</body>",
    "<head><title>Social</title><meta name='description' content='Nobody asked for this video at all.'></head><body>Welcome</body>",
  ]) expect(comparePost(post, wall).match, wall).toBe("not_found");
});

it.each([
  ["Attention Required! | Cloudflare", "", "blocked"],
  ["403 Forbidden", "", "blocked"],
  ["Access to this page has been denied", "", "blocked"],
  ["Verify you are human", "", "blocked"],
  ["Robot Check", "", "blocked"],
  ["LinkedIn Login, Sign in | LinkedIn", "", "blocked"],
  ["Social", "Please log in", "blocked"],
  ["404 Not Found", "", "missing"],
  ["How to sign up customers faster", "Three tips.", null],
  ["Tide", `Sign in to continue ${"boats ".repeat(200)}`, null],
])("reads the page %s as %s %s", (title, text, problem) => {
  expect(pageProblem({ title, text })).toBe(problem);
});

it("runs research to a sourced answer, ends the session and reports its cost", async () => {
  const owner = await connect(OWNER);
  readyForResearch();
  let checks = 0;
  const answer = {
    summary: "Yes.",
    findings: [
      { claim: "A", quote: "a", sourceUrl: "https://a.example" },
      { claim: "No source", quote: "b", sourceUrl: "somewhere" },
    ],
  };
  replies[STATUS] = () =>
    ++checks < 3 ? data({ status: "RUNNING" })() : data({ status: "COMPLETED", result: { status: "success", result: JSON.stringify(answer) } })();

  vi.useFakeTimers({ toFake: ["setTimeout", "Date"] });
  const started = await call(owner, "start_web_research", { question: "Is it true?", startUrl: "https://a.example/start" });
  expect(started).toMatchObject({ status: "running", liveViewUrl: "https://live.example/s1" });
  expect(JSON.stringify(started)).not.toContain("wss://");
  await expect(call(owner, "start_web_research", { question: "Another?" })).rejects.toThrow("in progress");
  expect(await call(owner, "get_web_research")).toMatchObject({ status: "running" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);

  expect(sent(START)).toHaveLength(1);
  expect(sent(START)[0].body.session).toMatchObject({ credit_limit: 0.3, live_view: { read_only: true }, timeout: { max_duration: 8 } });
  expect(sent(TASK)[0].body).toMatchObject({ async: true, model: "gpt-6-luna", max_steps: 20, url: "https://a.example/start" });
  expect(sent(END)).toHaveLength(1);
  expect(await call(owner, "get_web_research", { researchId: started.researchId })).toMatchObject({
    status: "done",
    summary: "Yes.",
    findings: [answer.findings[0]],
    creditsUsed: 0.09,
    replayUrl: "https://api.example/replay",
  });
});

it.each([
  ["a failed task inside a completed workflow", data({ status: "COMPLETED", result: { status: "error", error: "x" } })],
  ["plain text instead of findings", data({ status: "COMPLETED", result: "I could not do it" })],
  ["a failed workflow", data({ status: "FAILED", error: "x" })],
  ["a workflow that never ends", data({ status: "RUNNING" })],
  ["a status address that never answers", () => new Response("", { status: 500 })],
])("ends the session after %s, and allows the next run", async (_name, status) => {
  const owner = await connect(OWNER);
  readyForResearch();
  replies[STATUS] = status;
  vi.useFakeTimers({ toFake: ["setTimeout", "Date"] });
  await call(owner, "start_web_research", { question: "Is it true?" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
  expect(await call(owner, "get_web_research")).toMatchObject({ status: "failed", creditsUsed: 0.09 });
  expect(sent(END)).toHaveLength(1);
  expect(await call(owner, "start_web_research", { question: "Again?" })).toMatchObject({ status: "running" });
  await t.finishAllScheduledFunctions(vi.runAllTimers);
});

it("does not leave a session open when the task cannot start, and starts none on a low balance", async () => {
  const owner = await connect(OWNER);
  readyForResearch();
  replies[TASK] = () => new Response("", { status: 400 });
  await expect(call(owner, "start_web_research", { question: "Is it true?" })).rejects.toThrow("could not complete");
  expect(sent(END)).toHaveLength(1);

  replies["GET /v1/billing"] = data({ credits: 0.1 });
  await expect(call(owner, "start_web_research", { question: "Is it true?" })).rejects.toThrow("0.10 credits left");
  expect(sent(START)).toHaveLength(1);
});

it("keeps the tools that cost more for the owner", async () => {
  const client = await connect(guest("a"));
  const names = (await client.listTools()).tools.map((tool) => tool.name);
  expect(names).toEqual(expect.arrayContaining(["read_web_pages", "check_published_post"]));
  for (const [name, args] of [
    ["start_web_research", { question: "x" }],
    ["get_web_research", {}],
    ["capture_page_image", { url: "https://a.example" }],
    ["get_anchor_usage", {}],
  ] as const) {
    expect(names).not.toContain(name);
    await expect(call(client, name, args)).rejects.toThrow("Owner access required");
  }
  expect(calls).toEqual([]);
});

it("stores a page image and reports usage for the owner", async () => {
  const owner = await connect(OWNER);
  readyForResearch();
  replies["POST /v1/tools/screenshot"] = () => new Response(new Uint8Array([1, 2]), { headers: { "Content-Type": "image/png" } });
  expect((await call(owner, "capture_page_image", { url: "https://a.example" })).imageUrl).toMatch(/^https?:/);
  replies["POST /v1/tools/screenshot"] = () => Response.json({ data: {} });
  await expect(call(owner, "capture_page_image", { url: "https://a.example" })).rejects.toThrow("did not return an image");
  expect(await call(owner, "get_anchor_usage")).toMatchObject({ plan: "free", creditsLeft: 4.2 });
});

it("explains a missing key and an empty balance without the key", async () => {
  const owner = await connect(OWNER);
  replies["GET /v1/billing"] = () => new Response("", { status: 402 });
  await expect(call(owner, "get_anchor_usage")).rejects.toThrow("no credits left");
  vi.stubEnv("ANCHORBROWSER_API_KEY", "");
  await expect(call(owner, "get_anchor_usage")).rejects.toThrow("not set up");
});

it("turns HTML into readable text", () => {
  expect(parsePage("<title>A</title><ul><li>One</li><li>Two &#8217;n&#x27; <b>three</b></li></ul><!-- no -->").text).toContain("One\nTwo \u2019n' three");
  expect(parsePage('<meta property="og:title" content="It\'s on"><p>x</p>').title).toBe("It's on");
  expect(comparePost("We\u2019re live! https://t.example/1", "<p>We're live!</p>").match).toBe("same");
});

it("reports links apart, and never calls an unseen link-only post the same", () => {
  expect(comparePost("https://t.example/1", "<p>Sign in</p>")).toMatchObject({ match: "not_found", linksNotSeen: ["https://t.example/1"] });
  expect(comparePost("https://t.example/1", '<a href="https://t.example/1">x</a>').match).toBe("same");
  expect(comparePost("Out now. https://t.example/1", "<p>Out now.</p>")).toMatchObject({ match: "same", linksNotSeen: ["https://t.example/1"] });
});

it("stops reading a page that does not end", async () => {
  let sentBytes = 0;
  const chunk = new TextEncoder().encode("a".repeat(100_000));
  replies[UNLOCK] = () =>
    new Response(new ReadableStream({ pull: (c) => { sentBytes += chunk.length; c.enqueue(chunk); } }), { headers: { "Content-Type": "text/plain" } });
  const { pages } = await call(await connect(OWNER), "read_web_pages", { urls: ["https://a.example"] });
  expect(pages[0]).toMatchObject({ ok: true, truncated: true });
  expect(sentBytes).toBeLessThan(2_500_000);
});

it("reads a hostile page of unclosed tags in linear time", () => {
  const started = performance.now();
  for (const piece of ["<script ", "<!--", "<", "<title ", "<head ", "<meta "]) parsePage(piece.repeat(Math.floor(2_000_000 / piece.length)));
  expect(performance.now() - started).toBeLessThan(5_000);
  expect(comparePost("a. b.", "<".repeat(200_000)).match).toBe("not_found");
});
