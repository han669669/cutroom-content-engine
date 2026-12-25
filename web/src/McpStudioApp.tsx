import {
  useApp,
  useHostFonts,
  useHostStyleVariables,
} from "@modelcontextprotocol/ext-apps/react";
import { useCallback, useState } from "react";
import { z } from "zod";
import { StudioShell } from "./StudioShell";
import type {
  ChannelId,
  ManualDeliveryKit,
  StudioActions,
  StudioPayload,
  StudioTab,
} from "./types";

function parseStructured<T>(result: unknown): T | null {
  if (!result || typeof result !== "object") return null;
  const sc = (result as { structuredContent?: unknown }).structuredContent;
  return sc && typeof sc === "object" ? (sc as T) : null;
}

export function McpStudioApp() {
  const [data, setData] = useState<StudioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<StudioTab>("queue");
  const [channelFilter, setChannelFilter] = useState<ChannelId | "all">("all");
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [safeInsets, setSafeInsets] = useState({ top: 0, right: 0, bottom: 0, left: 0 });

  const { app } = useApp({
    appInfo: { name: "Cutroom", version: "0.1.0" },
    capabilities: { tools: {} },
    onAppCreated: (createdApp) => {
      createdApp.registerTool(
        "select_draft",
        {
          title: "Select Draft in Studio",
          description: "Focus a specific content draft inside Cutroom.",
          inputSchema: z.object({ draftId: z.string() }),
        },
        async ({ draftId }) => {
          setSelectedTab("queue");
          setSelectedDraftId(draftId);
          return { content: [{ type: "text", text: `Focused draft ${draftId}.` }] };
        },
      );

      createdApp.registerTool(
        "filter_queue",
        {
          title: "Filter Studio Queue",
          description: "Switch studio tab or filter review queue by channel.",
          inputSchema: z.object({
            tab: z.enum(["queue", "ingest", "voice", "routines", "connect"]).optional(),
            channel: z.enum(["all", "linkedin_company", "x_company", "contra_community"]).optional(),
          }),
        },
        async ({ tab, channel }) => {
          if (tab) setSelectedTab(tab);
          if (channel) setChannelFilter(channel);
          return { content: [{ type: "text", text: "Updated studio view." }] };
        },
      );

      createdApp.ontoolresult = (result) => {
        const payload = parseStructured<StudioPayload>(result);
        if (payload?.snapshot) {
          setData(payload);
          if (payload.initialTab) setSelectedTab(payload.initialTab);
          if (payload.initialChannel) setChannelFilter(payload.initialChannel);
          if (payload.initialDraftId) setSelectedDraftId(payload.initialDraftId);
          setLoading(false);
          setError(null);
        }
      };

      createdApp.onhostcontextchanged = (ctx) => {
        if (ctx.safeAreaInsets) setSafeInsets(ctx.safeAreaInsets);
      };
    },
  });

  useHostStyleVariables(app);
  useHostFonts(app);

  const callTool = useCallback(
    async <T,>(name: string, args: Record<string, unknown>): Promise<T> => {
      if (!app) throw new Error("Not connected to MCP host.");
      const res = await app.callServerTool({ name, arguments: args });
      if (res.isError) {
        const text =
          Array.isArray(res.content) && res.content[0] && "text" in res.content[0]
            ? String((res.content[0] as { text?: string }).text ?? "Tool error")
            : "Tool error";
        throw new Error(text);
      }
      const parsed = parseStructured<T>(res);
      return parsed ?? (res as unknown as T);
    },
    [app],
  );

  const refresh = useCallback(async () => {
    try {
      const payload = await callTool<StudioPayload>("open_content_studio", {});
      if (payload?.snapshot) {
        setData(payload);
        setError(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [callTool]);

  const actions: StudioActions = {
    refresh,
    async reviewDraft(input) {
      await callTool("review_draft", input as unknown as Record<string, unknown>);
      await refresh();
    },
    async buildManualKit(input) {
      const res = await callTool<{ kit: ManualDeliveryKit }>("build_manual_post_kit", input);
      await refresh();
      return res.kit;
    },
    async markPostedManually(input) {
      await callTool("mark_posted_manually", input as unknown as Record<string, unknown>);
      await refresh();
    },
    async ingestMedia(input) {
      await callTool("ingest_media", input as unknown as Record<string, unknown>);
      await refresh();
    },
    async runClipQa(input) {
      await callTool("prepare_edit_clip_qa", {
        mediaItemId: "manual",
        title: input.title,
        startMs: 0,
        endMs: 12000,
        trimmedLeadInMs: 0,
        openingVerbalHook: input.openingVerbalHook,
        topTextHook: input.topTextHook,
        rawCaptions: [{ startMs: 0, endMs: 12000, text: input.captionText }],
        keptPauses: [{ startMs: 4200, endMs: 5200, durationMs: 1000, intentionalLanding: true, reason: "Reframe pause" }],
        cutOffWordDetected: input.cutOffWordDetected,
        audioSyncDriftMs: input.audioSyncDriftMs,
      });
      await refresh();
    },
    async updateSkill(input) {
      await callTool("update_skill_playbook", {
        skillId: input.skillId,
        appendLearnings: input.learning ? [input.learning] : undefined,
        instructions: input.instructions,
      });
      await refresh();
    },
    async runMorningRoutine() {
      await callTool("run_morning_routine", {});
      await refresh();
    },
    askClaude: app
      ? (prompt: string) => {
          void app.sendMessage({ role: "user", content: [{ type: "text", text: prompt }] });
        }
      : undefined,
    toggleFullscreen: app
      ? () => {
          void app.requestDisplayMode({ mode: "fullscreen" });
        }
      : undefined,
  };

  return (
    <StudioShell
      data={data}
      loading={loading}
      error={error}
      embedded
      selectedTab={selectedTab}
      onTabChange={setSelectedTab}
      channelFilter={channelFilter}
      onChannelFilterChange={setChannelFilter}
      selectedDraftId={selectedDraftId}
      onSelectDraft={setSelectedDraftId}
      actions={actions}
      safeAreaStyle={{
        paddingTop: safeInsets.top,
        paddingRight: safeInsets.right,
        paddingBottom: safeInsets.bottom,
        paddingLeft: safeInsets.left,
      }}
    />
  );
}
