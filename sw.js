// Exersa service worker: makes the app work offline.
// Change CACHE_VERSION when you upload a new version so people get fresh files.
const CACHE_VERSION = "exersa-v44";
const CORE = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest", "licenses/Bravura-OFL.txt", "privacy.html", "terms.html", "legal.css", "fonts/dm-sans.woff", "fonts/manrope.woff", "images/app-overview.webp", "images/app-repertoire.webp", "images/app-tools.webp", "mastery-mark.png", "favicon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Online: always fetch the newest file (and keep a copy). Offline: use the saved copy.
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    try {
      const res = await fetch(req);
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === "navigate") { const page = await cache.match("index.html"); if (page) return page; }
      throw err;
    }
  })());
});
