const CACHE_VERSION = "2026-12-22-auto-update";
const CACHE_NAME = `maths-challenge-${CACHE_VERSION}`;

const CORE_ASSETS = [
  "./",
  "index.html",
  "home.html",
  "game.html",
  "play.html",
  "weekly.html",
  "shop.html",
  "addition.html",
  "subtraction.html",
  "multiplication.html",
  "division.html",
  "mixed.html",
  "manifest.json",
  "assets/css/style.css",
  "assets/js/game.js",
  "assets/js/profile-manager.js",
  "assets/js/shop.js",
  "assets/js/avatar-render.js",
  "assets/js/arcade.js",
  "assets/js/weekly.js",
  "assets/image/pophunters.webp",
  "assets/image/icon.png",
  "assets/image/avatar.png",
  "assets/image/avatar2.png",
  "assets/image/avatar3.png",
  "assets/image/avatar4.png",
  "assets/image/avatar5.png",
  "assets/image/avatar6.png",
  "assets/image/avatar7.png",
  "assets/image/avatar8.png",
  "assets/image/avatar9.png",
  "assets/image/avatar10.png",
  "assets/accessories/hat.png",
  "assets/accessories/hat2.png",
  "assets/accessories/hat3.png",
  "assets/accessories/sunglasses.png",
  "assets/accessories/sunglasses2.png",
  "assets/accessories/sunglasses3.png",
  "assets/image/background_game.webp",
  "assets/image/background_operations.webp",
  "assets/image/background_weekly.webp",
  "correct.mp3",
  "wrong.mp3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "skipWaiting") self.skipWaiting();
});

const saveToCache = (request, response) => {
  if (response && response.status === 200 && response.type === "basic") {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  }
  return response;
};

const networkFirst = (event, fallback) =>
  fetch(new Request(event.request, { cache: "no-store" }))
    .then((response) => saveToCache(event.request, response))
    .catch(() => caches.match(event.request).then((cached) => cached || fallback()));

const staleWhileRevalidate = (event) => {
  const cached = caches.match(event.request);
  const fresh = fetch(new Request(event.request, { cache: "no-cache" }))
    .then((response) => saveToCache(event.request, response))
    .catch(() => undefined);
  event.waitUntil(fresh);
  return cached.then((hit) => hit || fresh.then((response) => response || Response.error()));
};

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  const path = requestUrl.pathname;
  const isDocumentRequest =
    event.request.mode === "navigate" ||
    event.request.destination === "document" ||
    path.endsWith(".html") ||
    path.endsWith("/");

  const isCodeRequest =
    event.request.destination === "script" ||
    event.request.destination === "style" ||
    event.request.destination === "manifest" ||
    path.endsWith(".js") ||
    path.endsWith(".css") ||
    path.endsWith(".json");

  if (isDocumentRequest) {
    event.respondWith(networkFirst(event, () => caches.match("index.html")));
    return;
  }

  if (isCodeRequest) {
    event.respondWith(networkFirst(event, () => Response.error()));
    return;
  }

  event.respondWith(staleWhileRevalidate(event));
});
