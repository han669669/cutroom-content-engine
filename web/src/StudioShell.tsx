import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Clipboard,
  ExternalLink,
  Film,
  FolderOpen,
  Maximize2,
  MessageSquare,
  Plug,
  RefreshCw,
  Scissors,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type {
  ChannelId,
  ContentDraft,
  ManualDeliveryKit,
  SkillId,
  StudioActions,
  StudioPayload,
  StudioTab,
} from "./types";

const CHANNEL_LABELS: Record<ChannelId, string> = {
  linkedin_company: "LinkedIn Company",
  x_company: "X Company",
  contra_community: "Contra Community",
};

const CHANNEL_BADGE_SHORT: Record<ChannelId, string> = {
  linkedin_company: "in",
  x_company: "X",
  contra_community: "C",
};

const STATUS_STYLE: Record<ContentDraft["status"], { bg: string; fg: string; label: string }> = {
  draft: {
    bg: "var(--color-background-secondary)",
    fg: "var(--color-text-secondary)",
    label: "Draft",
  },
  in_review: {
    bg: "var(--color-background-warning)",
    fg: "var(--color-text-warning)",
    label: "Needs review",
  },
  approved: {
    bg: "var(--color-background-success)",
    fg: "var(--color-text-success)",
    label: "Ready to post",
  },
  scheduled: {
    bg: "var(--color-background-info)",
    fg: "var(--color-text-info)",
    label: "Scheduled",
  },
  published: {
    bg: "var(--color-background-success)",
    fg: "var(--color-text-success)",
    label: "Posted",
  },
  rejected: {
    bg: "var(--color-background-danger)",
    fg: "var(--color-text-danger)",
    label: "Rejected",
  },
  needs_changes: {
    bg: "var(--color-background-warning)",
    fg: "var(--color-text-warning)",
    label: "Changes requested",
  },
};

export interface StudioShellProps {
  data: StudioPayload | null;
  loading: boolean;
  error: string | null;
  embedded?: boolean;
  selectedTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  channelFilter: ChannelId | "all";
  onChannelFilterChange: (channel: ChannelId | "all") => void;
  selectedDraftId: string | null;
  onSelectDraft: (id: string | null) => void;
  actions: StudioActions;
  safeAreaStyle?: React.CSSProperties;
}

export function StudioSkeleton() {
  return (
    <div
      className="mx-auto max-w-[1152px] px-[12px] py-[16px] sm:p-[24px]"
      aria-busy="true"
      aria-label="Loading workspace"
    >
      <div
        className="flex flex-wrap items-start justify-between gap-3 border-b pb-[16px] sm:items-center"
        style={{ borderColor: "var(--color-border-tertiary)" }}
      >
        <div className="flex items-center gap-[12px]">
          <div className="skeleton h-[40px] w-[40px] shrink-0 rounded-[11.43px]" />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="skeleton h-[27.43px] w-[72px]" />
              <div className="skeleton h-[26.29px] w-[99.43px] rounded-full" />
              <div className="skeleton h-[26.29px] w-[140.57px] rounded-full" />
            </div>
            <div className="skeleton h-[16px] w-[297.14px] sm:w-[411.43px] max-w-full" />
          </div>
        </div>
        <div className="skeleton h-[50.29px] w-[90.29px] rounded-full" />
      </div>

      <div className="mt-[16px] flex gap-2 overflow-hidden pb-[4px]">
        <div className="skeleton h-[50.29px] w-[162.29px] shrink-0 rounded-full" />
        <div className="skeleton h-[50.29px] w-[130.29px] shrink-0 rounded-full" />
        <div className="skeleton h-[50.29px] w-[129.14px] shrink-0 rounded-full" />
        <div className="skeleton h-[50.29px] w-[136px] shrink-0 rounded-full" />
        <div className="skeleton h-[50.29px] w-[147.43px] shrink-0 rounded-full" />
      </div>

      <div className="mt-[16px] flex flex-wrap gap-2">
        <div className="skeleton h-[50.29px] w-[77.71px] rounded-full" />
        <div className="skeleton h-[50.29px] w-[132.57px] rounded-full" />
        <div className="skeleton h-[50.29px] w-[105.14px] rounded-full" />
        <div className="skeleton h-[50.29px] w-[128px] rounded-full" />
      </div>

      <div className="mt-[16px] grid gap-[16px] lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-[8px]">
          <div className="skeleton h-[130.29px] w-full rounded-[12px]" />
          <div className="skeleton h-[130.29px] w-full rounded-[12px]" />
          <div className="skeleton h-[114.29px] w-full rounded-[12px]" />
        </div>
        <div className="skeleton h-[541.71px] w-full rounded-[12px] lg:h-[513.14px]" />
      </div>
    </div>
  );
}

