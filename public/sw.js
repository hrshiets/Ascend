const base = self.registration.scope,
  prefix = "ascend-" + base,
  cache = prefix + "BUILD_VER";
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(cache).then((c) => c.addAll(ASSET_LIST))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(prefix) && k !== cache)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  const u = e.request.url;
  if (e.request.method !== "GET" || !u.startsWith(base) || u.includes("?"))
    return;
  e.respondWith(
    caches
      .open(cache)
      .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
  );
});
