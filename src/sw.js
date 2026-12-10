// Service worker: the app, its data and images work offline; audio and fonts are kept once used.
import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from "workbox-precaching";
import { registerRoute, NavigationRoute } from "workbox-routing";
import { CacheFirst, StaleWhileRevalidate } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";
import { RangeRequestsPlugin, createPartialResponse } from "workbox-range-requests";

// Everything the build makes (pages, kanji data, styles, images). A new version waits until the app
// is closed, or until the page asks for it (see src/lib/updates.js: only while nothing has been touched
// yet), so an open quiz never switches version halfway.
self.addEventListener("message", e => { if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting(); });
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Every page (/N5/一.html and so on) is the same app shell
registerRoute(new NavigationRoute(createHandlerBoundToURL("/index.html"), { denylist: [/^\/audio\//, /^\/img\//, /^\/icons\//] }));

// Audio (102 MB in all): saved the first time a clip plays. The player asks for byte ranges, which
// can't be stored, so the whole file is fetched and the range is cut from it.
registerRoute(
  ({ url }) => url.pathname.startsWith("/audio/"),
  new CacheFirst({
    cacheName: "audio",
    plugins: [
      {
        requestWillFetch: async ({ request }) => new Request(request.url, { credentials: request.credentials }),
        cacheWillUpdate: async ({ response }) => (response.headers.get("content-type") || "").startsWith("audio/") ? response : null,
        // the first play gets its range too (Safari won't play a whole file it asked part of)
        handlerWillRespond: async ({ request, response }) => request.headers.has("range") && response.status === 200 ? createPartialResponse(request, response) : response,
      },
      new CacheableResponsePlugin({ statuses: [200] }),
      new RangeRequestsPlugin(),
      new ExpirationPlugin({ maxEntries: 12000, purgeOnQuotaError: true }),   // 10,818 clips today
    ],
  }),
);

// Google Fonts: the stylesheet refreshes in the background, the font files are kept for a year
registerRoute(({ url }) => url.origin === "https://fonts.googleapis.com", new StaleWhileRevalidate({ cacheName: "font-css" }));
registerRoute(
  ({ url }) => url.origin === "https://fonts.gstatic.com",
  new CacheFirst({ cacheName: "font-files", plugins: [new CacheableResponsePlugin({ statuses: [0, 200] }), new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 365 * 24 * 3600 })] }),
);
