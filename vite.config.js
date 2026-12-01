import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Match APP_ORIGIN in .dev.vars. localhost ≠ 127.0.0.1 for Google OAuth + cookies.
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    // Local API: `npm run dev:api` (wrangler). OAuth + cookies stay on the Vite origin.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
        // So the Worker sees the Vite host (5173), not 8787, for OAuth redirect_uri.
        xfwd: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        // React and the router change rarely, so keeping them in their own file lets visitors reuse the
        // cached copy when only the site's own code changes.
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) return "vendor";
          // The pages of one module (src/content/<course>/m07-*.js) share a file, so opening a module is one
          // request instead of one per page. This keeps the number of deployed files low as courses are added.
          const module = id.match(/[\\/]src[\\/]content[\\/]([^\\/]+)[\\/](m\d+)-[^\\/]+\.js$/);
          if (module) return `${module[1]}-${module[2]}`;
          return undefined;
        },
      },
    },
  },
});
