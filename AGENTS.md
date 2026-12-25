# Project Instructions — Cutroom

Tagline: **Cutroom, your written content that made the cut.**

## MVP Stack (Keep It Lean)
- **Convex** (`cutroom-content-engine`) + **`@convex-dev/mcp`** (core backend, DB, crons, HTTP routes, native OAuth 2.1 MCP endpoint).
- **Anchor Browser** (`Free` plan default, empty session body; external link extraction, Contra preview checks, E2E verification).
- **No external LLM APIs:** Reasoning and copywriting run on the connected user's Claude subscription via MCP prompts, structured briefs, and resources.
- **Manual posting only (MVP):** LinkedIn Company Page, X Company Account, and Contra Community Feed use copy-ready manual posting kits and checklists. Box.com watch folder, live API publishing, analytics, and Sunday winner ranking live in `docs/backlog.md`.

## Workflow & Guardrails
- Do not skip phases: keep requirements in `docs/brainstorms/`, milestones in `docs/plans/`, and deferred work in `docs/backlog.md`.
- Stdio cleanliness: all logs write to `stderr`; `stdout` is strictly reserved for JSON-RPC.
- Anchor Browser safety: never hardcode or print `ANCHORBROWSER_API_KEY`, never log `cdp_url`, always check task `status`, always call `Sessions.deleteSession` in `finally`, and default to Free-plan empty session body until Starter/Growth is confirmed. Never store raw admin credentials for `commercial.a11studio.pro/waitlist` in code or env; use Anchor Managed Authentication after upgrading to Starter.
- E2E verification: build first, then verify `tools/list` and `tools/call` via `@modelcontextprotocol/inspector --cli` (and `tests/mcp-e2e.ts`) against real built entrypoints.
- Git guard: do not create a GitHub repo, commit, or push until Han confirms MVP readiness.
