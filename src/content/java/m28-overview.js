// Java course, Module 28 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m28-overview",
  module: 28,
  title: "Module 28: Memory Management, Garbage Collection and JVM Tuning",
  subtitle: "TLAB allocation, Compressed OOPs & Compact Headers, GC roots, Reference types, G1/ZGC/Shenandoah & leaks",
  intro:
    "Java allocates objects almost faster than C's malloc thanks to Thread-Local Allocation Buffers (TLABs) in Eden, then reclaims unreachable graphs automatically without manual free(). Picking and tuning G1, ZGC or Shenandoah—and spotting slow Java memory leaks—turns guesswork into engineering.",
  objectives: [
    "Trace fast pointer-bump TLAB allocation, 64-bit Mark/Klass object headers, Compressed OOPs and Compact Object Headers (JEP 450/519)",
    "Distinguish reachability (GC Roots, tri-color marking, safepoints, card-table/load barriers) from naive reference counting",
    "Choose SoftReference, WeakReference, PhantomReference + Cleaner (never finalize()!) deliberately",
    "Compare Serial, Parallel, G1, ZGC (Generational), Shenandoah and Epsilon GCs, diagnose OOM types and tune essential heap/GC flags",
  ],
  fits:
    "Module 27 mapped JVM Runtime Data Areas and Escape Analysis; Module 28 dives inside the Java Heap and Garbage Collectors before Module 29 introduces jcmd, JFR and profiling workflows.",
  before: ["m27-review"],
  beforeNotes: ["Remember Heap (objects) vs Metaspace (native class metadata) vs Direct off-heap buffers from Module 27."],
  ids: [
    "m28-object-layout-and-tlab",
    "m28-gc-roots-and-barriers",
    "m28-references-and-cleaner",
    "m28-collectors-g1-zgc-shenandoah",
    "m28-leaks-oom-and-tuning",
    "m28-review",
    "m28-interview",
  ],
  notes: [
    "Object headers (Mark Word + Klass Word), 8-byte alignment, Compressed OOPs (32 GB limit), Compact Object Headers (Java 24/25) and TLABs.",
    "Why reference counting misses cycles, GC Roots, Weak Generational Hypothesis, tri-color marking, safepoints and write/load barriers.",
    "Strong vs Soft vs Weak vs PhantomReference, ReferenceQueue cleanup, java.lang.ref.Cleaner and why finalize() is deprecated for removal.",
    "Serial, Parallel, G1 (regions/humongous/mixed), Generational ZGC (colored pointers/sub-ms), Shenandoah (Brooks pointers) and Epsilon.",
    "Real Java memory leaks (unbounded caches, listeners, static collections), all OOM messages and essential -Xms/-Xmx/-Xss/-Xlog:gc* flags.",
    "A recap, CleanerResourceApp mini project, unclosed leak & Humongous G1 allocation case and a 15-question quiz.",
    "Interview questions on GC Roots, STW vs concurrent marking, G1 vs ZGC, Phantom/Cleaner vs finalize, Compressed OOPs and OOM diagnosis.",
  ],
  aside: [
    "Keep heap below ~32 GB when tuning single JVMs cleanly!",
    "With heaps `< 32 GB`, HotSpot enables **Compressed OOPs** (`-XX:+UseCompressedOops`), encoding 8-byte-aligned object references cleanly into 32-bit slots rather than 64-bit pointers—cutting memory overhead up to 30%!",
  ],
  takeaways: [
    "Module 28 has five comprehensive lessons, a review with mini project and quiz, and an interview page.",
    "Tested Cleaner, WeakReference, object-alignment and GC-tuning helpers compile into the Module 28 practice pack.",
  ],
  next: {
    id: "m28-object-layout-and-tlab",
    connection: "Start with what an object actually looks like in HotSpot RAM: headers, padding, Compressed OOPs and TLAB pointer-bumping.",
  },
});
