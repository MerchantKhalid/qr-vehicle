self.addEventListener("push", (e) => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || "QR Vehicle", {
    body: d.body,
    data: { url: d.url || "/messages" },
    tag: d.url,
    renotify: true,
    requireInteraction: true,
    vibrate: [400, 200, 400, 200, 400],
  }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow(e.notification.data.url));
});