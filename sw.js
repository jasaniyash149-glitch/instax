self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window" }).then(l => l[0] ? l[0].focus() : clients.openWindow("./")));
});
self.addEventListener("push", e => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(clients.matchAll({ type: "window" }).then(l => l.some(c => c.visibilityState === "visible") ? null
    : self.registration.showNotification("InstaX", { body: d.body || "New activity", icon: "icon.png", badge: "icon.png" })));
});
