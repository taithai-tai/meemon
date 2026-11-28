const CACHE_NAME = "meemon-v3-home-shell-v5";
const SHELL = [
  "/v3/",
  "/v3/assets/brand/logo.png",
  "/v3/assets/brand/icon-192.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith("meemon-v3-") && key !== CACHE_NAME).map((key) => caches.delete(key))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  const isHomeResource =
    url.pathname === "/v3/" ||
    url.pathname.startsWith("/v3/_next/") ||
    url.pathname.startsWith("/v3/assets/") ||
    url.pathname === "/v3/manifest.webmanifest";
  if (url.origin !== self.location.origin || !isHomeResource) return;
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((response) => response ?? caches.match("/v3/"))),
  );
});
