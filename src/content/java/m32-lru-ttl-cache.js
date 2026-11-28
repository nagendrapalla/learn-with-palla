// Module 32, Project 2: Thread-safe in-memory LRU and TTL cache engine.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-lru-ttl-cache",
  n: 161,
  base: 159,
  module: 32,
  title: "Project 2: Thread-safe in-memory LRU and TTL cache engine",
  subtitle: "ReentrantLock-guarded LinkedHashMap accessOrder, Duration TTL expiry & Clock injection",
  intro:
    "Build a thread-safe bounded cache supporting O(1) LRU eviction when full AND automatic time-to-live (TTL) expiration per entry—made cleanly deterministic to test by injecting java.time.Clock instead of hardcoding Instant.now()!",
  uses: "Modules 15, 20, 22 and 23: Clock.fixed, LinkedHashMap LRU internals & ReentrantLock mutual exclusion",
  minutes: 30,
  objectives: [
    "Protect LinkedHashMap(cap, 0.75f, true) reads/writes safely under ReentrantLock (since even get() mutates LRU order!)",
    "Track expiry Instant = clock.instant().plus(ttl) per entry and evict expired entries lazily cleanly on get()",
    "Drive deterministic zero-sleep TTL expiry tests using mutable/advanceable custom Clock",
  ],
  plan: [
    p("Combine `LinkedHashMap(maxEntries, 0.75f, true)` with `ReentrantLock` and an internal `record Entry<V>(V value, Instant expiresAt)`."),
    h3("Operations"),
    table(["Method", "Behavior"],
      ["`put(K, V)`", "Stores value expiring at `clock.instant().plus(ttl)`, evicts eldest cleanly if `size() > maxCap`."],
      ["`get(K)`", "Under lock: returns empty if missing; if expired removes & returns empty; otherwise promotes LRU order cleanly and returns `Optional.of(val)`."],
    ),
  ],
  project: {
    title: "LruTtlCacheApp",
    goal: "Implement `LruTtlCache<K, V>` with bounded LRU capacity + `Duration` TTL + injected `Clock`, proving both LRU eviction cleanly (`k1` evicted before `k2`) AND TTL expiration without `Thread.sleep`!",
    requirements: [
      "Guard ALL reads and mutations (including `get`) with `ReentrantLock` inside `try/finally`",
      "Check `!clock.instant().isBefore(entry.expiresAt())` cleanly as expired",
      "Use custom advanceable `Clock` in `main` for fast zero-sleep determinism",
    ],
    steps: [
      "Build mutable `TestClock extends Clock` so tests advance time cleanly.",
      "Build `LruTtlCache<K, V>(int maxEntries, Duration ttl, Clock clock)`.",
      "Verify LRU eviction on access ordering AND post-TTL eviction cleanly.",
    ],
    starter: {
      filename: "LruTtlCacheApp.java",
      code: `import java.time.*;\nimport java.util.*;\n\npublic class LruTtlCacheApp {\n    public static void main(String[] args) {\n        // TODO: implement thread-safe LruTtlCache & verify LRU eviction + Clock TTL expiration\n    }\n}\n`,
    },
    stretch: [
      "Track atomic hit/miss counts via `LongAdder` cleanly (`hitRate()`).",
      "Add periodic background sweep cleanly via `ScheduledExecutorService` ignoring interrupts cleanly.",
    ],
    solution: {
      filename: "LruTtlCacheApp.java",
      output: "After LRU insert c (a accessed): b=false a=true\nAfter TTL expiry: expired=true size=1",
      code: `import java.time.*;\nimport java.util.*;\nimport java.util.concurrent.locks.ReentrantLock;\n\npublic class LruTtlCacheApp {\n    static class ManualClock extends Clock {\n        private Instant now;\n        ManualClock(Instant init) { this.now = init; }\n        void advance(Duration d) { now = now.plus(d); }\n        public ZoneId getZone() { return ZoneOffset.UTC; }\n        public Clock withZone(ZoneId z) { return this; }\n        public Instant instant() { return now; }\n    }\n\n    static class LruTtlCache<K, V> {\n        record Entry<V>(V value, Instant expiresAt) {}\n        private final ReentrantLock lock = new ReentrantLock();\n        private final Duration ttl;\n        private final Clock clock;\n        private final LinkedHashMap<K, Entry<V>> map;\n\n        LruTtlCache(int maxCap, Duration ttl, Clock clock) {\n            this.ttl = ttl; this.clock = clock;\n            this.map = new LinkedHashMap<>(maxCap, 0.75f, true) {\n                protected boolean removeEldestEntry(Map.Entry<K, Entry<V>> eldest) { return size() > maxCap; }\n            };\n        }\n\n        void put(K k, V v) {\n            lock.lock();\n            try { map.put(k, new Entry<>(v, clock.instant().plus(ttl))); } finally { lock.unlock(); }\n        }\n\n        Optional<V> get(K k) {\n            lock.lock();\n            try {\n                Entry<V> e = map.get(k);\n                if (e == null) return Optional.empty();\n                if (!clock.instant().isBefore(e.expiresAt())) { map.remove(k); return Optional.empty(); }\n                return Optional.of(e.value());\n            } finally { lock.unlock(); }\n        }\n\n        int size() {\n            lock.lock();\n            try { return map.size(); } finally { lock.unlock(); }\n        }\n    }\n\n    public static void main(String[] args) {\n        ManualClock clk = new ManualClock(Instant.parse("2026-01-01T00:00:00Z"));\n        var cache = new LruTtlCache<String, Integer>(2, Duration.ofSeconds(10), clk);\n        cache.put("a", 1); cache.put("b", 2);\n        cache.get("a"); // promotes 'a', making 'b' eldest\n        cache.put("c", 3); // evicts 'b'\n        System.out.println("After LRU insert c (a accessed): b=" + cache.get("b").isPresent() + " a=" + cache.get("a").isPresent());\n        clk.advance(Duration.ofSeconds(15));\n        boolean expired = cache.get("a").isEmpty();\n        System.out.println("After TTL expiry: expired=" + expired + " size=" + cache.size());\n    }\n}`,
    },
    solutionNote:
      "Guarding LinkedHashMap with ReentrantLock protects internal accessOrder pointer rewrites on get(), while ManualClock makes TTL tests instant and deterministic!",
  },
  extend: [
    "Expose `V computeIfAbsent(K key, Function<K, V> loader)` avoiding stale expired loads.",
    "Distinguish per-key custom TTL overrides cleanly.",
  ],
  takeaways: [
    "Even reads (`get`) structurally reorder an access-ordered `LinkedHashMap`, requiring mutual exclusion under concurrent access.",
    "Injecting `Clock` turns time-sensitive cache eviction tests from slow flaky `Thread.sleep` scripts into instant deterministic verifications.",
  ],
  next: {
    id: "m32-log-pipeline",
    connection: "Next project: engineer a multi-threaded producer/consumer Log Ingestion & Aggregation Pipeline.",
  },
  references: [
    { title: "Java API Documentation — LinkedHashMap, ReentrantLock & Clock", author: "Oracle", year: 2024, note: "Thread-safe cache mechanics." },
  ],
});

