import { McpServer, tool } from "@convex-dev/mcp";
import { ConvexError, v } from "convex/values";
import { api, components, internal } from "./_generated/api";

const DEFAULT_BUSINESS_ID = "commercial-a11studio-pro";

// Native Convex-hosted MCP server (2026-07-28 + built-in OAuth 2.1).
// Note: @convex-dev/mcp serves tools over Streamable HTTP with built-in OAuth.
// The interactive ui:// Artifacts studio, resources, prompts, and stdio transport
// are served by server/src/mcp/create-server.ts.
export const mcp = new McpServer(components.mcp, {
  name: "cutroom",
  title: "Cutroom",
  version: "0.1.0",
  instructions:
    "Cutroom, your written content that made the cut. Manage brand voice, drafts, QA clips, and Anchor Browser page extraction for commercial.a11studio.pro. Publishing is manual-only.",
  consentUrl: `${process.env.SITE_URL ?? "http://127.0.0.1:4317"}/connect`,
  describeTools: true,
  scopes: {
    "cutroom:read": "Read brand voice, drafts, clips, and skills",
    "cutroom:write": "Update drafts, skills, and trigger Anchor Browser reads",
  },
  tools: {
    get_brand_voice: tool({
      description: "Return the commercial.a11studio.pro brand voice profile.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx) => {
        const profile = await ctx.runQuery(api.businesses.getByBusinessId, {
          businessId: DEFAULT_BUSINESS_ID,
        });
        if (!profile) {
          throw new ConvexError("Brand voice profile not seeded yet. Run seed:seedCommercialA11.");
        }
        return profile;
      },
    }),
    list_drafts: tool({
      description: "List Cutroom drafts for commercial.a11studio.pro.",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx) => {
        return await ctx.runQuery(api.drafts.listByBusiness, {
          businessId: DEFAULT_BUSINESS_ID,
        });
      },
    }),
    list_skills: tool({
      description: "List active Cutroom skills (taste_clipping, edit, morning_routine).",
      args: {},
      annotations: { readOnlyHint: true, openWorldHint: false },
      scope: "cutroom:read",
      handler: async (ctx) => {
        return await ctx.runQuery(api.skills.listByBusiness, {
          businessId: DEFAULT_BUSINESS_ID,
        });
      },
    }),
    extract_url_with_anchor: tool({
      description: "Fetch and summarise a public URL using Anchor Browser (cleans up session in finally).",
      args: { url: v.string() },
      annotations: { readOnlyHint: true, openWorldHint: true },
      scope: "cutroom:write",
      handler: async (ctx, args) => {
        if (!args.url.startsWith("https://") && !args.url.startsWith("http://")) {
          throw new ConvexError("Only http and https URLs are allowed.");
        }
        return await ctx.runAction(api.anchor.extractPageTitle, { url: args.url });
      },
    }),
    record_morning_tick: tool({
      description: "Record a Morning Routine check entry in the notification outbox.",
      args: {},
      annotations: { destructiveHint: false, openWorldHint: false },
      scope: "cutroom:write",
      handler: async (ctx) => {
        await ctx.runMutation(internal.notifications.recordScheduledMorningTick, {});
        return { ok: true };
      },
    }),
  },
});

// Wired for the /connect consent page and connections UI.
// Fails closed until a Convex auth provider is configured (getUserIdentity() returns null).
export const {
  getAuthRequest,
  findAuthRequest,
  authorize,
  listConnections,
  revokeConnection,
  createApiKey,
} = mcp.api({
  getUserId: async (ctx) => (await ctx.auth.getUserIdentity())?.tokenIdentifier ?? null,
});

// Owner CLI helper (requires deploy credentials):
// npx convex run mcp:createApiKeyForUser '{"userId":"owner-han","name":"Grok Build Desktop"}'
export const { createApiKeyForUser } = mcp.internalApi();
