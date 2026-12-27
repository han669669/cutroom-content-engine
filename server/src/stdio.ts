import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { LocalFileStore } from "./data/local-store.js";
import { logger } from "./logger.js";
import { createCutroomMcpServer } from "./mcp/create-server.js";

async function main(): Promise<void> {
  const store = new LocalFileStore();
  const server = createCutroomMcpServer(store);
  const transport = new StdioServerTransport();

  logger.info("Starting Cutroom MCP stdio server", { backend: store.backend });
  await server.connect(transport);
}

main().catch((error) => {
  logger.error("Fatal stdio server error", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
