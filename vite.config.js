import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * `vite preview` = production hosting rules: serve the prerendered dist/<route>/index.html for a
 * route, and the neutral app shell (dist/app-shell.html, written by scripts/prerender.mjs) for any
 * other client route. Configure your real host the same way (see README → SEO).
 */
function prerenderedRoutes() {
  return {
    name: "prerendered-routes",
    configurePreviewServer(server) {
      const dist = path.resolve(import.meta.dirname, "dist");
      server.middlewares.use((req, _res, next) => {
        const url = new URL(req.url, "http://x");
        if (path.extname(url.pathname) || url.pathname.startsWith("/api/")) return next();
        const clean = url.pathname.replace(/\/+$/, "");
        const page = path.join(dist, clean, "index.html");
        if (clean && fs.existsSync(page)) req.url = `${clean}/index.html${url.search}`;
        else if (clean && fs.existsSync(path.join(dist, "app-shell.html"))) req.url = `/app-shell.html${url.search}`;
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), prerenderedRoutes()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  server: {
    port: 5173,
    // Same-origin API in dev so the httpOnly session cookie just works.
    proxy: { "/api": { target: "http://localhost:4000", changeOrigin: false } },
  },
  preview: {
    proxy: { "/api": { target: "http://localhost:4000", changeOrigin: false } },
  },
});
