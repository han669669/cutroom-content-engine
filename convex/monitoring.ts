"use node";

import { NodeClient, defaultStackParser, makeNodeTransport } from "@sentry/node";
import { v } from "convex/values";
import { internalAction } from "./_generated/server";

export const capture = internalAction({
  args: { category: v.union(v.literal("mcp_exception"), v.literal("mcp_5xx"), v.literal("research_failed")) },
  returns: v.boolean(),
  handler: async (_ctx, { category }) => {
    const dsn = process.env.SENTRY_DSN;
    if (!dsn) return false;
    try {
      const client = new NodeClient({
        dsn, transport: makeNodeTransport, stackParser: defaultStackParser,
        integrations: [], dataCollection: { userInfo: false, httpBodies: [], mcp: { inputs: false, outputs: false } },
        sendClientReports: false,
        beforeSend: ({ event_id, timestamp }) => ({
          type: undefined, event_id, timestamp, platform: "node", level: "error",
          environment: process.env.SENTRY_ENVIRONMENT === "production" ? "production" : "development",
          exception: { values: [{ type: "CutroomError", value: category }] },
          fingerprint: ["cutroom", category],
        }),
      });
      client.init();
      client.captureException(new Error(category));
      return await client.close(1500);
    } catch {
      return false;
    }
  },
});
