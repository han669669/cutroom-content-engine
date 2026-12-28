import { readFileSync, readdirSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { chmod, mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { LocalFileStore } from "../server/src/data/local-store";
import { DEFAULT_BUSINESS_ID, ownerId, requireOwner, workspaceFor } from "../convex/owner";
import { extractExternalLink } from "../server/src/adapters/anchorbrowser";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("rejects absent, unrelated and superseded owner identities", () => {
  vi.stubEnv("CUTROOM_OWNER_ID", "configured-owner");
  for (const id of [undefined, "", "other", "owner-han"]) {
    expect(() => requireOwner(id)).toThrow("Owner access required");
  }
  expect(ownerId()).toBe("configured-owner");
  expect(() => requireOwner(ownerId())).not.toThrow();
  expect(workspaceFor(ownerId())).toBe(DEFAULT_BUSINESS_ID);
  const guest = `ws_${"a".repeat(32)}`;
  expect(workspaceFor(guest)).toBe(guest);
  for (const id of [undefined, "", "other", DEFAULT_BUSINESS_ID, "ws_short"]) {
    expect(() => workspaceFor(id)).toThrow("Workspace access required");
  }
});

it("checks the component identity before every tool operation", () => {
  const source = readFileSync("convex/mcp.ts", "utf8");
  const tools = source.split(/\w+: tool\(\{/).slice(1);
  expect(tools).toHaveLength(22);
  for (const tool of tools) {
    expect(tool).toMatch(/handler: async \(\w+, \w+, user\) => \{\s*(const businessId = workspaceFor|workspaceFor|requireOwner)\(user.userId\);/);
  }
});

it("keeps workspace handlers internal and public pages independent of stored records", () => {
  for (const name of readdirSync("convex").filter((name) => name.endsWith(".ts"))) {
    const source = readFileSync("convex/" + name, "utf8");
    expect(source, name).not.toMatch(/\b(query|mutation|action)\s*\(\s*\{/);
  }
  expect(readFileSync("convex/http.ts", "utf8")).not.toMatch(/runQuery|runAction|runMutation/);
});

it("does not fetch links from the developer machine without an Anchor key", async () => {
  vi.stubEnv("ANCHORBROWSER_API_KEY", "");
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  expect((await extractExternalLink("https://example.org")).source).toBe("blocked");
  expect(fetch).not.toHaveBeenCalled();
});

it.skipIf(process.platform === "win32")("secures an older workspace before reading it without overwriting invalid data", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "cutroom-migration-"));
  const dir = path.join(root, ".cutroom-data");
  const file = path.join(dir, "store.json");
  try {
    await mkdir(dir);
    await writeFile(file, '{"drafts":[]}');
    await chmod(dir, 0o755);
    await chmod(file, 0o644);
    vi.stubEnv("CUTROOM_DATA_DIR", undefined);
    const cwd = vi.spyOn(process, "cwd").mockReturnValue(root);
    const store = new LocalFileStore();
    cwd.mockRestore();
    expect(await store.getSnapshot()).toEqual({ drafts: [] });
    expect((await stat(dir)).mode & 0o777).toBe(0o700);
    expect((await stat(file)).mode & 0o777).toBe(0o600);
    await writeFile(file, "invalid");
    await expect(new LocalFileStore(dir).getSnapshot()).rejects.toThrow();
    expect(await readFile(file, "utf8")).toBe("invalid");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

it.skipIf(process.platform === "win32")("leaves shared custom directories named .cutroom-data unchanged", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "cutroom-shared-"));
  const dir = path.join(root, ".cutroom-data");
  try {
    await mkdir(dir);
    await chmod(dir, 0o770);
    vi.stubEnv("CUTROOM_DATA_DIR", dir);
    await expect(new LocalFileStore().getSnapshot()).rejects.toThrow("private CUTROOM_DATA_DIR");
    expect((await stat(dir)).mode & 0o777).toBe(0o770);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
