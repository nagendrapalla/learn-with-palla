// Java course, Module 28, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m28-interview",
  module: 28,
  title: "Module 28 interview questions",
  about: "TLABs, Compressed OOPs, GC Roots & STW Safepoints, G1 vs ZGC vs Shenandoah, Cleaner vs finalize() & OOM triage",
  basic: [
    a("Why doesn't Java's `new Object()` crawl even when 16 threads allocate millions of small objects per second?", "basic", [
      "Each thread reserves a private contiguous chunk of Young Eden called a **TLAB** (Thread-Local Allocation Buffer). Allocation requires no global locks—just checking bounds and advancing a local `top` pointer (`bump-the-pointer`).",
    ]),
    a("Name the four Reference strengths in `java.lang.ref` and when each collects.", "basic", [
      "**Strong** (never collected while reachable) -> **SoftReference** (cleared cleanly only under low-memory / OOM pressure; legacy caches) -> **WeakReference** (reclaimed at the very next GC cycle; `WeakHashMap` keys/metadata) -> **PhantomReference / `Cleaner`** (`get()` always `null`, enqueued strictly *after* object becomes unreachable for safe off-heap resource cleanup).",
    ]),
    a("Why was `Object.finalize()` deprecated for removal (Java 18 JEP 421) in favor of `Cleaner`?", "basic", [
      "`finalize()` added steep two-cycle GC overhead, ran arbitrarily on a single low-priority `Finalizer` thread (easy to stall to OOM), and could accidentally **resurrect** half-dead objects (`CACHE.add(this)`). `AutoCloseable` + `java.lang.ref.Cleaner` (with a `static` `Runnable` state that never captures `this`) guarantees no resurrection and isolated cleanup.",
    ]),
  ],
  intermediate: [
    a("Why is `-Xmx31g` faster/denser than `-Xmx33g` in HotSpot?", "intermediate", [
      "HotSpot aligns heap objects to 8 bytes (bottom 3 address bits are always `0`), letting **Compressed OOPs** pack object references cleanly into 32-bit fields up to `2^32 * 8 = 32 GB` (`~31 GB` headroom). Past ~32 GB, pointers expand back to 64 bits and headers from 12B to 16B—reducing usable live-object capacity until ~48 GB!",
    ]),
    a("Compare **G1 GC** (default) vs **Parallel GC** vs **Generational ZGC** vs **Shenandoah**.", "intermediate", [
      "**Parallel GC** maximizes batch throughput using multi-threaded STW pauses. **G1** divides heap into regions collecting young + highest-garbage old regions incrementally to honor configurable pause goals (`~200ms`). **ZGC** (Generational default Java 23, sole ZGC Java 24) and **Shenandoah** relocate live objects concurrently using barriers/pointers for **sub-millisecond pauses** even on large heaps.",
    ]),
    a("Explain G1's **Humongous** allocation issue.", "intermediate", [
      "Any allocation larger than or equal to **50% of one G1 region size** cannot fit normal Eden TLABs cleanly—it allocates directly as Humongous regions inside Old Generation. Frequent huge temporary `byte[]` buffers fragment humongous regions; pool buffers cleanly or raise `-XX:G1HeapRegionSize`.",
    ]),
  ],
  advanced: [
    a("What distinguishes a **`java.lang.OutOfMemoryError: Java heap space`**, **`Metaspace`**, and **`GC overhead limit exceeded`**?", "advanced", [
      "`Java heap space` means retained/live objects exceed `-Xmx`. `GC overhead limit exceeded` means collectors spent >98% CPU freeing <2% heap repeatedly (`Parallel` GC thrashing). `Metaspace` means native class metadata overflowed—most often a hot-redeploy/proxy **`ClassLoader` leak** holding old `Class<?>` definitions in RAM.",
    ]),
    a("How do **Tri-Color Marking**, **Write Barriers / Card Tables** and **Safepoints** keep concurrent GC accurate?", "advanced", [
      "Concurrent GCs trace live graphs across White (unvisited), Grey (children pending) and Black (all children scanned) sets. Because running app threads mutate object pointers concurrently, GC **write barriers** (G1 SATB/card tables) or **load barriers** (ZGC colored pointers) catch hidden pointer rewires, while **Safepoints** synchronize mutator thread register/stack root maps cleanly.",
    ], code(`public class HeaderMath {\n    public static int size(int header, int fields) { return (header + fields + 7) & ~7; }\n    public static void main(String[] args) {\n        System.out.println("std=" + size(12, 8) + " compact=" + size(8, 8));\n    }\n}`, "std=24 compact=16", { filename: "HeaderMath.java" })),
  ],
  takeaways: [
    "Know both allocation physics (TLABs, alignment, 32 GB Compressed OOP cliff, Java 25 Compact Headers) and collector architectures (G1 vs ZGC vs Shenandoah) to tune HotSpot accurately.",
  ],
  next: {
    id: "m29-overview",
    label: "Next: Module 29 — Diagnostics, Profiling & Performance Engineering",
    connection: "Move from JVM internals to live production forensics with jps, jstat, jstack, jmap, jcmd, JFR, JMC and microbenchmark discipline.",
  },
  references: [
    { title: "HotSpot Garbage Collection Tuning Guide & OpenJDK JEPs 450/519, 474/490", author: "Oracle & OpenJDK", year: 2025, note: "Object headers, Compressed OOPs, Cleaner and modern collectors." },
  ],
});

