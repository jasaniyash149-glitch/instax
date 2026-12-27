self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window" }).then(l => l[0] ? l[0].focus() : clients.openWindow("./")));
});
self.addEventListener("push", e => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(clients.matchAll({ type: "window" }).then(l => l.some(c => c.visibilityState === "visible") ? null
    : self.registration.showNotification("InstaX", { body: d.body || "New activity", icon: "icon.png", badge: "icon.png" })));
});

// Open fast: keep the app shell on the phone and refresh it in the background.
const SHELL = "instax-shell-v1";
const STATIC = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const page = e.request.mode === "navigate" && u.origin === location.origin && !u.pathname.endsWith(".apk");
  const asset = STATIC.includes(u.hostname) || (u.origin === location.origin && /\.(png|json)$/.test(u.pathname));
  if (e.request.method !== "GET" || (!page && !asset)) return;
  const key = page ? u.origin + u.pathname : e.request;
  e.respondWith(caches.open(SHELL).then(async cache => {
    const saved = await cache.match(key);
    const fresh = fetch(e.request).then(r => { if (r.ok || r.type === "opaque") cache.put(key, r.clone()); return r; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
