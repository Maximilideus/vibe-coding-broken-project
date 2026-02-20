import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // BUG FIX #9: No proxy configured — without this, axios calls to
    // "http://localhost:3001/api" work fine since baseURL is absolute,
    // BUT adding a proxy is better practice and avoids CORS issues in dev.
    // The real CORS fix is in server/index.js (Bug #1).
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
