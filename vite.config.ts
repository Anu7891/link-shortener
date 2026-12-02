import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const API = `http://localhost:${process.env.API_PORT || 3001}`;

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: API, xfwd: true },
      // Short codes (e.g. /aB3xYz) are handled by the API server in dev.
      "^/(?!src/|@|node_modules/|assets/|404\\.html)[a-zA-Z0-9-]{1,32}$": { target: API, xfwd: true },
    },
  },
});
