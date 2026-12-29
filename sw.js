const CACHE = "lale-a27bac604f";
const FILES = ["./","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","assets/index-CpcPbhaA.js","assets/index-BxtNDMtN.css","assets/onest-cyrillic-B4DTQzs9.woff2","assets/onest-latin-BXvespbm.woff2","assets/onest-latin-ext-BB1CCQzJ.woff2"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("lale-") && k !== CACHE).map((k) => caches.delete(k))))),
);
// Cached copy first. A new build gets a new cache name; it waits until the learner taps "update" (or closes the app).
self.addEventListener("message", (e) => e.data === "skip" && self.skipWaiting());
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: url.origin === location.origin }).then(
      (hit) =>
        hit ||
        fetch(e.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        }),
    ),
  );
});
