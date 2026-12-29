// Checks the live site as a new guest, then deletes its own test workspace. It writes to production, so get Han's approval first.
// Run: npm run check:live -- approved         no credits. The word confirms that Han approved this run.
//      npm run check:live -- approved treg    also 3 of Treg's free lookups, or 4 with TEST_LINKEDIN set to a public profile address
//      npm run check:live -- approved anchor  also 2 page reads on Han's Anchor Browser credits
// DODO_URL points it at another deployment.
import { createHash, randomBytes } from "node:crypto";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

const SITE = process.env.DODO_URL ?? "https://colorless-dodo-671.convex.site";
const CALLBACK = "http://127.0.0.1:4556/callback";
const APP = "Dodo live check";
const extra = process.argv.slice(2);
if (extra.some((name) => !["approved", "treg", "anchor"].includes(name))) throw new Error("Use approved, treg or anchor.");
if (!extra.includes("approved")) throw new Error(`This writes to ${SITE}. When Han has approved it, run: npm run check:live -- approved`);

let faults = 0;
const check = (name: string, ok: boolean) => {
  if (!ok) faults += 1;
  console.log(ok ? "ok    " : "FAILED", name);
};
const form = (path: string, fields: Record<string, string>, cookie = "") =>
  fetch(SITE + path, {
    method: "POST",
    redirect: "manual",
    headers: { Origin: SITE, "Content-Type": "application/x-www-form-urlencoded", ...(cookie ? { Cookie: cookie } : {}) },
    body: new URLSearchParams(fields).toString(),
  });
const json = async (response: Response): Promise<any> => {
  if (!response.ok) throw new Error(`${response.status} ${(await response.text()).slice(0, 300)}`);
  return response.json();
};
const cookieOf = (response: Response) => {
  const cookie = response.headers.get("set-cookie")?.split(";")[0];
  if (!cookie) throw new Error(`${response.status} and no workspace key in the answer`);
  return cookie;
};

