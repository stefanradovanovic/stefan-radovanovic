import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { feedPlugin } from "./scripts/feed.mjs";

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [
    react(),
    feedPlugin(),
    {
      name: "portfolio-dev-html",
      apply: "serve",
      transformIndexHtml: {
        order: "post",
        async handler(html, { server, originalUrl }) {
          if (!server) return html;
          const { renderPage } = await server.ssrLoadModule("/src/render.jsx");
          const { pathname } = new URL(originalUrl || "/", "http://localhost");
          return renderPage(html, pathname);
        },
      },
    },
  ],
});
