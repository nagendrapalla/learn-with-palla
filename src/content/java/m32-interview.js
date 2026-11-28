// Java course, Module 32, Course Capstone Synthesis Interview Questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m32-interview",
  module: 32,
  title: "Module 32 interview questions — Advanced Core Java Capstone",
  about: "High-concurrency systems design, JMM + CAS architecture, Loom scaling, GC tuning and JDK evolution mastery",
  basic: [
    a("Why combine an immutable `record State` with `AtomicReference.compareAndSet` instead of two separate `AtomicInteger`s?", "basic", [
      "Updating two correlated fields (`tokens` AND `lastRefillTime`) across two separate atomics introduces a race between the first CAS and the second! Wrapping both inside a single immutable `record` updated cleanly via `AtomicReference.compareAndSet` keeps multi-field invariants lock-free AND strictly consistent.",
    ]),
    a("When implementing a concurrent LRU + TTL cache using `LinkedHashMap`, why isn't `Collections.synchronizedMap` alone enough if you iterate?", "basic", [
      "`Collections.synchronizedMap` protects single calls (`get`/`put`), yet leaves compound sequences (`check expiry + remove` or iterating `entrySet`) exposed to races unless you explicitly hold the lock cleanly (`ReentrantLock`) across the whole check-and-act sequence.",
    ]),
    a("What prevents heap OOM and cleanly stops consumer workers in a `BlockingQueue` pipeline?", "basic", [
      "Bound capacity upfront with **`ArrayBlockingQueue`** (`put()` applies backpressure automatically when consumers fall behind), and push exact **N Poison-Pill sentinel tokens** (one per consumer worker!) cleanly after producers finish rather than killing worker threads abruptly.",
    ]),
  ],
  intermediate: [
    a("Compare choosing **Virtual Threads + `Semaphore`** vs **non-blocking `CompletableFuture`** for an HTTP fan-out crawler.", "intermediate", [
      "Both avoid reserving OS platform threads while sockets block! Virtual Threads + `Semaphore(maxPermits)` keep code straightforward imperative `try/catch/finally` with normal stack traces (`jcmd Thread.dump_to_file`), whereas `CompletableFuture.sendAsync` shines cleanly for complex DAG fan-ins (`anyOf`, `allOf`, `exceptionallyCompose` retries).",
    ]),
    a("Why must `DelayQueue` jobs compare monotonic `System.nanoTime()` deadlines with `Long.compare(...)` rather than `(a - b) < 0` or `System.currentTimeMillis()`?", "intermediate", [
      "Wall clocks (`currentTimeMillis`) can step backwards under NTP syncs! Monotonic `nanoTime()` avoids backward jumps, AND using `Long.compare(a, b)` rather than `(int)(a - b)` avoids 32-bit/64-bit integer sign wraparound bugs.",
    ]),
    a("Why does an annotation + reflection CLI router convert target methods into bound `MethodHandle`s once at startup instead of invoking `Method.invoke()` per request?", "intermediate", [
      "Scanning annotations and calling `MethodHandles.lookup().unreflect(m).bindTo(target)` validates visibility cleanly once at boot rather than performing repeated access checks and array/primitive boxing per dispatch.",
    ], code(`import java.util.concurrent.atomic.AtomicReference;\npublic class CasSnapshot {\n    record Pair(int a, int b) {}\n    public static void main(String[] args) {\n        var r = new AtomicReference<>(new Pair(1, 2));\n        r.updateAndGet(p -> new Pair(p.a() + 1, p.b() + 1));\n        System.out.println(r.get());\n    }\n}`, "Pair[a=2, b=3]", { filename: "CasSnapshot.java" })),
  ],
  advanced: [
    a("Trace end-to-end how you diagnose a sudden latency spike on a Java 25 LTS production service cleanly without guessing.", "advanced", [
      "1) Grab continuous JFR recording via `jcmd <pid> JFR.dump` (inspect CPU samples, allocations, monitor contention `JavaMonitorEnter`, GC pauses & `VirtualThreadPinned`). 2) Capture **3 thread dumps** 5s apart with `jcmd <pid> Thread.dump_to_file -format=json` (seeing both platform and Virtual Threads!). 3) Check live Eden/Old/Metaspace trends (`jstat -gcutil`) and top retained classes (`GC.class_histogram` / dominator `.hprof` if leaking). 4) Validate fixes honestly with JMH / warmup sinks.",
    ]),
    a("How do all 3 levels of Pure Core Java connect into a complete modern engineering toolkit?", "advanced", [
      "Clean OOP modeling (`records`, `sealed` hierarchies, immutability, BigDecimal) + fluent modern APIs (Generics PECS, Streams & Java 24 `Gatherers`, `java.time`, NIO.2, `HttpClient`, JDBC `PreparedStatement`) + deep runtime command (Collection internals, JMM happens-before, Loom Virtual Threads & `ScopedValue`, HotSpot C1/C2/ZGC/diagnostics, JPMS/`jlink`/`FFM` and Java 8–27 lifecycle mastery) let you architect ultra-reliable Core Java systems directly from standard JDK features cleanly.",
    ]),
  ],
  takeaways: [
    "Congratulations on reaching the final milestone of **Complete Core Java**: you now possess mastery from `HelloWorld` through JVM internals, Lock-Free CAS, Loom, FFM and Java 8–27 evolution.",
  ],
  next: {
    id: "m01-overview",
    label: "Back to Module 1 (Course Index)",
    connection: "Revisit any module, practice pack or project cleanly anytime from the Complete Core Java roadmap.",
  },
  references: [
    { title: "Complete Core Java Mastery Reference (JDK 8–27)", author: "OpenJDK & Oracle", year: 2026, note: "Concurrency, JVM Internals, Diagnostics, JPMS, FFM and JEPs." },
  ],
});

