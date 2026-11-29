import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-kv-store",
  n: 172,
  base: 167,
  module: 44,
  title: "Project 5: In-memory key-value store with TTL",
  subtitle: "WeakRef, FinalizationRegistry, Map and TTL eviction.",
  intro:
    "Build an in-memory key-value cache (`TTLStore`) supporting per-key time-to-live expiration, bounded max capacity (LRU eviction), and injectable clock (`now = () => Date.now()`) so expiration is 100% deterministic in tests.",
  uses: "Modules 32 (Memory & LRU), 33 (WeakRef) and 42 (Dependency Injection)",
  objectives: [
    "Track `{ value, expiresAt }` in an insertion-ordered `Map`",
    "Evict expired entries lazily on `get()` and oldest entries when exceeding `maxEntries`",
    "Inject `now` for instant, sleep-free expiration testing",
  ],
  plan: [
    ol(
      t("Inject clock", "Accept `{ maxEntries = 100, now = () => Date.now() }` in constructor."),
      t("Lazy expiry", "On `get(key)`, if `now() >= entry.expiresAt`, delete and return `undefined`."),
      t("LRU touch", "Delete and re-insert on hit; evict `map.keys().next().value` when full.")
    ),
  ],
  project: {
    title: "TTLStore",
    description:
      "Combine TTL expiration, O(1) LRU eviction, and injectable clock testing.",
    solution: {
      code: `class TTLStore {
  #map = new Map();
  #maxEntries;
  #now;

  constructor({ maxEntries = 100, now = () => Date.now() } = {}) {
    this.#maxEntries = maxEntries;
    this.#now = now;
  }

  set(key, value, ttlMs = Infinity) {
    if (this.#map.has(key)) this.#map.delete(key);
    const expiresAt = Number.isFinite(ttlMs) ? this.#now() + ttlMs : Infinity;
    this.#map.set(key, { value, expiresAt });
    if (this.#map.size > this.#maxEntries) {
      this.#map.delete(this.#map.keys().next().value);
    }
  }

  get(key) {
    const entry = this.#map.get(key);
    if (!entry) return undefined;
    if (this.#now() >= entry.expiresAt) {
      this.#map.delete(key);
      return undefined;
    }
    this.#map.delete(key);
    this.#map.set(key, entry);
    return entry.value;
  }
}

let clock = 1000;
const store = new TTLStore({ maxEntries: 2, now: () => clock });
store.set("a", 1, 500);
store.set("b", 2, 1000);
clock = 1600; // "a" is now expired
console.log(store.get("a"), store.get("b"));`,
      output: `undefined 2`,
      explanation:
        "Injecting `now` lets tests advance simulated time instantaneously while Map insertion order handles O(1) LRU eviction.",
    },
  },
  extend: [
    t("WeakRef tier", "Move evicted large objects into a secondary `WeakRef` + `FinalizationRegistry` tier."),
    t("Periodic sweep", "Add a `prune()` method (or `Symbol.dispose` timer) to purge expired keys proactively."),
  ],
  takeaways: [
    "Injectable clocks make TTL caches trivial to test without `setTimeout` delays.",
    "Map delete + re-set gives O(1) LRU eviction.",
  ],
  next: {
    id: "m44-markdown-renderer",
    title: "Project 6: Browser-based Markdown renderer",
    why: "Next, parse Markdown safely and guard DOM HTML injection with Trusted Types.",
  },
});
