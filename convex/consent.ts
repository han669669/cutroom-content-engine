import type { ActionCtx } from "./_generated/server";
import { components, internal } from "./_generated/api";
import { mcp } from "./mcp";
import { FAVICON_LINK, SHARED_STYLES, escapeHtml, renderConnectPage } from "./pages";
import { isWorkspaceKey, newWorkspaceKey, randomHex, sha256Hex } from "./workspace";

const COOKIE = "__Host-cutroom_workspace";
const COOKIE_MAX_AGE_SEC = 365 * 24 * 60 * 60;
const CODE_TTL_MS = 60_000;
const TRUSTED_HOSTS = ["claude.ai", "claude.com", "chatgpt.com"];

const HEADERS = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "no-store",
  "Content-Security-Policy":
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; frame-ancestors 'none'",
  "Referrer-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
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
    .consent { max-width: 520px; margin: 48px auto; }
    .consent h1 { font-size: 28px; line-height: 1.2; margin: 0 0 12px; }
    .consent p, .consent li { color: var(--ink-2); line-height: 1.55; }
    .consent label { display: flex; gap: 10px; padding: 12px 0; line-height: 1.45; }
    .consent input[type="text"], .consent input[type="password"] { width: 100%; min-height: 44px; padding: 10px 12px; font: inherit; color: var(--ink); background: var(--sunken); border: 1px solid var(--ring-strong); border-radius: var(--r-inner); }
    .consent .actions { display: flex; gap: 10px; margin-top: 20px; }
    .consent .actions .btn { min-height: 44px; }
    .consent .warn { padding: 12px; background: var(--sunken); border-radius: var(--r-inner); color: var(--ink); }
    .consent code { overflow-wrap: anywhere; }
  </style>
</head>
<body><div class="wrap"><main class="consent"><div class="panel">${body}</div></main></div></body>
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

function cookieKey(req: Request): string | null {
  for (const part of (req.headers.get("Cookie") ?? "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === COOKIE && value && isWorkspaceKey(value)) return value;
  }
  return null;
}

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
    return problem("The request expired or was already used. Start again from Claude or ChatGPT.", 410);
  }

  const known = await workspaceForKey(ctx, cookieKey(req));
  const client = escapeHtml(request.clientName ?? "An app");
  let destination = "";
  if (request.kind === "redirect" && request.redirectUri) {
    const target = new URL(request.redirectUri);
    const host = target.host || target.protocol;
    const trusted = target.protocol === "https:" && TRUSTED_HOSTS.includes(target.hostname);
    destination = trusted
      ? `<p>You return to <strong>${escapeHtml(host)}</strong> after this step.</p>`
      : `<p class="warn">Access goes to <strong>${escapeHtml(host)}</strong>. Continue only if you started this connection yourself.</p>`;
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
      ${
        known
          ? `<label><input type="radio" name="workspace" value="current" checked /> Use my workspace in this browser</label>`
          : `<label><input type="radio" name="workspace" value="new" checked /> Create my private workspace. No account or password is necessary.</label>`
      }
      <label><input type="radio" name="workspace" value="key" /> Use a workspace key from another browser</label>
      <input type="password" name="key" aria-label="Workspace key" placeholder="cutroom_ws_..." autocomplete="off" spellcheck="false" />
      ${
        known
          ? `<label><input type="checkbox" name="replace" value="yes" /><span>Another key replaces the workspace in this browser. I saved <a href="/connect/key" target="_blank">my current key</a> first.</span></label>`
          : ""
      }
      <div class="actions">
        <button class="btn btn-primary" type="submit" name="decision" value="allow">Connect</button>
        <button class="btn" type="submit" name="decision" value="deny" formnovalidate>Cancel</button>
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
    return problem("The request expired or was already used. Start again from Claude or ChatGPT.", 410);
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
      userId = `ws_${randomHex(16)}`;
      const created = await ctx.runMutation(internal.workspace.create, {
        workspaceId: userId,
        keyHash: await sha256Hex(key),
      });
      if (!created) return problem("Too many people joined in the last hour. Try again later.", 429);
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
  if (!decided) return problem("The request expired. Start again from Claude or ChatGPT.", 410);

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
  if (approved && key) {
    response.headers.set(
      "Set-Cookie",
      `${COOKIE}=${key}; Path=/; Max-Age=${COOKIE_MAX_AGE_SEC}; Secure; HttpOnly; SameSite=Lax`,
    );
  }
  return response;
}

export async function showWorkspaceKey(ctx: ActionCtx, req: Request): Promise<Response> {
  const key = cookieKey(req);
  if (!key || !(await workspaceForKey(ctx, key))) {
    return page(
      "Workspace key",
      `<h1>No workspace in this browser.</h1><p>Connect Claude or ChatGPT first.</p><p><a href="/connect">Open the connection guide</a></p>`,
    );
  }
  return page(
    "Workspace key",
    `<h1>Your workspace key</h1>
    <p>Use it to open the same brand voice and drafts from another browser. Keep it private. Anyone with this key can read and change your drafts.</p>
    <details><summary>Show the key</summary><p><code>${key}</code></p></details>
    <p><a href="/connect">Back to the connection guide</a></p>`,
  );
}
