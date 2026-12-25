import { ConvexHttpClient } from "convex/browser";
import { makeFunctionReference } from "convex/server";
import { ArrowLeft, CheckCircle2, KeyRound, ShieldCheck, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

const CONVEX_URL = "https://colorless-dodo-671.convex.cloud";

interface AuthRequestDetails {
  serverName: string;
  kind: "device" | "redirect";
  clientId: string;
  clientName?: string;
  clientUri?: string;
  redirectUri?: string;
  userCode?: string;
  status: "pending" | "approved" | "denied";
  scopes: Array<{ name: string; description: string }>;
}

interface ConnectionSummary {
  id: string;
  name?: string;
  kind?: string;
  scopes?: string[];
  createdAt?: number;
}

const getAuthRequestRef = makeFunctionReference<"query">("mcp:getAuthRequest");
const findAuthRequestRef = makeFunctionReference<"mutation">("mcp:findAuthRequest");
const authorizeRef = makeFunctionReference<"action">("mcp:authorize");
const listConnectionsRef = makeFunctionReference<"query">("mcp:listConnections");
const revokeConnectionRef = makeFunctionReference<"mutation">("mcp:revokeConnection");
const createApiKeyRef = makeFunctionReference<"action">("mcp:createApiKey");

const client = new ConvexHttpClient(CONVEX_URL);

export function ConnectConsentPage() {
  const [isFramed, setIsFramed] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get("request");
  });
  const [request, setRequest] = useState<AuthRequestDetails | null>(null);
  const [userCodeInput, setUserCodeInput] = useState("");
  const [codeConfirmed, setCodeConfirmed] = useState(false);
  const [connections, setConnections] = useState<ConnectionSummary[]>([]);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [newKeyName, setNewKeyName] = useState("Grok Build Desktop");
  const [issuedApiKey, setIssuedApiKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      if (window.top !== window.self) setIsFramed(true);
    } catch {
      setIsFramed(true);
    }
  }, []);

  useEffect(() => {
    if (!requestId) return;
    let active = true;
    client
      .query(getAuthRequestRef, { requestId })
      .then((res) => {
        if (active) setRequest((res as AuthRequestDetails | null) ?? null);
      })
      .catch((err) => {
        if (active) {
          setStatusMessage({
            tone: "error",
            text: err instanceof Error ? err.message : String(err),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [requestId]);

  useEffect(() => {
    let active = true;
    client
      .query(listConnectionsRef, {})
      .then((res) => {
        if (active && Array.isArray(res)) {
          setConnections(res as ConnectionSummary[]);
          setAuthNotice(null);
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.toLowerCase().includes("not signed in")) {
          setAuthNotice(
            "Browser sign-in is not enabled on Convex yet (keeping MVP lean). Consent approvals and browser API key minting fail closed until a Convex auth provider is configured. Use the owner CLI command below to mint a key for Grok Build Desktop today.",
          );
        } else {
          setAuthNotice(msg);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (isFramed) {
    return (
      <div className="mx-auto max-w-lg p-6">
        <div
          className="rounded-xl border p-5 text-sm"
          style={{
            backgroundColor: "var(--color-background-danger)",
            borderColor: "var(--color-border-secondary)",
            color: "var(--color-text-danger)",
          }}
        >
          Approval UI refuses to render inside an iframe for clickjacking protection. Open <code>/connect</code> directly in a top-level browser tab.
        </div>
      </div>
    );
  }

  async function handleLookupCode() {
    setBusy(true);
    setStatusMessage(null);
    try {
      const foundId = (await client.mutation(findAuthRequestRef, {
        userCode: userCodeInput.trim(),
      })) as string | null;
      if (!foundId) {
        setStatusMessage({ tone: "error", text: "No pending request matched that code." });
      } else {
        setRequestId(foundId);
      }
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDecision(approve: boolean) {
    if (!requestId) return;
    setBusy(true);
    setStatusMessage(null);
    try {
      const result = (await client.action(authorizeRef, {
        requestId,
        approve,
        userCode: request?.kind === "device" ? request.userCode : undefined,
      })) as { redirectUrl: string | null };
      if (result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return;
      }
      setStatusMessage({
        tone: "ok",
        text: approve
          ? "Device approved. You can return to your AI client now."
          : "Request denied.",
      });
      setRequest((prev) => (prev ? { ...prev, status: approve ? "approved" : "denied" } : null));
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateKey() {
    setBusy(true);
    setStatusMessage(null);
    setIssuedApiKey(null);
    try {
      const res = (await client.action(createApiKeyRef, {
        name: newKeyName.trim() || "Grok Build Desktop",
      })) as { apiKey: string };
      setIssuedApiKey(res.apiKey);
      const updated = (await client.query(listConnectionsRef, {})) as ConnectionSummary[];
      setConnections(updated);
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleRevoke(id: string) {
    setBusy(true);
    try {
      await client.mutation(revokeConnectionRef, { id });
      setConnections((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setStatusMessage({
        tone: "error",
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  }

  const cliMintCommand = `npx convex run mcp:createApiKeyForUser '{"userId":"owner-han","name":"Grok Build Desktop"}'`;
  const allowDisabled = busy || (request?.kind === "device" && !codeConfirmed);

  return (
    <div
      className="min-h-screen w-full px-4 py-6 sm:px-6"
      style={{
        backgroundColor: "var(--color-background-tertiary)",
        color: "var(--color-text-primary)",
      }}
    >
      <div className="mx-auto max-w-2xl space-y-4">
        <a
          href="/"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium underline"
          style={{ color: "var(--color-text-secondary)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Cutroom Studio
        </a>

        <div
          className="rounded-xl border p-5"
          style={{
            borderColor: "var(--color-border-tertiary)",
            backgroundColor: "var(--color-background-primary)",
          }}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            <h1 className="text-lg font-semibold">Connect an AI Agent to Cutroom</h1>
          </div>
          <p className="mt-1 text-xs" style={{ color: "var(--color-text-tertiary)" }}>
            Wired to <code>@convex-dev/mcp</code> <code>mcp.api()</code> on <code>colorless-dodo-671.convex.cloud</code>.
          </p>

          {authNotice ? (
            <div
              className="mt-4 rounded-lg border p-3 text-xs"
              style={{
                backgroundColor: "var(--color-background-warning)",
                borderColor: "var(--color-border-secondary)",
                color: "var(--color-text-warning)",
              }}
            >
              {authNotice}
            </div>
          ) : null}

          {statusMessage ? (
            <div
              className="mt-4 rounded-lg border p-3 text-xs"
              style={{
                backgroundColor:
                  statusMessage.tone === "ok"
                    ? "var(--color-background-success)"
                    : "var(--color-background-danger)",
                borderColor: "var(--color-border-secondary)",
                color:
                  statusMessage.tone === "ok"
                    ? "var(--color-text-success)"
                    : "var(--color-text-danger)",
              }}
            >
              {statusMessage.text}
            </div>
          ) : null}

          {request ? (
            <div className="mt-4 space-y-3 rounded-lg border p-4 text-xs" style={{ borderColor: "var(--color-border-secondary)" }}>
              <p className="font-semibold">
                Pending {request.kind} request for {request.serverName}
              </p>
              <p>
                Client name (unverified): <strong>{request.clientName ?? request.clientId}</strong>
              </p>
              {request.redirectUri ? (
                <p className="break-anywhere" style={{ color: "var(--color-text-secondary)" }}>
                  Redirect URI: <code>{request.redirectUri}</code>
                </p>
              ) : null}
              <div>
                <p className="font-semibold">Requested scopes</p>
                <ul className="mt-1 list-disc pl-5" style={{ color: "var(--color-text-secondary)" }}>
                  {request.scopes.map((scope) => (
                    <li key={scope.name}>
                      <code>{scope.name}</code> — {scope.description}
                    </li>
                  ))}
                </ul>
              </div>

              {request.kind === "device" && request.userCode ? (
                <div
                  className="rounded-lg border p-3"
                  style={{
                    borderColor: "var(--color-border-primary)",
                    backgroundColor: "var(--color-background-secondary)",
                  }}
                >
                  <p className="text-[11px]" style={{ color: "var(--color-text-tertiary)" }}>
                    Device verification code
                  </p>
                  <p className="mt-1 font-mono text-base font-bold tracking-widest tabular-nums">
                    {request.userCode}
                  </p>
                  <label className="mt-2 inline-flex min-h-[44px] items-center gap-2">
                    <input
                      type="checkbox"
                      checked={codeConfirmed}
                      onChange={(e) => setCodeConfirmed(e.target.checked)}
                    />
                    This code matches what my AI agent displays.
                  </label>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={allowDisabled}
                  onClick={() => void handleDecision(true)}
                  className="btn-press inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-4 font-semibold disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-background-inverse)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Allow
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDecision(false)}
                  className="btn-press inline-flex min-h-[44px] items-center rounded-lg border px-4 font-medium"
                  style={{ borderColor: "var(--color-border-secondary)" }}
                >
                  Deny
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-2 text-xs">
              <p className="font-semibold">Approve by device code</p>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={userCodeInput}
                  onChange={(e) => setUserCodeInput(e.target.value)}
                  placeholder="Enter code (e.g. ABCD-1234)"
                  className="min-h-[44px] min-w-[200px] flex-1 rounded-lg border px-3 font-mono text-xs uppercase outline-none"
                  style={{
                    borderColor: "var(--color-border-secondary)",
                    backgroundColor: "var(--color-background-tertiary)",
                  }}
                />
                <button
                  type="button"
                  disabled={!userCodeInput.trim() || busy}
                  onClick={() => void handleLookupCode()}
                  className="btn-press min-h-[44px] rounded-lg px-4 font-semibold disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-background-inverse)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  Find request
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          className="rounded-xl border p-5 text-xs"
          style={{
            borderColor: "var(--color-border-tertiary)",
            backgroundColor: "var(--color-background-primary)",
          }}
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4" />
            <h2 className="text-sm font-semibold">Connected Agents &amp; API Keys</h2>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="Key name (e.g. Grok Build Desktop)"
              className="min-h-[44px] min-w-[200px] flex-1 rounded-lg border px-3 outline-none"
              style={{
                borderColor: "var(--color-border-secondary)",
                backgroundColor: "var(--color-background-tertiary)",
              }}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCreateKey()}
              className="btn-press min-h-[44px] rounded-lg px-4 font-semibold disabled:opacity-50"
              style={{
                backgroundColor: "var(--color-background-inverse)",
                color: "var(--color-text-inverse)",
              }}
            >
              Create API key
            </button>
          </div>

          {issuedApiKey ? (
            <div
              className="mt-3 rounded-lg border p-3"
              style={{
                backgroundColor: "var(--color-background-success)",
                borderColor: "var(--color-border-secondary)",
                color: "var(--color-text-success)",
              }}
            >
              <p className="font-semibold">Copy this API key now (shown once):</p>
              <code className="mt-1 block break-anywhere font-mono text-[11px]">{issuedApiKey}</code>
            </div>
          ) : null}

          <div className="mt-3 rounded-lg border p-3" style={{ borderColor: "var(--color-border-tertiary)", backgroundColor: "var(--color-background-tertiary)" }}>
            <p className="font-semibold">Owner CLI fallback (while browser sign-in is off):</p>
            <code className="mt-1 block break-anywhere font-mono text-[11px]">{cliMintCommand}</code>
          </div>

          {connections.length > 0 ? (
            <div className="mt-3 space-y-2">
              {connections.map((conn) => (
                <div
                  key={conn.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  style={{ borderColor: "var(--color-border-tertiary)" }}
                >
                  <div>
                    <span className="font-semibold">{conn.name ?? conn.id}</span>
                    {conn.scopes?.length ? (
                      <span className="ml-2" style={{ color: "var(--color-text-tertiary)" }}>
                        ({conn.scopes.join(", ")})
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRevoke(conn.id)}
                    className="btn-press inline-flex min-h-[38px] items-center gap-1 rounded border px-2.5 text-[11px]"
                    style={{ borderColor: "var(--color-border-secondary)" }}
                  >
                    <Trash2 className="h-3 w-3" />
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
