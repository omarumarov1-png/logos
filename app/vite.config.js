import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { readdirSync } from "fs";
// files not precached, offered as one "download for offline" pack (components/Offline.jsx)
const list = (d) => readdirSync(new URL("./public/" + d, import.meta.url)).filter((f) => !f.startsWith(".")).sort().map((f) => d + "/" + f);
const OFFLINE = { ch: list("data/ch"), audio: [...list("audio/r/p"), ...list("audio/r/v"), ...list("audio/r/w")] };

export default defineConfig({
  base: "./",
  define: { __OFFLINE__: JSON.stringify(OFFLINE) },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Логос — понимать Новый Завет", short_name: "Логос", lang: "ru", start_url: "./", display: "standalone",
        background_color: "#FFFFFF", theme_color: "#7A1F2B",
        icons: [{ src: "icon-192.png", sizes: "192x192", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png" }, { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
      },
      workbox: {
        globPatterns: ["*.{js,css,html,svg,png}", "assets/*", "data/lemmas.json", "data/examples.json", "data/books.json", "data/chapter_stats.json", "data/affixes.json", "data/reading.json", "audio/w/*.mp3", "audio/r/l/*.mp3"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          { urlPattern: /\/data\/ch\/\d+\.json(\?.*)?$/, handler: "StaleWhileRevalidate", options: { cacheName: "nt-text-v1", matchOptions: { ignoreVary: true } } },
          { urlPattern: /\/audio\/r\/[pvw]\/[^/]+\.mp3$/, handler: "CacheFirst",
            options: { cacheName: "logos-audio-v1", rangeRequests: true, cacheableResponse: { statuses: [200] }, matchOptions: { ignoreVary: true } } },
        ],
      },
    }),
  ],
});
