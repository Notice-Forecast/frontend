const VERSION = "v1";
const STATIC = `gongji-static-${VERSION}`;
const PAGES = `gongji-pages-${VERSION}`;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(STATIC)
      .then((c) => c.addAll(["/offline", "/icon-192x192.png", "/icon-512x512.png"]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== STATIC && k !== PAGES).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

const LIMIT = { [STATIC]: 200, [PAGES]: 40 };

const put = (cacheName, req, res) => {
  if (res.ok) {
    const copy = res.clone();
    caches.open(cacheName).then(async (c) => {
      await c.put(req, copy);
      const keys = await c.keys();
      await Promise.all(keys.slice(0, -LIMIT[cacheName]).map((k) => c.delete(k)));
    });
  }
  return res;
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/"))
    return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => put(PAGES, req, res))
        .catch(async () => (await caches.match(req)) || caches.match("/offline"))
    );
  } else if (
    url.pathname.startsWith("/_next/static/") ||
    /\.(png|svg|ico|webp|woff2?)$/.test(url.pathname)
  ) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => put(STATIC, req, res)))
    );
  }
});

const API = new URL(location).searchParams.get("api");
const STATUS = { plan: "PLANNED", dismiss: "DISMISSED" };

const deviceId = () =>
  new Promise((resolve) => {
    const req = indexedDB.open("gongji-yebo");
    req.onupgradeneeded = () => req.transaction.abort();
    req.onerror = () => resolve(null);
    req.onsuccess = () => {
      try {
        const get = req.result.transaction("meta").objectStore("meta").get("deviceId");
        get.onsuccess = () => resolve(get.result ?? null);
        get.onerror = () => resolve(null);
      } catch {
        resolve(null);
      } finally {
        req.result.close();
      }
    };
  });

async function putJson(path, body) {
  const id = await deviceId();
  if (!API || !id) return false;
  const res = await fetch(`${API}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-Device-Id": id },
    body: JSON.stringify(body),
  });
  return res.ok;
}

const saveStatus = (noticeId, status) => putJson(`/devices/me/statuses/${noticeId}`, { status });

self.addEventListener("pushsubscriptionchange", (e) => {
  const options = e.oldSubscription?.options;
  if (!e.newSubscription && !options) return;
  e.waitUntil(
    Promise.resolve(e.newSubscription ?? self.registration.pushManager.subscribe(options)).then((sub) => {
      const { endpoint, keys } = sub.toJSON();
      return putJson("/devices/me/push-subscription", { endpoint, keys });
    })
  );
});

async function openPage(url) {
  const target = new URL(url, location.origin);
  if (target.origin !== location.origin) return;
  const [client] = await clients.matchAll({ type: "window", includeUncontrolled: true });
  if (!client) return clients.openWindow(target.href);
  await client.focus();
  return client.navigate(target.href).catch(() => clients.openWindow(target.href));
}

self.addEventListener("push", (e) => {
  if (!e.data) return;
  const { title, body, url = "/", noticeId, actions = [] } = e.data.json();
  e.waitUntil(
    self.registration.showNotification(title || "공지예보", {
      body: body || undefined,
      tag: noticeId ? `notice-${noticeId}` : undefined,
      renotify: Boolean(noticeId),
      icon: "/icon-192x192.png",
      badge: "/icon-192x192.png",
      data: { url, noticeId },
      actions: [
        actions.includes("PLANNED") && { action: "plan", title: "신청 예정" },
        actions.includes("DISMISSED") && { action: "dismiss", title: "관심 없음" },
      ].filter(Boolean),
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  const { url = "/", noticeId } = e.notification.data ?? {};
  const status = STATUS[e.action];
  e.notification.close();
  e.waitUntil(
    (status && noticeId
      ? saveStatus(noticeId, status).catch(() => false)
      : Promise.resolve(false)
    ).then((saved) => saved || openPage(url))
  );
});
