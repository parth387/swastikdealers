import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",   // 👈 exposes network
    port: 5173,
    // Ensure static files are served correctly
    fs: {
      strict: false,
    },
  },
  // Ensure public folder is served correctly
  publicDir: 'public',
});
