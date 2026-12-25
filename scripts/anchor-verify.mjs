// Reusable Anchor Browser E2E verification script (anchorbrowser v1.0.0).
// Usage: ANCHORBROWSER_API_KEY=... node scripts/anchor-verify.mjs [https://your-url]
// Safety rules: never prints the API key, never logs cdp_url, always ends sessions in finally.

import { Sessions, Tools, client } from "anchorbrowser";

const apiKey = process.env.ANCHORBROWSER_API_KEY?.trim();
if (!apiKey) {
  console.error("Set ANCHORBROWSER_API_KEY before running scripts/anchor-verify.mjs.");
  process.exit(1);
}

const targetUrl = process.argv[2] || "https://example.com";
client.setConfig({ auth: () => apiKey });

let sessionId;
try {
  const created = await Sessions.createSession({ body: {} });
  sessionId = created.data?.id;
  // Never log cdp_url.
  const response = await Tools.performWebTask({
    query: sessionId ? { sessionId } : undefined,
    body: { prompt: `Go to ${targetUrl} and return the page title` },
  });
  const data = response && typeof response === "object" && "data" in response ? response.data : undefined;
  if (data?.status && data.status !== "success") {
    throw new Error(String(data.result));
  }
  console.log("Anchor Browser verification OK:", data?.result ?? response);
} finally {
  if (sessionId) {
    await Sessions.deleteSession({ path: { session_id: sessionId } });
  }
}
