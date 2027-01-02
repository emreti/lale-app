const CACHE = "lale-521a6950f2";
const FILES = ["./","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","assets/index-CogjvloO.js","assets/index-BZ8G8G4g.css","assets/onest-cyrillic-B4DTQzs9.woff2","assets/onest-latin-BXvespbm.woff2","assets/onest-latin-ext-BB1CCQzJ.woff2"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("lale-") && k !== CACHE).map((k) => caches.delete(k))))),
);
// Cached copy first. A new build gets a new cache name; it waits until the learner taps "update" (or closes the app).
self.addEventListener("message", (e) => e.data === "skip" && self.skipWaiting());
const AUDIO = /\.(mp3|m4a|ogg|wav|webm|aac)$/i;
// Safari asks <audio> for byte ranges: answer a cached full file with 206.
async function ranged(req, res) {
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range") || "");
  if (!m || !res || res.status !== 200) return res;
  const buf = await res.arrayBuffer();
  const from = +m[1], to = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(from, to + 1), { status: 206, statusText: "Partial Content", headers: { "Content-Type": res.headers.get("Content-Type") || "audio/mpeg", "Content-Range": "bytes " + from + "-" + to + "/" + buf.byteLength, "Content-Length": String(to - from + 1) } });
}
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (AUDIO.test(url.pathname)) {
    // Own cache name: the activate step above only deletes "lale-*", so recordings survive an app update.
    e.respondWith(
      caches.open("audio-v1").then(async (c) => {
        const hit = await c.match(url.href);
        if (hit) return ranged(e.request, hit);
        const res = await fetch(url.href); // the whole file, never a range, so it can be stored
        if (res.status === 200) c.put(url.href, res.clone());
        return ranged(e.request, res);
      }),
    );
    return;
  }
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
