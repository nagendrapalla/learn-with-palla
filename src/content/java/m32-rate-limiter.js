// Module 32, Project 10: Lock-free sliding-window rate limiter.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-rate-limiter",
  n: 169,
  base: 159,
  module: 32,
  title: "Project 10: Lock-free sliding-window rate limiter",
  subtitle: "Immutable Token-Bucket / Sliding-Window CAS state in AtomicReference + Clock injection",
  intro:
    "Close out Level 3 with a high-throughput lock-free rate limiter built purely with Core Java atomics: package immutable bucket/window state inside a compact Java record, swap transitions cleanly via AtomicReference.compareAndSet loops under contention, and verify exact multi-threaded admission counts using a deterministic clock!",
  uses: "Modules 15, 23, 24 and 29: Records, AtomicReference CAS loops, Clock determinism & zero-lock contention",
  minutes: 35,
  objectives: [
    "Model thread-safe multi-field state cleanly as an immutable record swapped atomically via AtomicReference.compareAndSet",
    "Enforce exact permit bounds across concurrent Virtual Threads with zero synchronized locks",
    "Test refill / window sliding deterministically without flaky Thread.sleep calls using a manual Clock",
  ],
  plan: [
    p("A classic Senior Java concurrency trick: whenever two numeric fields must change atomically together (`double tokens, Instant lastRefill` or `long windowStartNs, int count`), wrap them inside ONE immutable `record` inside `AtomicReference`!"),
    h3("CAS Transition Loop"),
    table(["Step", "Behavior"],
      ["Read `State cur = state.get()`", "Compute elapsed refill/window reset since `cur`."],
      ["Check permit available?", "If insufficient -> return `false` immediately lock-free cleanly!"],
      ["`state.compareAndSet(cur, next)`", "If `true`, admitted atomically; if contended by another core, retry cleanly in loop!"],
    ),
  ],
  project: {
    title: "LockFreeRateLimiterApp",
    goal: "Implement a lock-free `SlidingTokenLimiter` (`maxPermits = 5` per `Duration.ofSeconds(10)`) using `AtomicReference<State>`, hammer it simultaneously from 20 concurrent Virtual Threads (`exactly 5 admitted!`), then advance injected `Clock` and confirm refill succeeds.",
    requirements: [
      "Store all mutable fields inside an immutable `record State(...)` updated strictly via `AtomicReference.compareAndSet` loops",
      "Use ZERO `synchronized`, `ReentrantLock`, or `Thread.sleep` delays inside limiter tests",
      "Prove 20 concurrent Virtual Threads hitting a capacity-5 limiter admit **strictly 5** requests!",
    ],
    steps: [
      "Define immutable `record BucketState(long tokens, long windowStartNanos)` (with integer/long discrete sliding or fixed refill step).",
      "Implement `boolean tryAcquire()` looping `cur -> next` cleanly via `compareAndSet`.",
      "Verify 20 concurrent Virtual Threads allow strictly 5 hits, then advance manual ticker and verify recovery!",
    ],
    starter: {
      filename: "LockFreeRateLimiterApp.java",
      code: `import java.util.concurrent.atomic.AtomicReference;\n\npublic class LockFreeRateLimiterApp {\n    public static void main(String[] args) throws InterruptedException {\n        // TODO: implement lock-free AtomicReference<State> CAS rate limiter + 20-thread test\n    }\n}\n`,
    },
    stretch: [
      "Support multi-tenant keys via `ConcurrentHashMap<String, SlidingLimiter>` cleanly.",
      "Extend into exact fractional token bucket refill + continuous sliding window weighted approximation.",
    ],
    solution: {
      filename: "LockFreeRateLimiterApp.java",
      output: "Concurrent admitted (cap 5 of 20): 5\nAfter window reset allowed: true",
      code: `import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\nimport java.util.function.LongSupplier;\n\npublic class LockFreeRateLimiterApp {\n    static class SlidingWindowLimiter {\n        record State(long windowStartNs, int used) {}\n        private final long windowNs;\n        private final int maxReq;\n        private final LongSupplier nanoClock;\n        private final AtomicReference<State> ref;\n\n        SlidingWindowLimiter(int maxReq, long windowNs, LongSupplier nanoClock) {\n            this.maxReq = maxReq; this.windowNs = windowNs; this.nanoClock = nanoClock;\n            this.ref = new AtomicReference<>(new State(nanoClock.getAsLong(), 0));\n        }\n\n        boolean tryAcquire() {\n            while (true) {\n                State cur = ref.get();\n                long now = nanoClock.getAsLong();\n                boolean expired = (now - cur.windowStartNs()) >= windowNs;\n                long nextStart = expired ? now : cur.windowStartNs();\n                int curUsed = expired ? 0 : cur.used();\n                if (curUsed >= maxReq) return false;\n                State next = new State(nextStart, curUsed + 1);\n                if (ref.compareAndSet(cur, next)) return true;\n            }\n        }\n    }\n\n    public static void main(String[] args) throws InterruptedException {\n        AtomicLong manualNs = new AtomicLong(1_000_000L);\n        var limiter = new SlidingWindowLimiter(5, 1_000_000_000L, manualNs::get);\n        AtomicInteger allowed = new AtomicInteger();\n        try (var vt = Executors.newVirtualThreadPerTaskExecutor()) {\n            for (int i = 0; i < 20; i++) {\n                vt.execute(() -> { if (limiter.tryAcquire()) allowed.incrementAndGet(); });\n            }\n        }\n        System.out.println("Concurrent admitted (cap 5 of 20): " + allowed.get());\n        manualNs.addAndGet(1_500_000_000L);\n        System.out.println("After window reset allowed: " + limiter.tryAcquire());\n    }\n}`,
    },
    solutionNote:
      "Packaging correlated mutable fields into one immutable Java record updated via AtomicReference.compareAndSet eliminates locks AND guarantees JMM visibility cleanly!",
  },
  extend: [
    "Upgrade fixed windows into a ring buffer of `AtomicLong` sub-window buckets to prevent boundary bursts smoothly.",
    "Track rejected counts cleanly via `LongAdder` cleanly for telemetry.",
  ],
  takeaways: [
    "Combining immutable Java `record`s with `AtomicReference.compareAndSet` turns complex multi-field state updates completely lock-free cleanly!",
    "Never bake real wall-clock timers deeply into concurrent primitives—accept a `LongSupplier` / `Clock` for instant deterministic stress tests.",
  ],
  next: {
    id: "m32-interview",
    connection: "Review the Principal Core Java capstone synthesis interview questions to finish the entire course!",
  },
  references: [
    { title: "Java Concurrency in Practice — Non-Blocking Algorithms", author: "Brian Goetz", year: 2006, note: "Immutable state snapshots swapped via AtomicReference CAS." },
  ],
});

