import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // the main chunk is ~165 KB gzipped: React, the router and every page's stylesheet
  build: { chunkSizeWarningLimit: 700 },
  plugins: [
    react(),
    // Installable app (Add to Home Screen) that works offline: see src/sw.js
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      registerType: "prompt",          // a new version never takes over mid-quiz (src/lib/updates.js decides)
      injectRegister: false,           // registered in src/lib/updates.js
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,svg,jpg,png,json}"],
        globIgnores: ["audio/**"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        id: "/",
        name: "Manabi 学び · Learn Japanese kanji",
        short_name: "Manabi",
        description: "Learn the JLPT N5 kanji: meanings, readings, vocabulary with native audio, stroke order and quizzes.",
        lang: "en",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#f9f7fd",
        theme_color: "#f9f7fd",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
          { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
