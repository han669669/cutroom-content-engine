import type { ActionCtx } from "./_generated/server";
import { components, internal } from "./_generated/api";
import { mcp } from "./mcp";
import { FAVICON_LINK } from "./brand";
import { BRAND_LINK, SHARED_STYLES, escapeHtml, renderConnectPage } from "./pages";
import { isOwner } from "./owner";
import { appIdentities, identity, isWorkspaceKey, newWorkspaceKey, randomHex, sha256Hex } from "./workspace";

const COOKIE = "__Host-cutroom_workspace";
const COOKIE_MAX_AGE_SEC = 365 * 24 * 60 * 60;
const CODE_TTL_MS = 60_000;
const TRUSTED_HOSTS = ["claude.ai", "claude.com", "chatgpt.com"];
export const MUSE_REDIRECTS = ["https://agent.meta.ai/api/hatch/oauth/callback", "https://muse.ai/api/hatch/oauth/callback"];
// Exact addresses, named for the person. The warning stays for all of them.
const KNOWN_REDIRECTS: Record<string, string> = {
  "https://cursor.com/agents/mcp/oauth/callback": "Grok Bot or Grok Build",
  "https://www.cursor.com/agents/mcp/oauth/callback": "Grok Bot or Grok Build",
  "https://cursor.com/bot/mcp/oauth/callback": "Grok Bot",
  "https://grok.com/connectors-oauth-exchange-code/": "Grok",
  ...Object.fromEntries(MUSE_REDIRECTS.map((uri) => [uri, "Muse"])),
};

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
};

function page(title: string, body: string, status = 200): Response {
  return new Response(
    `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  ${FAVICON_LINK}
  <title>${escapeHtml(title)}</title>
  <style>${SHARED_STYLES}
    .consent { max-width: 560px; margin: 0 auto; padding: 8px 0 max(40px, env(safe-area-inset-bottom)); }
    .consent .panel { display: block; padding: clamp(20px, 5vw, 32px); }
    .consent h1 { font-size: clamp(26px, 6vw, 32px); font-weight: 600; letter-spacing: -0.03em; line-height: 1.12; margin: 0 0 14px; overflow-wrap: anywhere; }
    .consent h2 { font-size: 18px; margin: 28px 0 6px; padding-top: 24px; border-top: 1px solid var(--ring); }
    .consent p { margin: 0 0 12px; color: var(--ink-2); overflow-wrap: anywhere; }
    .consent p:last-child { margin-bottom: 0; }
    .consent .back { margin-top: 28px; }
    .consent .warn { padding: 12px 14px; background: var(--sunken); border-radius: var(--r-inner); color: var(--ink); }
    .consent label { display: flex; align-items: flex-start; gap: 12px; min-height: 44px; padding: 10px 0; }
    .consent input[type="radio"], .consent input[type="checkbox"] { flex: none; width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--ink); }
    .consent input[type="text"], .consent input[type="password"] { width: 100%; min-height: 48px; padding: 10px 14px; font: inherit; color: var(--ink); background: var(--surface); border: 1px solid var(--ring-strong); border-radius: var(--r-inner); }
    .consent .choices { display: grid; gap: 8px; margin-top: 20px; }
    .consent .choice { padding: 14px 16px; border-radius: var(--r-inner); box-shadow: inset 0 0 0 1px var(--ring-strong); cursor: pointer; }
    .consent .choice:has(input:checked) { background: var(--floor); box-shadow: inset 0 0 0 2px var(--ink); }
    .consent .choice small { display: block; font-size: 14px; color: var(--ink-3); }
    /* The key field appears only when it is needed. Browsers without :has always show it. */
    .consent .choices:has(input[name="workspace"]:not([value="key"]):checked) .key-entry { display: none; }
    .consent .actions { display: flex; gap: 10px; margin-top: 20px; }
    .consent .actions .btn { min-height: 48px; font-size: 16px; }
    .consent .decide .btn { flex: 1; }
    .consent summary { min-height: 44px; display: flex; align-items: center; cursor: pointer; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
    .consent .apps { list-style: none; margin: 0; padding: 0; }
    .consent .apps li { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; padding: 14px 0; border-top: 1px solid var(--ring); color: var(--ink-2); font-size: 14px; }
    .consent .apps strong { color: var(--ink); font-size: 16px; }
    .consent .apps li > div { flex: 1 1 200px; min-width: 0; overflow-wrap: anywhere; }
    .consent .btn-danger { background: #b42318; color: #fff; }
    .consent code { display: block; padding: 12px 14px; border-radius: 10px; background: var(--floor); box-shadow: inset 0 0 0 1px var(--ring); font: 14px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: var(--ink); overflow-wrap: anywhere; user-select: all; }
  </style>
</head>
<body><div class="wrap"><header class="nav">${BRAND_LINK}</header><main class="consent"><div class="panel">${body}</div></main></div></body>
</html>`,
    { status, headers: HEADERS },
  );
}

