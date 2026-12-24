// Use a new version of this file at once.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const windows = () => self.clients.matchAll({ type: "window", includeUncontrolled: true });

self.addEventListener("push", (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || "QR Vehicle", {
      body: d.body,
      data: { url: d.url || "/messages" },
      tag: d.url || "/messages",
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: [800, 200, 800, 200, 800, 200, 800],
    }),
    // Open pages of the app start their siren.
    windows().then((list) => list.forEach((c) => c.postMessage({ type: "push" }))),
  ]));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data.url));
});
