// Shows a friendly page when a visit fails because the device is offline.
// It stores only that static page and the logo: never listings, dashboards, messages or API responses.
const CACHE = "pbs-offline-v1";
const FILES = ["/offline.html", "/brand/mark.svg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("pbs-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
  else if (new URL(e.request.url).pathname === "/brand/mark.svg") e.respondWith(fetch(e.request).catch(() => caches.match("/brand/mark.svg")));
});
