/// <reference types="vitest" />
import react from "@vitejs/plugin-react";
import { cpSync, existsSync, readFileSync, statSync } from "node:fs";
import { join, normalize, resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";

/**
 * CACHED mode (docs/design/13_Decisions.md): serve verified run snapshots from data/cache at
 * /cache in dev, and copy them into dist/cache on build. Only .json files are served.
 */
function runCache(): Plugin {
  const dir = resolve(process.env.MOBIUS_CACHE_DIR ?? resolve(__dirname, "../data/cache"));
  return {
    name: "mobius-run-cache",
    configureServer(server) {
      server.middlewares.use("/cache", (req, res, next) => {
        const rel = normalize(decodeURIComponent((req.url ?? "/").split("?")[0])).replace(/^([/\\])+/, "");
        const file = join(dir, rel);
        if (!file.startsWith(dir) || !file.endsWith(".json") || !existsSync(file) || !statSync(file).isFile()) {
          res.statusCode = 404;
          res.end();
          return;
        }
        res.setHeader("content-type", "application/json");
        res.end(readFileSync(file));
        void next;
      });
    },
    closeBundle() {
      if (existsSync(join(dir, "index.json"))) cpSync(dir, resolve(__dirname, "dist/cache"), { recursive: true, filter: (p) => !p.endsWith(".gitkeep") });
    },
  };
}

export default defineConfig({
  plugins: [react(), runCache()],
  resolve: { alias: { "@": resolve(__dirname, "src") } },
  server: {
    host: true,
    port: 5173,
    proxy: {
      "/api": process.env.VITE_API_PROXY ?? "http://localhost:8000",
      "/health": process.env.VITE_API_PROXY ?? "http://localhost:8000",
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/setupTests.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
