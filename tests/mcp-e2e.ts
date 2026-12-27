import { request } from "node:http";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { networkInterfaces, tmpdir } from "node:os";
import path from "node:path";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`MCP E2E ASSERTION FAILED: ${msg}`);
}

async function verifyStdio(dataDir: string): Promise<void> {
  const entrypoint = path.resolve("dist/server/stdio.js");

  await new Promise<void>((resolve, reject) => {
    const child = spawn(process.execPath, [entrypoint], {
      env: { ...process.env, CUTROOM_DATA_DIR: dataDir },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += String(chunk); });
    child.stderr.on("data", (chunk) => { stderr += String(chunk); });
    child.stdin.write(
      `${JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-11-25",
          capabilities: {},
          clientInfo: { name: "cutroom-e2e-probe", version: "1.0.0" },
        },
      })}\n`,
    );
    const timeout = setTimeout(() => {
      child.kill("SIGTERM");
      reject(new Error("MCP initialisation timed out"));
    }, 10000);
    child.stdout.on("data", () => {
      if (!stdout.includes("\n")) return;
      clearTimeout(timeout);
      child.kill("SIGTERM");
      const lines = stdout.split("\n").map((l) => l.trim()).filter(Boolean);
      try {
        assert(lines.length >= 1, "Expected at least 1 JSON-RPC line on stdout.");
        for (const line of lines) {
          const parsed = JSON.parse(line) as { jsonrpc?: string };
          assert(parsed.jsonrpc === "2.0", `Non-JSON-RPC stdout line: ${line}`);
        }
        assert(stderr.includes("[cutroom:info]"), "Expected startup log on stderr.");
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  });

  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [entrypoint],
    env: { ...process.env, CUTROOM_DATA_DIR: dataDir },
  });
  const client = new Client({ name: "cutroom-e2e-stdio", version: "1.0.0" });
  await client.connect(transport);

  try {
    const tools = await client.listTools();
    const names = tools.tools.map((t) => t.name);
    for (const expected of [
      "open_content_studio",
      "extract_link_with_anchor",
      "build_manual_post_kit",
      "mark_posted_manually",
      "run_morning_routine",
    ]) {
      assert(names.includes(expected), `Missing tool ${expected}`);
    }
    assert(!names.includes("check_box_folder"), "Box tool should be deferred to backlog.");
    assert(!names.includes("run_sunday_retrospective"), "Backlog tool run_sunday_retrospective should not be in MVP.");
    assert(!names.includes("record_post_metrics"), "Backlog tool record_post_metrics should not be in MVP.");

    const resources = await client.listResources();
    assert(resources.resources.some((r) => r.uri === "ui://cutroom/studio.html"), "Missing studio UI resource");
    assert(resources.resources.some((r) => r.uri === "cutroom://llms.txt"), "Missing llms.txt resource");

    const prompts = await client.listPrompts();
    assert(prompts.prompts.length === 5, `Expected 5 active MVP prompts, got ${prompts.prompts.length}`);

    const badKit = await client.callTool({
      name: "build_manual_post_kit",
      arguments: { draftId: "draft-seed-linkedin-1" },
    });
    assert(badKit.isError === true, "build_manual_post_kit on unapproved draft must return isError: true");

    const goodKit = await client.callTool({
      name: "build_manual_post_kit",
      arguments: { draftId: "draft-seed-x-1" },
    });
    assert(!goodKit.isError, "build_manual_post_kit on approved draft failed");

    const morningRes = await client.callTool({ name: "run_morning_routine", arguments: {} });
    assert(!morningRes.isError, "run_morning_routine failed");

    console.log(`STDIO E2E OK: ${tools.tools.length} tools, ${resources.resources.length} resources, ${prompts.prompts.length} prompts, stdout clean.`);
  } finally {
    await client.close();
  }
}

async function verifyHttp(dataDir: string): Promise<void> {
  const port = 4392;
  const child = spawn(process.execPath, [path.resolve("dist/server/http.js")], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: "0.0.0.0",
      CUTROOM_DATA_DIR: dataDir,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 30; i += 1) {
      try {
        const res = await fetch(`${base}/api/health`);
        if (res.ok) break;
      } catch {
        // retry
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    const llmsRes = await fetch(`${base}/llms.txt`);
    assert(llmsRes.ok, "/llms.txt failed");
    const llmsText = await llmsRes.text();
    assert(llmsText.includes("Cutroom, your written content that made the cut."), "/llms.txt missing tagline");

    const csrfRes = await fetch(`${base}/api/routines/morning`, {
      method: "POST",
      headers: { "Sec-Fetch-Site": "cross-site", "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert(csrfRes.status === 403, `Expected 403 for cross-site POST, got ${csrfRes.status}`);

    // Without an access key, these checks are what keep websites out.
    for (const [route, method] of [["/api/studio", "GET"], ["/api/ingest", "POST"], ["/mcp", "POST"]]) {
      for (const origin of ["https://example.org", "null"]) {
        const res = await fetch(base + route, { method, headers: { Origin: origin } });
        assert(res.status === 403, `Origin ${origin} accepted for ${method} ${route}`);
      }
      // DNS rebinding: a foreign hostname that resolves to 127.0.0.1.
      const status = await new Promise((resolve, reject) => {
        request(base + route, { method, headers: { Host: `example.org:${port}` } }, (res) => {
          res.resume();
          resolve(res.statusCode);
        }).on("error", reject).end();
      });
      assert(status === 403, `Foreign Host accepted for ${method} ${route}`);
    }
    // Older browsers can send a cross-site form without Origin or Sec-Fetch-Site.
    for (const route of ["/api/routines/morning", "/mcp"]) {
      for (const type of ["application/x-www-form-urlencoded", "text/plain", "multipart/form-data"]) {
        const res = await fetch(base + route, { method: "POST", headers: { "Content-Type": type }, body: "a=1" });
        assert(res.status === 415, `Form content type ${type} accepted for ${route}`);
      }
    }
    for (const address of Object.values(networkInterfaces()).flat()) {
      if (!address || address.internal || address.family !== "IPv4") continue;
      const reachable = await fetch(`http://${address.address}:${port}/api/health`).then(() => true, () => false);
      assert(!reachable, "Studio is reachable from the network");
    }
    assert((await fetch(`${base}/api/studio`)).ok, "Local Studio access failed");

    const httpClient = new Client({ name: "cutroom-e2e-http", version: "1.0.0" });
    await httpClient.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
    const listed = await httpClient.listTools();
    const documented = [...llmsText.split("## MCP tools")[1].split("\n## ")[0].matchAll(/^- (.*?):/gm)].flatMap(([, names]) => names.match(/\w+/g) ?? []);
    const actual = listed.tools.map((tool) => tool.name);
    assert(documented.sort().join() === actual.sort().join(), `web/public/llms.txt lists other tools than the server: ${documented} / ${actual}`);
    const counts = [actual.length, (await httpClient.listResources()).resources.length, (await httpClient.listPrompts()).prompts.length];
    const readmeCounts = `\`${counts[0]}\` tools, \`${counts[1]}\` resources, \`${counts[2]}\` prompts`;
    assert((await readFile("README.md", "utf8")).includes(readmeCounts), `README.md must say: ${readmeCounts}`);
    await httpClient.close();

    console.log("HTTP + /llms.txt + CSRF E2E OK.");
  } finally {
    child.kill("SIGTERM");
  }
}

async function main(): Promise<void> {
  const dir = await mkdtemp(path.join(tmpdir(), "cutroom-e2e-"));
  try {
    await verifyStdio(dir);
    await verifyHttp(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
