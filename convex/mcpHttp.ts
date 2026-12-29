import { httpActionGeneric, type HttpRouter } from "convex/server";
import type { ToolCtx } from "@convex-dev/mcp";
import { components, internal } from "./_generated/api";
import { MUSE_REDIRECTS } from "./consent";
import { DRAFTS_APP_URI, draftsAppResource } from "./draftsApp";
import { mcp } from "./mcp";
import { isOwner } from "./owner";
import { reportFailure } from "./reportFailure";

// @convex-dev/mcp 0.1.0 serves tools only. This layer adds the one read-only
// UI resource that MCP Apps hosts need and one start prompt, and hides owner-only tools from guests.
export const OWNER_TOOLS = new Set([
  "start_web_research",
  "get_web_research",
  "capture_page_image",
  "get_anchor_usage",
  "get_treg_usage",
  "record_morning_tick",
]);
const MODERN_VERSION = "2026-07-28";
// Hosts that list server prompts show this one in a menu, so the user can start without typing.
const START_PROMPT = { name: "set_up_dodo", title: "Set up Dodo", description: "Open the Dodo card and turn a video or a researched topic into posts." };
// Apps that connected before the rename can still hold the old prompt name.
const OLD_START_PROMPT = "set_up_cutroom";
const TTL_MS = 5 * 60_000;

type Rpc = { id?: string | number; method?: string; params?: { uri?: unknown; name?: unknown } };
type RpcReply = { result?: Record<string, unknown> };

export async function handleMcpPost(ctx: ToolCtx, req: Request): Promise<Response> {
  try {
    const response = await dispatch(ctx, req);
    if (response.status >= 500) await reportFailure(ctx, "mcp_5xx");
    return response;
  } catch (error) {
    await reportFailure(ctx, "mcp_exception");
    throw error;
  }
}

async function dispatch(ctx: ToolCtx, req: Request): Promise<Response> {
  const text = await req.text();
  const caller = await mcp.authenticate(ctx, req);
  if (caller && !(await ctx.runQuery(internal.workspace.hasAccess, { userId: caller.userId }))) {
    // The key was replaced or the workspace was deleted. Answer as if nobody signed in.
    const headers = new Headers(req.headers);
    headers.delete("Authorization");
    return await mcp.handleMcp(ctx, new Request(req.url, { method: "POST", headers, body: text }));
  }
  const forward = () => mcp.handleMcp(ctx, new Request(req.url, { method: "POST", headers: req.headers, body: text }));

  let rpc: Rpc;
  try {
    rpc = JSON.parse(text) as Rpc;
  } catch {
    return await forward();
  }

  if (rpc?.method === "initialize" || rpc?.method === "server/discover" || rpc?.method === "tools/list") {
    const response = await forward();
    if (!response.ok) return response;
    const reply = (await response.json()) as RpcReply;
    if (reply.result && rpc.method === "tools/list") {
      const tools = reply.result.tools as { name: string }[];
      if (!isOwner(caller?.userId)) reply.result.tools = tools.filter((t) => !OWNER_TOOLS.has(t.name));
    } else if (reply.result) {
      reply.result.capabilities = { ...(reply.result.capabilities as object), resources: {}, prompts: {} };
    }
    return Response.json(reply, { headers: response.headers });
  }

  const isExtraCall =
    typeof rpc?.method === "string" && /^(resources|prompts)\//.test(rpc.method) && rpc.id !== undefined;
  // Browser origins and missing credentials keep the component's own refusals.
  if (!isExtraCall || req.headers.has("Origin")) return await forward();
  if (!caller) return await forward();

  let result: Record<string, unknown>;
  if (rpc.method === "resources/list") {
    const { uri, mimeType } = draftsAppResource();
    result = { resources: [{ uri, mimeType, name: "cutroom-drafts", title: "Dodo drafts" }] };
  } else if (rpc.method === "resources/templates/list") {
    result = { resourceTemplates: [] };
  } else if (rpc.method === "resources/read") {
    if (rpc.params?.uri !== DRAFTS_APP_URI) {
      return Response.json({ jsonrpc: "2.0", id: rpc.id, error: { code: -32602, message: "Unknown resource" } });
    }
    result = { contents: [draftsAppResource()] };
  } else if (rpc.method === "prompts/list") {
    result = { prompts: [START_PROMPT] };
  } else if (rpc.method === "prompts/get") {
    if (rpc.params?.name !== START_PROMPT.name && rpc.params?.name !== OLD_START_PROMPT) {
      return Response.json({ jsonrpc: "2.0", id: rpc.id, error: { code: -32602, message: "Unknown prompt" } });
    }
    result = { messages: [{ role: "user", content: { type: "text", text: "Set up Dodo" } }] };
  } else {
    return await forward();
  }

  if (req.headers.get("MCP-Protocol-Version") === MODERN_VERSION) {
    result = {
      resultType: "complete",
      ...result,
      ttlMs: TTL_MS,
      cacheScope: "public",
      _meta: { "io.modelcontextprotocol/serverInfo": { name: mcp.options.name, version: mcp.options.version } },
    };
  }
  return Response.json({ jsonrpc: "2.0", id: rpc.id, result });
}

// Muse can ask the person for a client ID instead of registering itself. This one is public
// and works only with Muse's own return addresses.
export const MUSE_CLIENT_ID = "muse";

async function handleAuthorize(ctx: ToolCtx, req: Request): Promise<Response> {
  if (
    new URL(req.url).searchParams.get("client_id") === MUSE_CLIENT_ID &&
    !(await ctx.runQuery(components.mcp.clients.get, { clientId: MUSE_CLIENT_ID }))
  ) {
    await ctx.runMutation(components.mcp.clients.upsertMetadataDocument, {
      clientId: MUSE_CLIENT_ID,
      clientName: "Muse",
      clientUri: "https://muse.ai/",
      redirectUris: MUSE_REDIRECTS,
    });
  }
  // The component has no public method for this step.
  return await mcp["handleAuthorize"](ctx, req);
}

export function registerMcpRoutes(http: HttpRouter): void {
  const route: HttpRouter["route"] = (spec) => {
    const isEndpoint = "path" in spec && spec.path === mcp.path && spec.method === "POST";
    const isAuthorize = "path" in spec && spec.path === `${mcp.path}/oauth/authorize` && spec.method === "GET";
    const handler = isEndpoint ? handleMcpPost : isAuthorize ? handleAuthorize : null;
    http.route(handler ? { ...spec, handler: httpActionGeneric(handler) } : spec);
  };
  mcp.registerRoutes({ route } as HttpRouter);
}