export function StudioShell({
  data,
  loading,
  error,
  embedded = false,
  selectedTab,
  onTabChange,
  channelFilter,
  onChannelFilterChange,
  selectedDraftId,
  onSelectDraft,
  actions,
  safeAreaStyle,
}: StudioShellProps) {
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [editHook, setEditHook] = useState("");
  const [editBody, setEditBody] = useState("");
  const [feedback, setFeedback] = useState("");
  const [activeKit, setActiveKit] = useState<ManualDeliveryKit | null>(null);
  const [postedUrlInput, setPostedUrlInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ingest form state
  const [ingestType, setIngestType] = useState<"video" | "audio" | "image" | "text" | "link">("text");
  const [ingestTitle, setIngestTitle] = useState("");
  const [ingestUrl, setIngestUrl] = useState("");
  const [ingestText, setIngestText] = useState("");

  // Clip QA quick-check state
  const [qaTitle, setQaTitle] = useState("Reframe test clip");
  const [qaOpeningHook, setQaOpeningHook] = useState("Most AI launch videos show the wrong thing.");
  const [qaTopHook, setQaTopHook] = useState("Skip the product demo.");
  const [qaCaption, setQaCaption] = useState("Um, most launch videos, uh, show a chat box. Show the customer moment.");
  const [qaCutoff, setQaCutoff] = useState(false);
  const [qaDrift, setQaDrift] = useState(0);

  // Skill editor state
  const [activeSkillId, setActiveSkillId] = useState<SkillId>("taste_clipping");
  const [newLearning, setNewLearning] = useState("");

  const filteredDrafts = useMemo(() => {
    const all = data?.snapshot.drafts ?? [];
    if (channelFilter === "all") return all;
    return all.filter((draft) => draft.channel === channelFilter);
  }, [data?.snapshot.drafts, channelFilter]);

  const activeDraft = useMemo(() => {
    if (selectedDraftId) {
      const exact = filteredDrafts.find((d) => d.id === selectedDraftId);
      if (exact) return exact;
    }
    return filteredDrafts[0] ?? null;
  }, [filteredDrafts, selectedDraftId]);

  useEffect(() => {
    setNotice(null);
  }, [selectedTab]);

  useEffect(() => {
    if (activeDraft) {
      setEditHook(activeDraft.topHook);
      setEditBody(activeDraft.body);
      setFeedback(activeDraft.humanFeedback ?? "");
      setPostedUrlInput(activeDraft.publishedUrl ?? "");
      setActiveKit((prev) => (prev?.draftId === activeDraft.id ? prev : null));
    }
  }, [activeDraft?.id, activeDraft?.updatedAt]);

  async function runAction(key: string, fn: () => Promise<void>, okText?: string) {
    setBusyKey(key);
    setNotice(null);
    try {
      await fn();
      if (okText) setNotice({ tone: "ok", text: okText });
    } catch (err) {
      setNotice({
        tone: "error",
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusyKey(null);
    }
  }

  function copySnippet(id: string, text: string) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    });
  }

  if (loading && !data) {
    return <StudioSkeleton />;
  }

  if (error && !data) {
    return (
      <div className="mx-auto max-w-xl p-6">
        <div
          className="rounded-xl border p-5"
          style={{
            backgroundColor: "var(--color-background-danger)",
            borderColor: "var(--color-border-secondary)",
            color: "var(--color-text-danger)",
          }}
        >
          <p className="font-semibold">Could not load Cutroom</p>
          <p className="mt-1 text-sm break-anywhere">{error}</p>
          <button
            type="button"
            onClick={() => runAction("retry", () => actions.refresh())}
            className="btn-press mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-medium"
            style={{
              backgroundColor: "var(--color-background-inverse)",
              color: "var(--color-text-inverse)",
            }}
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const snapshot = data?.snapshot;
  const voice = snapshot?.voiceProfiles[0];
  const skills = snapshot?.skills ?? [];
  const activeSkill = skills.find((s) => s.id === activeSkillId) ?? skills[0];
  const reviewPendingCount =
    snapshot?.drafts.filter((d) => d.status === "in_review" || d.status === "needs_changes").length ?? 0;

  const tabs: Array<{ id: StudioTab; label: string; icon: typeof Film; badge?: number }> = [
    { id: "queue", label: "Review Queue", icon: CheckCircle2, badge: reviewPendingCount },
    { id: "ingest", label: "Ingest & Clips", icon: Scissors },
    { id: "voice", label: "Voice & Skills", icon: Sparkles },
    { id: "routines", label: "Morning & Log", icon: FolderOpen },
    { id: "connect", label: "Connect & Stack", icon: Plug },
  ];

  const remoteMcpUrl =
    typeof window !== "undefined" && !embedded
      ? `${window.location.origin}/mcp`
      : "https://<your-deployment-host>/mcp";

  const llmsTxtUrl =
    typeof window !== "undefined" && !embedded
      ? `${window.location.origin}/llms.txt`
      : "https://<your-deployment-host>/llms.txt";

  const inspectorCmd = "npx @modelcontextprotocol/inspector@2.20.0 --cli node dist/server/stdio.js --method tools/list";
  const grokDesktopConfig = JSON.stringify(
    {
      mcpServers: {
        "cutroom-convex": { url: "https://colorless-dodo-671.convex.site/mcp" },
        "cutroom-studio": { command: "node", args: ["dist/server/stdio.js"] },
      },
    },
    null,
    2,
  );

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: "var(--color-background-tertiary)",
        color: "var(--color-text-primary)",
        ...safeAreaStyle,
      }}
    >
      <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
        <header
          className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
          style={{ borderColor: "var(--color-border-tertiary)" }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: "var(--color-background-inverse)",
                color: "var(--color-text-inverse)",
              }}
            >
              <div className="relative h-5 w-5 rounded-[3px] border border-current">
                <span
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--accent-signal)" }}
                />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
                  Cutroom
                </h1>
                <span
                  className="rounded-full px-2 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--color-background-secondary)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  {data?.backend === "convex" ? "Convex live" : "Local fallback"}
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--accent-signal-soft)",
                    color: "var(--accent-signal)",
                  }}
                >
                  Manual posting MVP
                </span>
              </div>
              <p className="truncate text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                Your written content that made the cut · {voice?.domain ?? "https://commercial.a11studio.pro"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {actions.toggleFullscreen ? (
              <button
                type="button"
                onClick={actions.toggleFullscreen}
                className="btn-press hover-surface inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium"
                style={{
                  borderColor: "var(--color-border-secondary)",
                  backgroundColor: "var(--color-background-primary)",
                }}
                aria-label="Toggle full screen"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Expand
              </button>
            ) : null}
            <button
              type="button"
              disabled={busyKey === "refresh"}
              onClick={() => runAction("refresh", () => actions.refresh(), "Refreshed studio state.")}
              className="btn-press hover-surface inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 text-xs font-medium"
              style={{
                borderColor: "var(--color-border-secondary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </header>

        <div className="relative mt-4">
          <nav className="flex gap-1.5 overflow-x-auto pb-1 pr-8" aria-label="Studio sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={(event) => {
                    event.currentTarget.scrollIntoView({ inline: "center", block: "nearest" });
                    onTabChange(tab.id);
                  }}
                  className="btn-press inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium"
                  style={{
                    borderColor: active ? "var(--color-border-primary)" : "var(--color-border-tertiary)",
                    backgroundColor: active
                      ? "var(--color-background-inverse)"
                      : "var(--color-background-primary)",
                    color: active ? "var(--color-text-inverse)" : "var(--color-text-secondary)",
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === "number" && tab.badge > 0 ? (
                    <span
                      className="rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums"
                      style={{
                        backgroundColor: active ? "var(--accent-signal)" : "var(--accent-signal-soft)",
                        color: active ? "#ffffff" : "var(--accent-signal)",
                      }}
                    >
                      {tab.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-1 w-8 sm:hidden"
            style={{
              background: "linear-gradient(to left, var(--color-background-tertiary), transparent)",
            }}
          />
        </div>

        {notice ? (
          <div
            role="status"
            className="panel-enter mt-3 flex items-center justify-between gap-2 rounded-lg border px-3.5 py-1.5 text-xs"
            style={{
              backgroundColor:
                notice.tone === "ok"
                  ? "var(--color-background-success)"
                  : "var(--color-background-danger)",
              borderColor: "var(--color-border-secondary)",
              color:
                notice.tone === "ok"
                  ? "var(--color-text-success)"
                  : "var(--color-text-danger)",
            }}
          >
            <span className="break-anywhere">{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="btn-press inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded px-3 text-xs font-semibold"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {/* TAB 1: REVIEW QUEUE & MANUAL POSTING KIT */}
        {selectedTab === "queue" ? (
          <section className="panel-enter mt-4 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(["all", "linkedin_company", "x_company", "contra_community"] as const).map((ch) => {
                const active = channelFilter === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onChannelFilterChange(ch)}
                    className="btn-press min-h-[44px] rounded-full border px-3.5 text-xs font-medium"
                    style={{
                      borderColor: active
                        ? "var(--color-border-primary)"
                        : "var(--color-border-tertiary)",
                      backgroundColor: active
                        ? "var(--color-background-secondary)"
                        : "var(--color-background-primary)",
                      color: active ? "var(--color-text-primary)" : "var(--color-text-tertiary)",
                    }}
                  >
                    {ch === "all" ? "All channels" : CHANNEL_LABELS[ch]}
                  </button>
                );
              })}
            </div>

            {filteredDrafts.length === 0 ? (
              <div
                className="rounded-xl border p-8 text-center"
                style={{
                  borderColor: "var(--color-border-tertiary)",
                  backgroundColor: "var(--color-background-primary)",
                }}
              >
                <p className="font-medium">No drafts in this filter yet.</p>
                <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                  Ingest media or ask Claude to run draft_channel_posts in Han&apos;s voice.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)]">
                <div className="space-y-2">
                  {filteredDrafts.map((draft) => {
                    const selected = activeDraft?.id === draft.id;
                    const badge = STATUS_STYLE[draft.status];
                    return (
                      <button
                        key={draft.id}
                        type="button"
                        onClick={() => onSelectDraft(draft.id)}
                        className="btn-press hover-surface w-full rounded-xl border p-3.5 text-left"
                        style={{
                          borderColor: selected
                            ? "var(--color-border-primary)"
                            : "var(--color-border-tertiary)",
                          backgroundColor: "var(--color-background-primary)",
                          boxShadow: selected ? "var(--shadow-sm)" : "none",
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold"
                              style={{
                                backgroundColor: "var(--color-background-secondary)",
                                color: "var(--color-text-primary)",
                              }}
                            >
                              {CHANNEL_BADGE_SHORT[draft.channel]}
                            </span>
                            <span className="truncate text-xs font-semibold">{draft.title}</span>
                          </div>
                          <span
                            className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium"
                            style={{ backgroundColor: badge.bg, color: badge.fg }}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p
                          className="mt-2 line-clamp-2 text-xs break-anywhere"
                          style={{ color: "var(--color-text-secondary)" }}
                        >
                          {draft.topHook}
                        </p>
                        <div
                          className="mt-2.5 flex flex-wrap items-center gap-3 text-xs tabular-nums"
                          style={{ color: "var(--color-text-tertiary)" }}
                        >
                          <span>Voice {draft.voiceLint.score}/100</span>
                          <span>
                            {draft.channelValidation.charCount}/{draft.channelValidation.charLimit}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeDraft ? (
                  <div
                    className="min-w-0 rounded-xl border p-4 sm:p-5"
                    style={{
                      borderColor: "var(--color-border-tertiary)",
                      backgroundColor: "var(--color-background-primary)",
                      boxShadow: "var(--shadow-hairline)",
                    }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className="text-xs font-medium uppercase tracking-wider"
                          style={{ color: "var(--color-text-tertiary)" }}
                        >
                          {CHANNEL_LABELS[activeDraft.channel]} · Manual posting
                        </p>
                        <h2 className="mt-0.5 text-base font-semibold break-anywhere">
                          {activeDraft.title}
                        </h2>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                        <span
                          className="rounded-md px-2 py-1 font-medium"
                          style={{
                            backgroundColor: activeDraft.voiceLint.passed
                              ? "var(--color-background-success)"
                              : "var(--color-background-danger)",
                            color: activeDraft.voiceLint.passed
                              ? "var(--color-text-success)"
                              : "var(--color-text-danger)",
                          }}
                        >
                          Voice {activeDraft.voiceLint.score}/100
                        </span>
                        <span
                          className="rounded-md px-2 py-1"
                          style={{
                            backgroundColor: "var(--color-background-secondary)",
                            color: "var(--color-text-secondary)",
                          }}
                        >
                          Avg {activeDraft.voiceLint.avgSentenceWords}w/sent
                        </span>
                      </div>
                    </div>

                    {activeDraft.voiceLint.violations.length > 0 ||
                    activeDraft.channelValidation.violations.length > 0 ? (
                      <div
                        className="mt-3 rounded-lg border p-3 text-xs"
                        style={{
                          backgroundColor: "var(--color-background-danger)",
                          borderColor: "var(--color-border-secondary)",
                          color: "var(--color-text-danger)",
                        }}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          <ShieldAlert className="h-4 w-4" />
                          Hard guardrail blocked approval
                        </div>
                        <ul className="mt-1 list-disc space-y-0.5 pl-5">
                          {[
                            ...activeDraft.voiceLint.violations,
                            ...activeDraft.channelValidation.violations,
                          ].map((v) => (
                            <li key={v}>{v}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {activeDraft.voiceLint.warnings.length > 0 ||
                    activeDraft.channelValidation.warnings.length > 0 ? (
                      <div
                        className="mt-3 rounded-lg border p-3 text-xs"
                        style={{
                          backgroundColor: "var(--color-background-warning)",
                          borderColor: "var(--color-border-secondary)",
                          color: "var(--color-text-warning)",
                        }}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          <AlertTriangle className="h-4 w-4" />
                          Editorial notes
                        </div>
                        <ul className="mt-1 list-disc space-y-0.5 pl-5">
                          {[
                            ...activeDraft.voiceLint.warnings,
                            ...activeDraft.channelValidation.warnings,
                          ].map((w) => (
                            <li key={w}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="mt-4 space-y-3">
                      <label className="block">
                        <span className="text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>
                          Top hook
                        </span>
                        <input
                          type="text"
                          value={editHook}
                          onChange={(e) => setEditHook(e.target.value)}
                          className="mt-1 min-h-[44px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                          style={{
                            borderColor: "var(--color-border-secondary)",
                            backgroundColor: "var(--color-background-tertiary)",
                            color: "var(--color-text-primary)",
                          }}
                        />
                      </label>
                      <label className="block">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium" style={{ color: "var(--color-text-secondary)" }}>
                            Post copy
                          </span>
                          <span className="tabular-nums" style={{ color: "var(--color-text-tertiary)" }}>
                            {editBody.length}/{activeDraft.channelValidation.charLimit} chars
                          </span>
                        </div>
                        <textarea
                          rows={5}
                          value={editBody}
                          onChange={(e) => setEditBody(e.target.value)}
                          className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm leading-relaxed outline-none"
                          style={{
                            borderColor: "var(--color-border-secondary)",
                            backgroundColor: "var(--color-background-tertiary)",
                            color: "var(--color-text-primary)",
                          }}
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>
                          Reviewer feedback (optional)
                        </span>
                        <input
                          type="text"
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          placeholder="e.g., Tighten opener to 5 words"
                          className="mt-1 min-h-[44px] w-full rounded-lg border px-3 py-2 text-xs outline-none"
                          style={{
                            borderColor: "var(--color-border-secondary)",
                            backgroundColor: "var(--color-background-tertiary)",
                            color: "var(--color-text-primary)",
                          }}
                        />
                      </label>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          runAction(
                            "approve",
                            () =>
                              actions.reviewDraft({
                                draftId: activeDraft.id,
                                decision: "approve",
                                humanFeedback: feedback || undefined,
                                updatedTopHook: editHook,
                                updatedBody: editBody,
                              }),
                            "Draft approved. Ready to open manual posting kit.",
                          )
                        }
                        className="btn-press hover-inverse inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--color-background-inverse)",
                          color: "var(--color-text-inverse)",
                        }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          runAction(
                            "save-edit",
                            () =>
                              actions.reviewDraft({
                                draftId: activeDraft.id,
                                decision: "edit",
                                humanFeedback: feedback || undefined,
                                updatedTopHook: editHook,
                                updatedBody: editBody,
                              }),
                            "Saved edits and re-linted voice.",
                          )
                        }
                        className="btn-press hover-surface inline-flex min-h-[44px] items-center rounded-lg border px-3.5 text-xs font-medium"
                        style={{ borderColor: "var(--color-border-secondary)" }}
                      >
                        Save edit
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(busyKey)}
                        onClick={() =>
                          runAction(
                            "changes",
                            () =>
                              actions.reviewDraft({
                                draftId: activeDraft.id,
                                decision: "needs_changes",
                                humanFeedback: feedback || "Needs another pass on voice/hook.",
                              }),
                            "Marked as needs changes.",
                          )
                        }
                        className="btn-press hover-surface inline-flex min-h-[44px] items-center rounded-lg border px-3.5 text-xs font-medium"
                        style={{ borderColor: "var(--color-border-secondary)" }}
                      >
                        Request changes
                      </button>

                      {activeDraft.status === "approved" || activeDraft.status === "published" ? (
                        <button
                          type="button"
                          disabled={Boolean(busyKey)}
                          onClick={() =>
                            runAction("kit", async () => {
                              const kit = await actions.buildManualKit({
                                draftId: activeDraft.id,
                                useAnchorPreview: activeDraft.channel === "contra_community",
                              });
                              setActiveKit(kit);
                            }, "Manual posting kit ready.")
                          }
                          className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold"
                          style={{
                            borderColor: "var(--accent-signal)",
                            color: "var(--accent-signal)",
                          }}
                        >
                          <Clipboard className="h-3.5 w-3.5" />
                          Open posting kit
                        </button>
                      ) : null}

                      {actions.askClaude ? (
                        <button
                          type="button"
                          onClick={() =>
                            actions.askClaude?.(
                              `Tighten draft "${activeDraft.title}" (${activeDraft.id}) for ${CHANNEL_LABELS[activeDraft.channel]} in Han's commercial.a11studio.pro voice. Feedback: ${feedback || "Make the opening line sharper."}`,
                            )
                          }
                          className="btn-press hover-surface inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium"
                          style={{ borderColor: "var(--color-border-secondary)" }}
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Ask Claude
                        </button>
                      ) : null}
                    </div>

                    {/* Manual delivery kit panel */}
                    {activeKit && activeKit.draftId === activeDraft.id ? (
                      <div
                        className="panel-enter mt-4 space-y-3 rounded-xl border p-4 text-xs"
                        style={{
                          borderColor: "var(--color-border-primary)",
                          backgroundColor: "var(--color-background-secondary)",
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold">
                            Manual Delivery Kit — {activeKit.channelLabel}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => copySnippet("kit-body", activeKit.copyText)}
                              className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 font-semibold"
                              style={{
                                backgroundColor: "var(--color-background-inverse)",
                                color: "var(--color-text-inverse)",
                              }}
                            >
                              <Clipboard className="h-3.5 w-3.5" />
                              {copiedId === "kit-body" ? "Copied post" : "Copy post"}
                            </button>
                            <a
                              href={activeKit.composeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 font-medium"
                              style={{
                                borderColor: "var(--color-border-secondary)",
                                backgroundColor: "var(--color-background-primary)",
                              }}
                            >
                              Open {CHANNEL_BADGE_SHORT[activeKit.channel]}
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                        </div>

                        <ol className="list-decimal space-y-1 pl-5" style={{ color: "var(--color-text-secondary)" }}>
                          {activeKit.steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ol>

                        {activeKit.tags.length > 0 ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-medium">Tags:</span>
                            {activeKit.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full px-2 py-0.5 text-xs"
                                style={{ backgroundColor: "var(--color-background-primary)" }}
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        ) : null}

                        <p style={{ color: "var(--color-text-tertiary)" }}>{activeKit.note}</p>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <input
                            type="url"
                            value={postedUrlInput}
                            onChange={(e) => setPostedUrlInput(e.target.value)}
                            placeholder="Optional live post URL after posting"
                            className="min-h-[44px] min-w-[200px] flex-1 rounded-lg border px-3 text-xs outline-none"
                            style={{
                              borderColor: "var(--color-border-secondary)",
                              backgroundColor: "var(--color-background-primary)",
                            }}
                          />
                          <button
                            type="button"
                            disabled={Boolean(busyKey)}
                            onClick={() =>
                              runAction(
                                "mark-posted",
                                async () => {
                                  await actions.markPostedManually({
                                    draftId: activeDraft.id,
                                    publishedUrl: postedUrlInput || undefined,
                                  });
                                },
                                "Marked posted manually.",
                              )
                            }
                            className="btn-press inline-flex min-h-[44px] items-center rounded-lg px-4 text-xs font-semibold text-white"
                            style={{ backgroundColor: "var(--accent-signal)" }}
                          >
                            Mark posted manually
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}
          </section>
        ) : null}

        {/* TAB 2: INGEST & CLIPS */}
        {selectedTab === "ingest" ? (
          <section className="panel-enter mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                <h2 className="text-sm font-semibold">Ingest media, text, or links</h2>
              </div>
              <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                External links use Anchor Browser (when configured) or SSRF-safe direct fetch. Transcripts parse fillers and landing pauses locally.
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(["text", "link", "video", "audio", "image"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setIngestType(t)}
                    className="btn-press min-h-[44px] rounded-md border px-3 text-xs font-medium capitalize"
                    style={{
                      borderColor:
                        ingestType === t
                          ? "var(--color-border-primary)"
                          : "var(--color-border-tertiary)",
                      backgroundColor:
                        ingestType === t
                          ? "var(--color-background-inverse)"
                          : "var(--color-background-tertiary)",
                      color:
                        ingestType === t
                          ? "var(--color-text-inverse)"
                          : "var(--color-text-secondary)",
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  value={ingestTitle}
                  onChange={(e) => setIngestTitle(e.target.value)}
                  placeholder="Title (e.g., Founder voice note for launch videos)"
                  className="min-h-[44px] w-full rounded-lg border px-3 py-2 text-xs outline-none"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                />
                <input
                  type="url"
                  value={ingestUrl}
                  onChange={(e) => setIngestUrl(e.target.value)}
                  placeholder="Optional URL (https://...)"
                  className="min-h-[44px] w-full rounded-lg border px-3 py-2 text-xs outline-none"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                />
                <textarea
                  rows={4}
                  value={ingestText}
                  onChange={(e) => setIngestText(e.target.value)}
                  placeholder="Paste transcript, notes, or raw copy (supports [pause:1.0s] markers)."
                  className="w-full rounded-lg border px-3 py-2.5 text-xs outline-none"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                />
                <button
                  type="button"
                  disabled={!ingestTitle.trim() || Boolean(busyKey)}
                  onClick={() =>
                    runAction(
                      "ingest",
                      async () => {
                        await actions.ingestMedia({
                          type: ingestType,
                          title: ingestTitle,
                          sourceUrl: ingestUrl || undefined,
                          rawText: ingestText || undefined,
                        });
                        setIngestTitle("");
                        setIngestUrl("");
                        setIngestText("");
                      },
                      "Ingested source dossier.",
                    )
                  }
                  className="btn-press hover-inverse inline-flex min-h-[44px] items-center rounded-lg px-4 text-xs font-semibold disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-background-inverse)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  Ingest source
                </button>
              </div>
            </div>

            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <div className="flex items-center gap-2">
                <Scissors className="h-4 w-4" />
                <h2 className="text-sm font-semibold">Edit Skill QA Self-Check</h2>
              </div>
              <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                Strips fillers and recases sentences, preserves landing pauses, checks &lt;=5-word top hooks, and flags unfixable defects.
              </p>

              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  value={qaTitle}
                  onChange={(e) => setQaTitle(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border px-3 text-xs"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                  placeholder="Clip title"
                />
                <input
                  type="text"
                  value={qaOpeningHook}
                  onChange={(e) => setQaOpeningHook(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border px-3 text-xs"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                  placeholder="First 3s verbal hook"
                />
                <input
                  type="text"
                  value={qaTopHook}
                  onChange={(e) => setQaTopHook(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border px-3 text-xs"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                  placeholder="Top text hook (5 words or fewer)"
                />
                <textarea
                  rows={2}
                  value={qaCaption}
                  onChange={(e) => setQaCaption(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-xs"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                  placeholder="Raw caption text"
                />
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex min-h-[44px] items-center gap-2">
                    <input type="checkbox" checked={qaCutoff} onChange={(e) => setQaCutoff(e.target.checked)} />
                    Simulate cut-off word
                  </label>
                  <label className="inline-flex min-h-[44px] items-center gap-2 tabular-nums">
                    Sync drift (ms):
                    <input
                      type="number"
                      value={qaDrift}
                      onChange={(e) => setQaDrift(Number(e.target.value))}
                      className="min-h-[44px] w-20 rounded border px-2 text-xs"
                      style={{
                        borderColor: "var(--color-border-secondary)",
                        backgroundColor: "var(--color-background-tertiary)",
                      }}
                    />
                  </label>
                </div>
                <button
                  type="button"
                  disabled={Boolean(busyKey)}
                  onClick={() =>
                    runAction(
                      "qa",
                      () =>
                        actions.runClipQa({
                          title: qaTitle,
                          openingVerbalHook: qaOpeningHook,
                          topTextHook: qaTopHook,
                          captionText: qaCaption,
                          cutOffWordDetected: qaCutoff,
                          audioSyncDriftMs: qaDrift,
                        }),
                      "Ran Edit Skill QA check.",
                    )
                  }
                  className="btn-press hover-inverse inline-flex min-h-[44px] items-center rounded-lg px-4 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--color-background-inverse)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  Run QA check
                </button>
              </div>
            </div>

            <div
              className="rounded-xl border p-4 sm:p-5 lg:col-span-2"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <h3 className="text-sm font-semibold tabular-nums">
                Ingested items ({snapshot?.mediaItems.length ?? 0}) & QA clips ({snapshot?.clips.length ?? 0})
              </h3>
              {(snapshot?.clips.length ?? 0) === 0 && (snapshot?.mediaItems.length ?? 0) === 0 ? (
                <p className="mt-2 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                  Nothing ingested yet. Add notes, a link, or run a QA check above.
                </p>
              ) : (
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {snapshot?.clips.map((clip) => (
                    <div
                      key={clip.id}
                      className="rounded-lg border p-3 text-xs"
                      style={{
                        borderColor: "var(--color-border-tertiary)",
                        backgroundColor: "var(--color-background-tertiary)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold break-anywhere">{clip.title}</span>
                        <span
                          className="rounded-full px-2 py-0.5 text-xs font-semibold uppercase"
                          style={{
                            backgroundColor:
                              clip.qaStatus === "flagged"
                                ? "var(--color-background-danger)"
                                : "var(--color-background-success)",
                            color:
                              clip.qaStatus === "flagged"
                                ? "var(--color-text-danger)"
                                : "var(--color-text-success)",
                          }}
                        >
                          {clip.qaStatus}
                        </span>
                      </div>
                      <p className="mt-1" style={{ color: "var(--color-text-secondary)" }}>
                        Top hook: &ldquo;{clip.topTextHook}&rdquo; · {clip.aspectRatio} {clip.framing}
                      </p>
                      <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                        Cleaned: {clip.cleanedCaptions[0]?.text ?? "—"}
                      </p>
                      <ul className="mt-2 space-y-1">
                        {clip.qaIssues.map((issue) => (
                          <li
                            key={`${clip.id}-${issue.code}`}
                            className="break-anywhere text-xs"
                            style={{
                              color:
                                issue.severity === "error"
                                  ? "var(--color-text-danger)"
                                  : "var(--color-text-success)",
                            }}
                          >
                            {issue.message}
                            {issue.fixApplied ? ` (${issue.fixApplied})` : ""}
                            {issue.reasonUnfixable ? ` — ${issue.reasonUnfixable}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  {snapshot?.mediaItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border p-3 text-xs"
                      style={{
                        borderColor: "var(--color-border-tertiary)",
                        backgroundColor: "var(--color-background-tertiary)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold break-anywhere">{item.title}</span>
                        <span className="rounded bg-black/5 px-1.5 py-0.5 text-xs uppercase">{item.type}</span>
                      </div>
                      <p className="mt-1 tabular-nums" style={{ color: "var(--color-text-tertiary)" }}>
                        Fillers: {item.fillerCount} · Landing pauses: {item.keptPauses.length}
                      </p>
                      {item.linkDossiers.length > 0 ? (
                        <p className="mt-1 break-anywhere text-xs" style={{ color: "var(--color-text-secondary)" }}>
                          Links: {item.linkDossiers.map((d) => `${d.title} (${d.source})`).join(", ")}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : null}

        {/* TAB 3: VOICE & SKILLS */}
        {selectedTab === "voice" ? (
          <section className="panel-enter mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "var(--color-text-tertiary)" }}>
                Brand Voice Pack
              </p>
              <h2 className="mt-0.5 text-sm font-semibold">{voice?.name}</h2>
              <p className="mt-2 text-xs font-medium">{voice?.coreThesis}</p>
              <ul className="mt-3 list-disc space-y-1 pl-4 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                {voice?.writingRules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
              <p className="mt-3 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                5–10 real published voice samples deferred to backlog.
              </p>
              <div className="mt-4">
                <p className="text-xs font-semibold" style={{ color: "var(--color-text-danger)" }}>
                  Prohibited verticals
                </p>
                <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                  {voice?.prohibitedVerticals.join(", ")}
                </p>
              </div>
            </div>

            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => setActiveSkillId(skill.id)}
                    className="btn-press min-h-[44px] rounded-md border px-3 text-xs font-medium tabular-nums"
                    style={{
                      borderColor:
                        activeSkill?.id === skill.id
                          ? "var(--color-border-primary)"
                          : "var(--color-border-tertiary)",
                      backgroundColor:
                        activeSkill?.id === skill.id
                          ? "var(--color-background-inverse)"
                          : "var(--color-background-tertiary)",
                      color:
                        activeSkill?.id === skill.id
                          ? "var(--color-text-inverse)"
                          : "var(--color-text-secondary)",
                    }}
                  >
                    {skill.title.replace(" Skill", "")} · v{skill.version}
                  </button>
                ))}
              </div>

              {activeSkill ? (
                <div className="mt-4 space-y-3 text-xs">
                  <p style={{ color: "var(--color-text-secondary)" }}>{activeSkill.summary}</p>
                  <ul className="list-disc space-y-1 pl-4" style={{ color: "var(--color-text-secondary)" }}>
                    {activeSkill.checklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <input
                      type="text"
                      value={newLearning}
                      onChange={(e) => setNewLearning(e.target.value)}
                      placeholder="Add a note or rule to this skill"
                      className="min-h-[44px] min-w-[200px] flex-1 rounded-lg border px-3 text-xs outline-none"
                      style={{
                        borderColor: "var(--color-border-secondary)",
                        backgroundColor: "var(--color-background-tertiary)",
                      }}
                    />
                    <button
                      type="button"
                      disabled={!newLearning.trim() || Boolean(busyKey)}
                      onClick={() =>
                        runAction(
                          "skill-add",
                          async () => {
                            await actions.updateSkill({
                              skillId: activeSkill.id,
                              learning: newLearning.trim(),
                            });
                            setNewLearning("");
                          },
                          `Updated ${activeSkill.title}.`,
                        )
                      }
                      className="btn-press hover-inverse inline-flex min-h-[44px] items-center rounded-lg px-4 text-xs font-semibold disabled:opacity-50"
                      style={{
                        backgroundColor: "var(--color-background-inverse)",
                        color: "var(--color-text-inverse)",
                      }}
                    >
                      Save note
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* TAB 4: MORNING ROUTINE & POSTING LOG */}
        {selectedTab === "routines" ? (
          <section className="panel-enter mt-4 space-y-4">
            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4" />
                <h2 className="text-sm font-semibold">Morning Routine</h2>
              </div>
              <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                Checks pending media, QA-flagged clips, and approved drafts ready for manual posting. Box.com watch folder, analytics, and Sunday ranking live in backlog.
              </p>
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={() =>
                  runAction("morning", () => actions.runMorningRoutine(), "Morning Routine check recorded.")
                }
                className="btn-press hover-inverse mt-3 inline-flex min-h-[44px] items-center rounded-lg px-4 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-background-inverse)",
                  color: "var(--color-text-inverse)",
                }}
              >
                Run Morning Routine check
              </button>
              <div className="mt-4 space-y-2">
                {(snapshot?.notifications ?? []).length === 0 ? (
                  <p className="text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                    No reports yet. Run the check above.
                  </p>
                ) : (
                  snapshot?.notifications.slice(0, 5).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-lg border p-3 text-xs"
                      style={{
                        borderColor: "var(--color-border-tertiary)",
                        backgroundColor: "var(--color-background-tertiary)",
                      }}
                    >
                      <p className="font-semibold">{n.title}</p>
                      <p className="mt-1 whitespace-pre-wrap break-anywhere" style={{ color: "var(--color-text-secondary)" }}>
                        {n.body}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <h3 className="text-sm font-semibold">Manual Posting Log</h3>
              {(snapshot?.publishLogs.length ?? 0) === 0 ? (
                <p className="mt-1.5 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                  No manual posting kits generated yet. Approve a draft and click &ldquo;Open posting kit&rdquo;.
                </p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {snapshot?.publishLogs.slice(0, 10).map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs"
                      style={{ borderColor: "var(--color-border-tertiary)" }}
                    >
                      <span className="break-anywhere">
                        <strong>{CHANNEL_LABELS[log.channel]}</strong> · {log.provider} — {log.message}
                      </span>
                      <span className="text-xs uppercase" style={{ color: "var(--color-text-tertiary)" }}>
                        {log.action.replace("_", " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : null}

        {/* TAB 5: CONNECT & MVP STACK */}
        {selectedTab === "connect" ? (
          <section className="panel-enter mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <h2 className="text-sm font-semibold">Connect Claude Web &amp; Desktop</h2>
              <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
                MCP 2026-07-28 + Artifacts global entry point (<code>open_content_studio</code>) + native <code>@convex-dev/mcp</code> component.
              </p>

              <div className="mt-3 space-y-3 text-xs">
                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--color-border-tertiary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">Remote Connector URL</span>
                    <button
                      type="button"
                      onClick={() => copySnippet("url", remoteMcpUrl)}
                      className="btn-press inline-flex min-h-[44px] items-center gap-1 rounded px-2.5 text-xs"
                      style={{ backgroundColor: "var(--color-background-secondary)" }}
                    >
                      <Clipboard className="h-3 w-3" />
                      {copiedId === "url" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <code className="mt-1 block break-anywhere font-mono text-xs">{remoteMcpUrl}</code>
                </div>

                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--color-border-tertiary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">llms.txt</span>
                    <a
                      href="/llms.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 font-medium underline"
                      style={{ color: "var(--color-text-info)" }}
                    >
                      Open
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <code className="mt-1 block break-anywhere font-mono text-xs">{llmsTxtUrl}</code>
                </div>

                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--color-border-tertiary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">Grok Build Desktop (`mcp.json`)</span>
                    <button
                      type="button"
                      onClick={() => copySnippet("grok", grokDesktopConfig)}
                      className="btn-press inline-flex min-h-[44px] items-center gap-1 rounded px-2.5 text-xs"
                      style={{ backgroundColor: "var(--color-background-secondary)" }}
                    >
                      <Clipboard className="h-3 w-3" />
                      {copiedId === "grok" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <pre className="mt-1.5 overflow-x-auto font-mono text-xs">{grokDesktopConfig}</pre>
                  {!embedded ? (
                    <a
                      href="/connect"
                      className="mt-2 inline-flex min-h-[44px] items-center gap-1 font-medium underline"
                      style={{ color: "var(--color-text-info)" }}
                    >
                      Open /connect OAuth consent page
                    </a>
                  ) : null}
                </div>

                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--color-border-tertiary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">Inspector CLI Check</span>
                    <button
                      type="button"
                      onClick={() => copySnippet("cmd", inspectorCmd)}
                      className="btn-press inline-flex min-h-[44px] items-center gap-1 rounded px-2.5 text-xs"
                      style={{ backgroundColor: "var(--color-background-secondary)" }}
                    >
                      <Clipboard className="h-3 w-3" />
                      {copiedId === "cmd" ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <code className="mt-1 block break-anywhere font-mono text-xs">{inspectorCmd}</code>
                </div>
              </div>
            </div>

            <div
              className="rounded-xl border p-4 sm:p-5"
              style={{
                borderColor: "var(--color-border-tertiary)",
                backgroundColor: "var(--color-background-primary)",
              }}
            >
              <h2 className="text-sm font-semibold">Lean MVP Stack Status</h2>
              <div className="mt-3 space-y-2">
                {(data?.integrations ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border p-2.5 text-xs"
                    style={{
                      borderColor: "var(--color-border-tertiary)",
                      backgroundColor: "var(--color-background-tertiary)",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{item.label}</span>
                      <span
                        className="rounded-full px-2 py-0.5 text-xs font-medium uppercase"
                        style={{
                          backgroundColor:
                            item.mode === "live"
                              ? "var(--color-background-success)"
                              : item.mode === "manual_kit"
                                ? "var(--color-background-info)"
                                : "var(--color-background-secondary)",
                          color:
                            item.mode === "live"
                              ? "var(--color-text-success)"
                              : item.mode === "manual_kit"
                                ? "var(--color-text-info)"
                                : "var(--color-text-secondary)",
                        }}
                      >
                        {item.mode.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-xs break-anywhere" style={{ color: "var(--color-text-tertiary)" }}>
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
