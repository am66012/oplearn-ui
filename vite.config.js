import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  server: {
    port: 5173,
    // Same-origin API in dev so the httpOnly session cookie just works.
    proxy: { "/api": { target: "http://localhost:4000", changeOrigin: false } },
  },
});
