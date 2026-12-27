import { useCallback, useEffect, useState } from "react";
import { ConnectConsentPage } from "./ConnectConsentPage";
import { StudioShell } from "./StudioShell";
import type {
  ChannelId,
  ManualDeliveryKit,
  StudioActions,
  StudioPayload,
  StudioTab,
} from "./types";

// Never persist the local credential in browser storage or URLs.
let accessKey = "";

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    redirect: "error",
    headers: {
      Authorization: `Bearer ${accessKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = (await res.json()) as T & { error?: string };
  if (res.status === 401) accessKey = "";
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export function App() {
  if (typeof window !== "undefined" && window.location.pathname === "/connect") {
    return <ConnectConsentPage />;
  }
  return <StudioApp />;
}

function StudioApp() {
  const [data, setData] = useState<StudioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<StudioTab>("queue");
  const [channelFilter, setChannelFilter] = useState<ChannelId | "all">("all");
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const payload = await apiJson<StudioPayload>("/api/studio");
      setData(payload);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (accessKey) void refresh();
  }, [refresh]);

  if (!accessKey) {
    return (
      <form onSubmit={(event) => {
        event.preventDefault();
        accessKey = String(new FormData(event.currentTarget).get("key") ?? "").trim();
        event.currentTarget.reset();
        setError(null);
        setLoading(true);
        void refresh();
      }}>
        <label>Local Studio access key <input type="password" name="key" autoComplete="off" required minLength={32} /></label>
        <button type="submit">Open Studio</button>
        {error && <p role="alert">{error}</p>}
      </form>
    );
  }

  const actions: StudioActions = {
    refresh,
    async reviewDraft(input) {
      await apiJson(`/api/drafts/${input.draftId}/review`, {
        method: "POST",
        body: JSON.stringify(input),
      });
      await refresh();
    },
    async buildManualKit(input) {
      const result = await apiJson<{ kit: ManualDeliveryKit }>(
        `/api/drafts/${input.draftId}/manual-kit`,
        {
          method: "POST",
          body: JSON.stringify({ useAnchorPreview: input.useAnchorPreview }),
        },
      );
      await refresh();
      return result.kit;
    },
    async markPostedManually(input) {
      await apiJson(`/api/drafts/${input.draftId}/mark-posted`, {
        method: "POST",
        body: JSON.stringify({ publishedUrl: input.publishedUrl }),
      });
      await refresh();
    },
    async ingestMedia(input) {
      await apiJson("/api/ingest", { method: "POST", body: JSON.stringify(input) });
      await refresh();
    },
    async runClipQa(input) {
      await apiJson("/api/clips/qa", { method: "POST", body: JSON.stringify(input) });
      await refresh();
    },
    async updateSkill(input) {
      await apiJson(`/api/skills/${input.skillId}`, {
        method: "POST",
        body: JSON.stringify({
          learning: input.learning,
          instructions: input.instructions,
        }),
      });
      await refresh();
    },
    async runMorningRoutine() {
      await apiJson("/api/routines/morning", { method: "POST", body: JSON.stringify({}) });
      await refresh();
    },
  };

  return (
    <StudioShell
      data={data}
      loading={loading}
      error={error}
      selectedTab={selectedTab}
      onTabChange={setSelectedTab}
      channelFilter={channelFilter}
      onChannelFilterChange={setChannelFilter}
      selectedDraftId={selectedDraftId}
      onSelectDraft={setSelectedDraftId}
      actions={actions}
    />
  );
}
