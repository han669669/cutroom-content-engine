import path from "node:path";
import { defineConfig } from "vitest/config";

const stub = (name: string) => path.resolve(import.meta.dirname, `tests/convex/generated-${name}.ts`);

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // These packages use import.meta.glob, which only Vite can expand.
    server: { deps: { inline: ["convex-test", "@convex-dev/mcp", "@convex-dev/rate-limiter"] } },
  },
  plugins: [
    {
      name: "convex-generated-stubs",
      enforce: "pre",
      resolveId(source, importer) {
        if (importer?.includes("node_modules")) return null;
        const match = source.match(/_generated\/(api|server)$/);
        return match ? stub(match[1]) : null;
      },
    },
  ],
});