function problem(message: string, status = 400): Response {
  return page(
    "Cutroom connection",
    `<h1>This connection did not finish.</h1><p>${escapeHtml(message)}</p><p><a href="/connect">Open the connection guide</a></p>`,
    status,
  );
}

function settingsProblem(message: string, status = 400): Response {
  return page(
    "Workspace settings",
    `<h1>Nothing changed.</h1><p>${escapeHtml(message)}</p><p><a href="/connect/settings">Back to settings</a></p>`,
    status,
  );
}

function cookieKey(req: Request): string | null {
  for (const part of (req.headers.get("Cookie") ?? "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === COOKIE && value && isWorkspaceKey(value)) return value;
  }
  return null;
}

// Returns the workspace's current app identity.
async function workspaceForKey(ctx: ActionCtx, key: string | null): Promise<string | null> {
  if (!key || !isWorkspaceKey(key)) return null;
  return await ctx.runQuery(internal.workspace.findByKeyHash, { keyHash: await sha256Hex(key) });
}

function withParams(base: string, params: Record<string, string | undefined>): string {
  const url = new URL(base);
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(name, value);
  }
  return url.toString();
}

export async function showConnect(ctx: ActionCtx, req: Request): Promise<Response> {
  const requestId = new URL(req.url).searchParams.get("request");
  if (!requestId) {
    return new Response(renderConnectPage(mcp.resource), {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  const request = await ctx.runQuery(components.mcp.oauth.getAuthRequest, { requestId });
  if (!request || request.status !== "pending") {
    return problem("The request expired or was already used. Start again from your assistant.", 410);
  }

  const known = await workspaceForKey(ctx, cookieKey(req));
  const client = escapeHtml(request.clientName ?? "An app");
  let destination = "";
  if (request.kind === "redirect" && request.redirectUri) {
    const target = new URL(request.redirectUri);
    const host = target.host || target.protocol;
    const trusted = target.protocol === "https:" && TRUSTED_HOSTS.includes(target.hostname);
    const known = Object.hasOwn(KNOWN_REDIRECTS, request.redirectUri) ? KNOWN_REDIRECTS[request.redirectUri] : null;
    const isThisComputer = target.protocol === "http:";
    const owner = known ? `, the sign-in address of ${known}` : isThisComputer ? ", an app on this computer" : "";
    destination = trusted
      ? `<p>You return to <strong>${escapeHtml(host)}</strong> after this step.</p>`
      : `<p class="warn">Access goes to <strong>${escapeHtml(host)}</strong>${owner}. Continue only if you started this connection yourself.</p>`;
  }
  const deviceCheck =
    request.kind === "device"
      ? `<p class="warn">Your assistant must show this code: <strong>${escapeHtml(request.userCode ?? "")}</strong></p>
         <label><input type="checkbox" name="userCode" value="${escapeHtml(request.userCode ?? "")}" required /> The code matches.</label>`
      : "";

  return page(
    "Connect Cutroom",
    `<h1>Connect Cutroom to ${client}</h1>
    <p>The app gave this name itself. Cutroom did not verify it.</p>
    ${destination}
    <p>It can read and change your brand voice, video notes and drafts. It cannot publish posts.</p>
    <form method="post" action="/connect">
      <input type="hidden" name="request" value="${escapeHtml(requestId)}" />
      ${deviceCheck}
      <div class="choices">
        ${
          known
            ? `<label class="choice"><input type="radio" name="workspace" value="current" checked /><span>Use my workspace in this browser</span></label>`
            : `<label class="choice"><input type="radio" name="workspace" value="new" checked /><span>Create my private workspace<small>No email, account or password.</small></span></label>`
        }
        <label class="choice"><input type="radio" name="workspace" value="key" /><span>Use a workspace key from another browser</span></label>
        <div class="key-entry">
          <input type="password" name="key" aria-label="Workspace key" placeholder="cutroom_ws_..." autocomplete="off" autocapitalize="none" spellcheck="false" />
          ${
            known
              ? `<label><input type="checkbox" name="replace" value="yes" /><span>Another key replaces the workspace in this browser. I saved <a href="/connect/settings" target="_blank">my current key</a> first.</span></label>`
              : ""
          }
        </div>
      </div>
      <div class="actions decide">
        <button class="btn btn-primary" type="submit" name="decision" value="allow"><span class="btn-text">Connect</span></button>
        <button class="btn btn-secondary" type="submit" name="decision" value="deny" formnovalidate><span class="btn-text">Cancel</span></button>
      </div>
    </form>`,
  );
}

export async function decideConnect(ctx: ActionCtx, req: Request): Promise<Response> {
  // Only this site's own form may decide.
  if (req.headers.get("Origin") !== mcp.siteUrl) return problem("Open the link from your assistant again.", 403);
  const form = new URLSearchParams(await req.text());
  const requestId = form.get("request") ?? "";
  const approved = form.get("decision") === "allow";

  const request = await ctx.runQuery(components.mcp.oauth.getAuthRequest, { requestId });
  if (!request || request.status !== "pending") {
    return problem("The request expired or was already used. Start again from your assistant.", 410);
  }

  let userId = "denied";
  let key: string | null = null;
  if (approved) {
    if (request.kind === "device" && form.get("userCode") !== request.userCode) {
      return problem("Confirm that the code matches your assistant first.");
    }
    const choice = form.get("workspace");
    const current = await workspaceForKey(ctx, cookieKey(req));
    const keepsCurrent = (next: string | null) => !current || current === next || form.get("replace") === "yes";
    const replaceWarning =
      "This browser holds the only copy of another workspace key. Go back, save your current key, and tick the box to replace it.";
    if (choice === "new") {
      if (!keepsCurrent(null)) return problem(replaceWarning, 409);
      key = newWorkspaceKey();
      const workspace = { workspaceId: `ws_${randomHex(16)}`, access: randomHex(16) };
      userId = identity(workspace);
      const created = await ctx.runMutation(internal.workspace.create, {
        ...workspace,
        keyHash: await sha256Hex(key),
      });
      if (!created) return problem("Too many new workspaces were created from your network or on Cutroom. Try again in an hour or tomorrow, or use a workspace key that you already have.", 429);
    } else {
      key = choice === "current" ? cookieKey(req) : (form.get("key") ?? "").trim();
      const found = await workspaceForKey(ctx, key);
      if (!found) return problem("That workspace key is not valid. Go back and check it.");
      if (!keepsCurrent(found)) return problem(replaceWarning, 409);
      userId = found;
    }
  }

  const code = approved ? `mcp_code_${randomHex(32)}` : undefined;
  const decided = await ctx.runMutation(components.mcp.oauth.decideAuthRequest, {
    requestId,
    userId,
    approved,
    codeHash: code ? await sha256Hex(code) : undefined,
    codeTtlMs: CODE_TTL_MS,
    confirmedUserCode: form.get("userCode") ?? undefined,
  });
  if (!decided) return problem("The request expired. Start again from your assistant.", 410);

  const response =
    decided.kind === "redirect"
      ? new Response(null, {
          status: 303,
          headers: {
            "Cache-Control": "no-store",
            Location: withParams(decided.redirectUri, {
              ...(code ? { code } : { error: "access_denied" }),
              state: decided.state,
              iss: mcp.issuer,
            }),
          },
        })
      : page(
          "Cutroom connection",
          approved
            ? "<h1>Cutroom is connected.</h1><p>Go back to your assistant.</p>"
            : "<h1>Connection cancelled.</h1><p>Nothing was shared.</p>",
        );
  return approved && key ? setCookie(response, key) : response;
}

function setCookie(response: Response, key: string | null): Response {
  response.headers.set(
    "Set-Cookie",
    `${COOKIE}=${key ?? ""}; Path=/; Max-Age=${key ? COOKIE_MAX_AGE_SEC : 0}; Secure; HttpOnly; SameSite=Lax`,
  );
  return response;
}

function noWorkspace(): Response {
  return page(
    "Workspace settings",
    `<h1>No workspace in this browser.</h1><p>Connect your assistant first. If you have a workspace key, enter it on that page.</p><p><a href="/connect">Open the connection guide</a></p>`,
  );
}

const DONE: Record<string, string> = {
  disconnected: "The app is disconnected. It can no longer open this workspace.",
  replaced: "Your key is replaced. The old key no longer works.",
};

const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export async function showSettings(ctx: ActionCtx, req: Request): Promise<Response> {
  const key = cookieKey(req);
  const userId = await workspaceForKey(ctx, key);
  if (!key || !userId) return noWorkspace();

  const lists = appIdentities(userId).map((id) => ctx.runQuery(components.mcp.grants.list, { userId: id }));
  const apps = (await Promise.all(lists)).flat();
  const rows = apps
    .map(
      (app) => `<li>
        <div><strong>${escapeHtml(app.name)}</strong><br />Connected ${day(app._creationTime)}. ${app.lastUsedAt ? `Last used ${day(app.lastUsedAt)}.` : "Not used yet."}</div>
        <form method="post" action="/connect/settings">
          <input type="hidden" name="app" value="${escapeHtml(app._id)}" />
          <button class="btn btn-secondary btn-sm" type="submit" name="action" value="disconnect" aria-label="Disconnect ${escapeHtml(app.name)}"><span class="btn-text">Disconnect</span></button>
        </form>
      </li>`,
    )
    .join("");
  // The person sees the new key before it takes effect, so a lost response cannot lock them out.
  const nextKey = newWorkspaceKey();
  const done = DONE[new URL(req.url).searchParams.get("done") ?? ""];

  return page(
    "Workspace settings",
    `<h1>Workspace settings</h1>
    ${done ? `<p class="warn" role="status">${done}</p>` : ""}
    <h2>Connected apps</h2>
    ${rows ? `<p>Each app gave its own name. Cutroom did not verify it. Dates are in UTC.</p><ul class="apps">${rows}</ul>` : "<p>No app is connected.</p>"}

    <h2>Workspace key</h2>
    <p>Use it to open the same brand voice and drafts from another browser. Keep it private. Anyone with this key can change or delete your workspace.</p>
    <details><summary>Show the key</summary><code>${key}</code></details>
    <details><summary>Replace the key</summary>
      <p>Do this if another person saw your key. Save this new key first:</p>
      <code>${nextKey}</code>
      <form method="post" action="/connect/settings">
        <input type="hidden" name="key" value="${nextKey}" />
        <label><input type="checkbox" required /><span>I saved the new key.</span></label>
        <label><input type="checkbox" name="disconnect" value="yes" checked /><span>Also disconnect every app. That person may have connected one. You then connect your own apps again.</span></label>
        <div class="actions"><button class="btn btn-primary" type="submit" name="action" value="replace"><span class="btn-text">Replace the key</span></button></div>
      </form>
    </details>

    ${
      isOwner(userId)
        ? ""
        : `<h2>Delete workspace</h2>
    <details><summary>Delete this workspace</summary>
      <p>This deletes your brand voice, video notes and drafts from Cutroom, and disconnects every app. You cannot undo it. A Claude Doc in your own account stays there.</p>
      <form method="post" action="/connect/settings">
        <label for="confirm">Type DELETE to confirm</label>
        <input type="text" id="confirm" name="confirm" pattern="DELETE" required autocomplete="off" spellcheck="false" />
        <div class="actions"><button class="btn btn-danger" type="submit" name="action" value="delete"><span class="btn-text">Delete everything</span></button></div>
      </form>
    </details>`
    }
    <p class="back"><a href="/connect">Back to the connection guide</a></p>`,
  );
}

export async function changeSettings(ctx: ActionCtx, req: Request): Promise<Response> {
  // Only this site's own form may change a workspace.
  if (req.headers.get("Origin") !== mcp.siteUrl) return settingsProblem("Open the settings page again.", 403);
  const form = new URLSearchParams(await req.text());
  const action = form.get("action");
  const nextKey = form.get("key") ?? "";
  const back = (done: string) =>
    new Response(null, { status: 303, headers: { "Cache-Control": "no-store", Location: `/connect/settings?done=${done}` } });

  const key = cookieKey(req);
  const userId = await workspaceForKey(ctx, key);
  if (!key || !userId) {
    // A second click arrives after the first one replaced the key.
    if (action === "replace" && (await workspaceForKey(ctx, nextKey))) return setCookie(back("replaced"), nextKey);
    return noWorkspace();
  }
  const keyHash = await sha256Hex(key);

  if (action === "disconnect") {
    for (const id of appIdentities(userId)) {
      await ctx.runMutation(components.mcp.grants.revoke, { userId: id, grantId: form.get("app") ?? "" });
    }
    return back("disconnected");
  }
  if (action === "replace") {
    if (!isWorkspaceKey(nextKey) || (await workspaceForKey(ctx, nextKey))) {
      return settingsProblem("That new key cannot be used. Open the settings page again.");
    }
    const replaced = await ctx.runMutation(internal.workspace.replaceKey, {
      oldKeyHash: keyHash,
      keyHash: await sha256Hex(nextKey),
      access: randomHex(16),
      disconnect: form.get("disconnect") === "yes",
    });
    // Another request replaced the key first. It was this person's second click only if the new key works.
    if (!replaced && !(await workspaceForKey(ctx, nextKey))) {
      return settingsProblem("Another person or browser replaced this key a moment ago. Your new key does not work.", 409);
    }
    return setCookie(back("replaced"), nextKey);
  }
  if (action === "delete") {
    if (isOwner(userId)) return settingsProblem("The owner workspace cannot be deleted here.", 403);
    if (form.get("confirm") !== "DELETE") return settingsProblem("Type DELETE to confirm. Nothing was deleted.");
    await ctx.runMutation(internal.workspace.remove, { keyHash });
    return setCookie(
      page(
        "Workspace deleted",
        `<h1>Your workspace is deleted.</h1><p>Every app is disconnected and the key no longer works. Cutroom removes the saved text in the next few minutes.</p><p><a href="/connect">Open the connection guide</a></p>`,
      ),
      null,
    );
  }
  return settingsProblem("Choose an action on the settings page.");
}
