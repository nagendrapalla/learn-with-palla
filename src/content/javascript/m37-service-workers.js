import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m37-service-workers",
  n: 144,
  module: 37,
  title: "Service Workers: install, fetch and caching strategies",
  subtitle: "SW lifecycle, cache-first and network-first strategies, background sync and push.",
  intro:
    "A Service Worker is a specialized background worker that acts as a programmable network proxy between your web app and the internet—enabling offline support, instant asset caching, and background push notifications.",
  objectives: [
    "Trace the Service Worker lifecycle: register -> install -> waiting -> activate -> fetch",
    "Implement Cache-First (for hashed static assets) and Network-First (for APIs/HTML)",
    "Clean up old caches cleanly during the `activate` event",
  ],
  parts: [
    part(
      "01",
      "Lifecycle: install, activate, and fetch",
      3,
      p(
        "1. **Register**: `navigator.serviceWorker.register('/sw.js')` (requires **HTTPS** or `localhost`).\n2. **Install**: precache core shell assets inside `event.waitUntil(caches.open(...))`.\n3. **Activate**: delete stale cache versions from older deploys.\n4. **Fetch**: intercept requests with `event.respondWith(...)`."
      ),
      code(
        `// sw.js
const CACHE = "app-v2";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(["/", "/app.js", "/styles.css"]))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});`,
        undefined,
        { verify: false, reason: "Requires browser Service Worker context; cannot run in Node.js." }
      ),
      note(
        "Cache-First vs Network-First vs Stale-While-Revalidate",
        "Use Cache-First for immutable content-hashed JS/CSS/images; Network-First (with cache fallback) for fresh HTML/API data; Stale-While-Revalidate to serve cached immediately while updating in the background."
      ),
      warn(
        "Avoid caching opaque/unbounded dynamic APIs blindly",
        "Only cache `res.ok` (status 200) responses from GET requests, and guard against exceeding browser storage quotas."
      )
    ),
  ],
  mistakes: [
    {
      title: "Not wrapping async install/activate work in event.waitUntil()",
      body: "Without waitUntil(promise), the browser may terminate the Service Worker before precaching or cache cleanup finishes.",
    },
    {
      title: "Using Cache-First for HTML/API endpoints without versioning",
      body: "Users can get stuck on stale HTML forever unless you use Network-First for HTML or proper cache invalidation.",
    },
  ],
  exercises: [
    ex(
      "m37-e4",
      "code",
      "Network-first with cache fallback",
      "Write `networkFirst(request, cacheName)` for a Service Worker `fetch` handler that tries `fetch(request)`, clones and caches `200 ok` GET responses, and falls back to `caches.match(request)` when offline.",
      `async function networkFirst(request, cacheName) {
  // try network, cache if ok, fallback to caches.match
}`,
      undefined,
      [
        "Wrap `const res = await fetch(request)` in `try/catch`.",
        "If `res.ok`, open `cacheName`, call `cache.put(request, res.clone())`, and return `res`. On catch, return `caches.match(request)`.",
      ],
      `async function networkFirst(request, cacheName) {
  try {
    const res = await fetch(request);
    if (res.ok && request.method === "GET") {
      const cache = await caches.open(cacheName);
      await cache.put(request, res.clone());
    }
    return res;
  } catch {
    return caches.match(request);
  }
}`,
      "Cloning `res.clone()` before cache.put() avoids consuming the Response body stream before returning it to the browser.",
      { verify: false, reason: "Requires browser Service Worker / Cache API; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Service Workers intercept network requests via install -> activate -> fetch.",
    "Always wrap async install/activate tasks in event.waitUntil().",
    "Clone Response (`res.clone()`) when storing into Cache Storage while also returning it.",
  ],
  next: {
    id: "m37-review",
    title: "Module 37 review: off-thread sorter",
    why: "Consolidate Workers, Transferables, SharedArrayBuffer, Atomics, and Service Workers with a mini project and quiz.",
  },
});
