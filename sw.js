/* Offline cache for the app shell. Bump CACHE when you change files. */
const CACHE = "study-studio-v5";
const FILES = ["./", "index.html", "style.css", "app.js", "lessons.js", "lessons-repos.js", "guides-data.js", "mdrender.js", "course.js", "features.js", "ui.js", "fonts/display.woff2", "fonts/body-400.woff2", "fonts/body-700.woff2", "fonts/code.woff2", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
