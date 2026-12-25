import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  root: path.resolve(import.meta.dirname),
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: {
    outDir: path.resolve(import.meta.dirname, "../dist/mcp-app"),
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(import.meta.dirname, "mcp-app.html"),
      output: {
        entryFileNames: "studio.js",
      },
    },
  },
});
