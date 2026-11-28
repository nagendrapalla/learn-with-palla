// Java course, Module 28 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m28-review",
  module: 28,
  title: "Module 28 review: Memory Management, Garbage Collection & Tuning",
  intro:
    "Check that you can calculate 8-byte aligned object footprints, explain Compressed OOPs / Compact Headers and TLABs, trace GC Roots/barriers/Cleaner vs finalize(), choose between G1/ZGC/Shenandoah, and diagnose memory leaks.",
  objectives: [
    "Summarise all five lessons of Module 28 from memory",
    "Build ResourceCleanerApp.java wiring deterministic AutoCloseable close() + java.lang.ref.Cleaner safety net cleanly",
    "Explain why Object.finalize() caused resurrection bugs/STW stalls and why JEP 421 deprecated it for removal",
    "Score at least 12 out of 15 on the Module 28 assessment",
  ],
  ids: [
    "m28-object-layout-tlabs",
    "m28-gc-roots-phases",
    "m28-references-and-cleaner",
    "m28-collectors-g1-zgc-shenandoah",
    "m28-leaks-metaspace-flags",
  ],
  notes: [
    "Standard compressed headers use 12B (8B Compact Headers in Java 25 JEP 519), padded to 8B; Compressed OOPs cover ~32 GB cleanly; TLABs allocate bump-the-pointer lock-free.",
    "HotSpot traces from GC Roots (locals, statics, JNI) rather than ref-counting cycles; Safepoints suspend mutators cleanly; card tables track Old->Young refs.",
    "Strong -> Soft (caches under OOM pressure) -> Weak (reclaimed next GC, metadata maps) -> Phantom/Cleaner (post-mortem off-heap cleanup safely without resurrection).",
    "Serial (<200MB), Parallel (max throughput), G1 (default regions, watch Humongous >=50%), Generational ZGC (sub-ms load barriers), Shenandoah (sub-ms, generational 25 JEP 521), Epsilon (zero GC).",
    "Diagnose Heap vs Metaspace vs Direct OOM messages cleanly; use -Xms/-Xmx, -XX:+HeapDumpOnOutOfMemoryError and unified -Xlog:gc* logging.",
  ],
  project: {
    short: "AutoCloseable + Cleaner Safety-Net Resource Wrapper",
    block: {
      title: "ResourceCleanerApp.java",
      goal: "Write a clean native-handle wrapper `ManagedResource` implementing `AutoCloseable` with a shared `static final Cleaner` registering a **stateless static `Runnable` cleanup action** (zero capture of `this`!) ensuring `cleanable.clean()` runs cleanly.",
      requirements: [
        "Hold a single shared `private static final Cleaner CLEANER = Cleaner.create()`",
        "Keep the cleanup state record/class **strictly static** holding zero reference back to the outer `ManagedResource`",
        "Close cleanly via `cleanable.clean()` inside `AutoCloseable.close()` guaranteeing idempotent 1-time release",
      ],
      steps: [
        "Define `static final class State implements Runnable` holding resource ID + `released` boolean cleanly.",
        "Register `CLEANER.register(this, state)` inside constructor.",
        "Invoke `cleanable.clean()` in `close()` and verify releasing happens strictly once.",
      ],
      starter: {
        filename: "ResourceCleanerApp.java",
        code: `import java.lang.ref.Cleaner;\n\npublic class ResourceCleanerApp {\n    public static void main(String[] args) {\n        // TODO: write AutoCloseable ManagedResource backed by static Cleaner & stateless State Runnable\n    }\n}\n`,
      },
      stretch: [
        "Verify calling `.close()` twice executes the cleanup action strictly **once**.",
        "Add `ManagementFactory.getMemoryPoolMXBeans()` readout printing Eden/Old/Metaspace pool names cleanly.",
      ],
      solution: {
        filename: "ResourceCleanerApp.java",
        output: "Cleaned resource #1\nCleanup runs once: true",
        code: `import java.lang.ref.Cleaner;\nimport java.util.concurrent.atomic.AtomicInteger;\n\npublic class ResourceCleanerApp {\n    static class ManagedResource implements AutoCloseable {\n        private static final Cleaner CLEANER = Cleaner.create();\n        static final AtomicInteger RELEASES = new AtomicInteger();\n        private static class State implements Runnable {\n            final int id;\n            State(int id) { this.id = id; }\n            public void run() {\n                RELEASES.incrementAndGet();\n                System.out.println("Cleaned resource #" + id);\n            }\n        }\n        private final Cleaner.Cleanable cleanable;\n        ManagedResource(int id) { this.cleanable = CLEANER.register(this, new State(id)); }\n        public void close() { cleanable.clean(); }\n    }\n\n    public static void main(String[] args) {\n        try (var r = new ManagedResource(1)) {\n            r.close(); // idempotent check!\n        }\n        System.out.println("Cleanup runs once: " + (ManagedResource.RELEASES.get() == 1));\n    }\n}`,
      },
      solutionNote:
        "Because State is a static class with NO pointer back to ManagedResource, GC can collect ManagedResource normally and Cleanable guarantees State.run() fires at most once.",
    },
  },
  real: {
    lead: "Two silent performance disasters trace back to legacy finalize() resurrection bugs and unaligned G1 Humongous byte[] allocations.",
    helps: [
      t("finalize() stalled GC and risked object resurrection", "Objects overriding finalize() could re-assign 'this' to a static list cleanly inside GC cleanup, corrupting invariants and queueing onto a single slow Finalizer thread until OOM!"),
      t("Clean Cleaner Runnable avoids capture and resurrection completely", "Cleaner runs only AFTER phantom reachability when the outer instance is already unreachable cleanly!"),
    ],
    title: "Why finalize() was deprecated for removal (JEP 421) and why Cleaner forbids capturing 'this'",
    text: "Classic `Object.finalize()` forced GC into two slow cycles for every finalizable object AND allowed buggy code to capture `this` (`CACHE.add(this)`) during destruction—resurrecting half-broken objects! Java 9 added `java.lang.ref.Cleaner` and **Java 18 (JEP 421)** deprecated `finalize()` for removal altogether. Note one golden rule when using `Cleaner`: never write a non-static lambda capturing `this` inside `CLEANER.register(this, () -> ...)`—always use a `static` `Runnable` state object so the registered wrapper stays cleanly reclaimable!",
    takeaway: "Use `try-with-resources` (`AutoCloseable`) for deterministic closing, paired only optionally with a `static` `Cleaner` safety net—never `finalize()`.",
    tryIt: [
      "Note why `ManagedResource` above declares `static class State implements Runnable`: an instance lambda holding `this` would permanently prevent GC!",
    ],
  },
  quiz: [
    q("concept", "How big is a standard HotSpot 64-bit object header with Compressed OOPs vs **Java 25 Compact Object Headers (`JEP 519`)**?", [
      "12 bytes standard compressed (8B Mark Word + 4B Klass) vs 8 bytes unified header under -XX:+UseCompactObjectHeaders!",
      "32 bytes vs 16 bytes",
      "4 bytes vs 2 bytes",
      "64 bytes always",
    ], 0, "Shrinking per-object headers from 12B down to 8B boosts heap density significantly on small-object workloads."),
    q("concept", "Why does HotSpot disable **Compressed OOPs** cleanly once heap size reaches ~32 GB (`-Xmx33g`)?", [
      "8-byte object alignment gives 3 implied zero bits, so 32-bit offsets address 2^32 * 8 = 32 GB max cleanly before pointers jump back to 64 bits!",
      "32 GB is Linux page limit.",
      "Garbage collectors cap at 32 GB.",
      "Java ints overflow at 32 GB.",
    ], 0, "Keep single heaps <= 31 GB if targeting maximum pointer compression density unless allocating >= 48 GB."),
    q("concept", "Why are new objects allocated lock-free in Eden via **TLABs**?", [
      "Each thread reserves a contiguous chunk of Eden, making normal 'new Foo()' simply a 2-instruction pointer bump (`top += size`) with zero cross-thread synchronization.",
      "Objects allocate directly onto thread stacks always.",
      "TLAB stores objects in Metaspace.",
      "TLAB runs only inside Virtual Threads.",
    ], 0, "Thread-Local Allocation Buffers make Java allocation extremely cheap."),
    q("concept", "How does reachability tracing cleanly outperform Python-style basic reference counting on object cycles (`a.next = b; b.next = a`)?", [
      "Tracing GCs walk strictly from live GC Roots (thread stacks, statics, JNI globals)—isolated cycles unreachable from any root collect automatically with zero extra cycle-breaker passes.",
      "Java forbids circular references.",
      "Reference counting handles cycles automatically.",
      "Cycles always leak into Metaspace.",
    ], 0, "Unreachable circular graphs simply aren't visited from GC Roots."),
    q("concept", "Which `Reference` class cleans up after an object ONLY after it is already unreachable AND replaces unsafe `finalize()` cleanly?", [
      "PhantomReference / java.lang.ref.Cleaner (static Runnable state)",
      "SoftReference",
      "Strong reference",
      "WeakHashMap",
    ], 0, "PhantomReference.get() always returns null—making accidental resurrection impossible cleanly!"),
    q("concept", "What distinguishes **G1**, **Parallel**, and **Generational ZGC** primarily?", [
      "Parallel optimizes raw throughput with longer STW pauses; G1 balances throughput and configurable ~200ms regional pause goals; Generational ZGC keeps pause times sub-millisecond (<0.5ms) almost independent of heap size.",
      "ZGC pauses longer on 100 GB heaps.",
      "Parallel does all marking concurrently with zero pauses.",
      "G1 does not reclaim Old Generation.",
    ], 0, "Match collector flags strictly to throughput vs tail-latency requirements."),
    q("concept", "In **G1 GC**, what makes an allocation **Humongous** cleanly—and why can huge `byte[]` slabs fragment G1?", [
      "Any single object/array >= 50% of one G1 region size allocates directly into contiguous Old Gen Humongous regions instead of TLABs.",
      "Any object with > 5 fields.",
      "Any String literal.",
      "Any lambda capture.",
    ], 0, "If humongous allocations dominate logs, inspect region size (-XX:G1HeapRegionSize) or pool buffers cleanly."),
    q("concept", "Which JVM flag logs unified GC pause causes, timings and heap occupancy across Java 9–26+?", [
      "-Xlog:gc*",
      "-XX:+PrintGCDetailsOnlyLegacy",
      "-ea",
      "-verbose:stack",
    ], 0, "JEP 158 standardized -Xlog:* across modern HotSpot."),

    qs("Code registers cleanup inside an instance via `CLEANER.register(this, () -> releaseResource(this.handle))` cleanly inside a constructor.",
      "Why does that cleanup action NEVER trigger when callers drop the object?", [
        "The instance lambda implicitly captures a strong reference back to 'this'—keeping the enclosing instance permanently strongly reachable from Cleaner's pending list!",
        "Cleaner skips lambdas automatically.",
        "Phantom references ignore GC.",
        "Cleaner runs only on static fields.",
      ], 0, "Always pass a static Runnable/State class holding zero reference back to the tracked object."),
    qs("A production service crashes repeatedly with `java.lang.OutOfMemoryError: Metaspace` after hot-reloading plugins repeatedly.",
      "What usually caused it?", [
        "Old plugin ClassLoaders stayed reachable via a ThreadLocal, static Map, or driver registry—pinning thousands of orphaned Class<?> metadata descriptors in native Metaspace!",
        "Young Eden was too small.",
        "Serialized byte[] arrays filled Metaspace.",
        "-Xmx needed doubling.",
      ], 0, "Metaspace leaks almost always point to retained orphaned ClassLoaders cleanly."),
    qs("DevOps bumps heap memory cleanly from `-Xmx31g` to `-Xmx34g` on a microservice and sees heap capacity for live objects actually **drop** slightly!",
      "Why did 34 GB perform worse than 31 GB?", [
        "Crossing ~32 GB disabled Compressed OOPs, expanding every object reference from 4 bytes to 8 bytes and growing headers from 12B to 16B cleanly!",
        "ZGC shuts off at 34 GB.",
        "Linux swaps 34 GB pages to disk.",
        "32-bit OS fails above 32 GB.",
      ], 0, "Stay <= 31 GB (Compressed OOPs sweet spot) or jump well above 48 GB when truly needed."),
    qs("A service uses `-XX:+UseEpsilonGC` on a long-running web server and suddenly terminates with `OutOfMemoryError: Java heap space` after 12 minutes despite having tiny steady live set.",
      "Why?", [
        "Epsilon is HotSpot's zero-GC no-op collector designed solely for short-lived CLIs and allocation benchmarks—it never frees dead objects!",
        "Epsilon leaks only Strings.",
        "Epsilon disables Metaspace.",
        "Epsilon caps heaps at 16 MB.",
      ], 0, "Never run Epsilon in long-lived applications cleanly!"),

    q("advanced", "Explain why **ZGC** (Generational ZGC default in Java 23 JEP 474, sole ZGC in Java 24 JEP 490) maintains sub-millisecond pauses regardless of multi-gigabyte heap size.", [
      "Colored pointers + read load barriers relocate live objects concurrently while mutator threads keep running, keeping STW pauses strictly to brief root scans rather than linear heap sweeps.",
      "ZGC skips marking Young Generation altogether.",
      "ZGC compresses heaps onto disk.",
      "ZGC uses single-thread Serial passes at night.",
    ], 0, "Colored pointers and load barriers self-heal moved pointers concurrently."),
    q("advanced", "What is a JVM **Safepoint**, and why can a huge tight counted `int` loop without safe checks spike 'Time-To-Safepoint' (TTSP) pause metrics?", [
      "A Safepoint is an execution point where all mutator threads pause consistently (stacks/registers mapped cleanly) for GC/deopt. Classic C2 counted `int` loops omit safepoint polls inside iterations, forcing all other threads to wait until the whole loop exits (long TTSP)!",
      "Safepoint means try/catch block entry.",
      "Safepoints happen only when Thread.sleep runs.",
      "Safepoints flush JDBC pools.",
    ], 0, "Notice -Xlog:safepoint exposes TTSP stalls cleanly separately from actual GC work."),
    q("advanced", "Why does **Generational ZGC** dramatically improve allocation-heavy microservices over legacy non-generational ZGC?", [
      "By collecting short-lived young objects separately (Weak Generational Hypothesis), Generational ZGC halves CPU/memory headroom overhead while keeping sub-ms pause guarantees.",
      "Non-generational ZGC didn't collect Young objects at all.",
      "Generational ZGC turned ZGC into STW ParallelGC.",
      "It requires zero load barriers.",
    ], 0, "Java 24 JEP 490 removed the obsolete non-generational ZGC mode altogether cleanly."),
  ],
  takeaways: [
    "Master HotSpot memory layout, Compressed OOPs (< 32 GB), TLAB bump-pointer speed, GC Roots & barriers, stateless `Cleaner`, G1 vs ZGC vs Shenandoah tradeoffs, and OOM triage.",
  ],
  next: {
    id: "m28-interview",
    label: "Next: Module 28 interview questions",
    connection: "Practise JVM memory, GC collector comparisons, Safepoints and memory-leak interviews before Module 29 Diagnostics & Performance.",
  },
  references: [
    { title: "HotSpot GC Handbook & JEPs 421, 450/519, 474/490, 521", author: "Oracle & OpenJDK", year: 2025, note: "Compact Headers, Generational ZGC/Shenandoah and Cleaner." },
  ],
});

