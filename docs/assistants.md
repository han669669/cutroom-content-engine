# Assistants that can connect to Cutroom

Checked on 27 December 2026 against the sources below. The real Grok and Muse apps are not tested yet.

| App | How to add Cutroom | Plan | Card in the chat |
| --- | --- | --- | --- |
| Grok Build (Cursor before 30 November 2026) | `~/.cursor/mcp.json`, or `grok mcp add --transport http cutroom <address>` | No limit found in the docs | Desktop app: yes. Terminal: not documented |
| Grok Bot | Connect apps, Add a custom connector, Remote HTTPS | Premium, Super or Ultra, or a paid SuperGrok or Cursor plan | Yes, inline only |
| Muse | Ask Muse to create a custom connector for the address | Free, with a usage limit | Not documented. The flow runs in the chat |

- Grok registers itself. Muse registers itself or asks for a client ID. The ID is `muse`, with no secret. Browser sign-in with it returns only to Muse's two addresses. The device flow has no return address, so there the person must confirm the code.
- All people who use the ID `muse` share a limit of 20 sign-in starts a minute. Another person can use it up and block that route for a short time. Self-registration is not affected.
- The `muse` client is saved once, on first use. A later change to `MUSE_REDIRECTS` does not reach a live deployment until that saved record is updated.
- Meta does not publish the Muse return address in its guides. It comes from `muse.ai/oauth/client.json` and from developers who connected Muse.
- The sign-in page names the known return addresses by exact match and keeps the warning for all of them.
- A listing in Muse's own connector list needs a Meta review, business checks, a privacy policy and a test account.

Sources: [Grok Bot MCP support](https://docs.grok.com/grok-bot/mcp), [Grok Bot apps](https://docs.x.ai/grok-bot/computer-and-apps), [Grok Build MCP](https://docs.grok.com/build/agents-window/mcp), [Grok Build terminal](https://docs.grok.com/build/features/mcp-servers), [Muse connectors](https://www.meta.com/help/artificial-intelligence/1687253048996149), [Muse connector rules](https://platform.muse.ai/docs), [Muse connection test](https://github.com/thetangstr/agentdash/issues/674), [second Muse test](https://aruma256.dev/posts/muse-mcp).