// 1. Connect as a chat app does.
const { client_id } = await json(await fetch(`${SITE}/mcp/oauth/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ client_name: APP, redirect_uris: [CALLBACK] }),
}));
const code_verifier = randomBytes(32).toString("base64url");
const authorize = await fetch(`${SITE}/mcp/oauth/authorize?${new URLSearchParams({
  client_id,
  redirect_uri: CALLBACK,
  response_type: "code",
  code_challenge: createHash("sha256").update(code_verifier).digest("base64url"),
  code_challenge_method: "S256",
})}`, { redirect: "manual" });
const consent = new URL(authorize.headers.get("location")!);
check("the consent page is on the same site and opens", consent.origin === SITE && (await fetch(consent)).ok);
const settings = async (key: string) => (await fetch(`${SITE}/connect/settings`, { headers: { Cookie: key } })).text();
const cookies: string[] = []; // Every key that can open the test workspace, so that the end can always delete it.

try {
  const allowed = await form("/connect", { request: consent.searchParams.get("request")!, decision: "allow", workspace: "new" });
  cookies.push(cookieOf(allowed));
  const { access_token } = await json(await form("/mcp/oauth/token", {
    grant_type: "authorization_code",
    code: new URL(allowed.headers.get("location")!).searchParams.get("code")!,
    client_id,
    redirect_uri: CALLBACK,
    code_verifier,
  }));
  const client = new Client({ name: "live-check", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${SITE}/mcp`), { requestInit: { headers: { Authorization: `Bearer ${access_token}` } } }));
  const call = async (name: string, args: Record<string, unknown> = {}): Promise<any> => {
    const result: any = await client.callTool({ name, arguments: args });
    if (result.isError) throw new Error(`${name}: ${result.content[0].text}`);
    return result.structuredContent ?? JSON.parse(result.content[0].text);
  };

  // 2. The guided flow, from an empty workspace to three drafts.
  const tools = (await client.listTools()).tools.map((tool) => tool.name);
  check("a guest sees no owner tool", tools.includes("open_drafts") && !tools.includes("get_treg_usage"));
  await call("get_onboarding_status");
  await call("save_brand_voice", { name: APP, toneTraits: ["plain"], writingRules: ["Short lines"] });
  const { mediaItemId } = await call("ingest_video_source", { title: APP, rawText: "00:01.000 --> 00:03.000\nI saw the photograph and I ordered the jam." });
  const story = "Mina burned her first batch, then sold out by noon. She put one loaf beside the window and let the light do the work.";
  const bodies = [["linkedin_company", `${story} He said, "I saw the photograph."`], ["x_company", story], ["contra_community", 'A short note. He said, "This jam changed my life."']];
  const saved = await call("save_content_drafts", { drafts: bodies.map(([channel, body]) => ({ channel, title: APP, topHook: "Check", body, mediaItemId })) });
  const [linkedin, x, contra] = saved.results;
  const warnings = (result: any): string => result.channelValidation.warnings.join(" ");
  check("three drafts are saved", saved.saved === 3 && (await call("open_drafts")).drafts.length === 3);
  check("the same post on two channels gets a warning", /Almost the same/.test(warnings(linkedin)) && /Almost the same/.test(warnings(x)));
  check("only an invented quote gets a warning", /Check the quote/.test(warnings(contra)) && !/Check the quote/.test(warnings(linkedin)));

  // 3. A late rewrite never replaces a hand edit, and Undo goes back.
  const { externalId } = linkedin;
  const rewrite = (body: string, more: Record<string, unknown> = {}) =>
    call("save_content_drafts", { drafts: [{ externalId, channel: "linkedin_company", title: APP, topHook: "Check", body, mediaItemId, ...more }] });
  const mine = await rewrite("My edit", { basedOn: linkedin.updatedAt, byHand: true });
  check("a hand edit is saved", mine.saved === 1);
  check("a rewrite that did not read the edit is refused", (await rewrite("Late", { basedOn: linkedin.updatedAt })).saved === 0 && (await rewrite("Late")).saved === 0);
  check("a rewrite that read the edit is saved", (await rewrite("Rewrite", { basedOn: mine.results[0].updatedAt })).saved === 1);
  check("Undo brings the hand edit back", (await call("undo_draft_change", { externalId })).body === "My edit");
  const { contents }: any = await client.readResource({ uri: "ui://cutroom/drafts.html" });
  check("the card loads", contents[0].text.includes("Copy prompt"));

  // 4. The parts that use a partner's service.
  if (extra.includes("treg")) {
    const profiles = ["https://x.com/convex", ...(process.env.TEST_LINKEDIN ? [process.env.TEST_LINKEDIN] : [])];
    for (const profile of profiles) check(`Treg reads posts from ${new URL(profile).hostname}`, (await call("read_my_posts", { profile })).posts?.length > 0);
    check("Treg finds public posts", (await call("research_topic", { topic: "small business video marketing", source: "social", window: "week" })).sources?.length > 0);
  }
  if (extra.includes("anchor")) {
    const { pages } = await call("read_web_pages", { urls: ["https://www.convex.dev/", "https://github.com/get-convex/this-page-does-not-exist-check"] });
    check("Anchor Browser reads a page and finds a missing one", pages[0].ok && !pages[0].problem && pages[1].problem === "missing");
  }

  // 5. The settings page.
  const before = cookies[0]!;
  const page = await settings(before);
  check("settings show the connected app", page.includes(APP));
  const key = /name="key" value="([^"]+)"/.exec(page)![1]!;
  cookies.push(`${before.split("=")[0]}=${key}`); // Keep it before the change, because the answer can get lost.
  await form("/connect/settings", { action: "replace", key }, before);
  check("a replaced key stops, and the app stays connected", (await settings(before)).includes("No workspace") && (await call("open_drafts")).drafts.length === 3);
} catch (error) {
  check(String(error), false);
} finally {
  if (!cookies.length) check("the test workspace is deleted. No key came back, so an empty test workspace can remain", false);
  for (const cookie of cookies) await form("/connect/settings", { action: "delete", confirm: "DELETE" }, cookie);
  for (const cookie of cookies) check("the test workspace is deleted", (await settings(cookie)).includes("No workspace"));
}
console.log(faults ? `${faults} check(s) failed.` : "All live checks passed.");
process.exit(faults ? 1 : 0);
