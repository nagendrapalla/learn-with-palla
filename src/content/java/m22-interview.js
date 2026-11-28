// Java course, Module 22, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m22-interview",
  module: 22,
  title: "Module 22 interview questions",
  about: "ArrayList vs LinkedList cache lines, HashMap treeification/resizing, LRU LinkedHashMap and ConcurrentHashMap",
  basic: [
    a("Why does `ArrayList` outperform `LinkedList` in most workloads, even when frequent insertions occur?", "basic", [
      "`ArrayList` packs object references contiguously in memory, hitting CPU L1/L2 cache lines smoothly via hardware prefetching. `LinkedList` allocates a separate ~24–32 byte `Node` wrapper per item scattered across heap memory, turning linear traversal into pointer-chasing cache misses.",
    ]),
    a("Why do `HashMap` capacities always round up to powers of two (`16, 32, 64, ...`)?", "basic", [
      "Power-of-two length `n` lets `HashMap` compute bucket slots with fast bitwise `(n - 1) & hash` instead of slower modulo `%`, AND lets resizing move entries simply by checking the single high bit `(hash & oldCap) == 0` (stays at `idx` vs jumps to `idx + oldCap`) without calling `hashCode()` again.",
    ]),
    a("Why doesn't `ConcurrentHashMap` allow `null` keys or `null` values when `HashMap` does?", "basic", [
      "If `chm.get(k)` returned `null` concurrently, callers could never tell whether the key was absent OR mapped to `null` (calling `containsKey` right after introduces a check-then-act race condition as another thread modifies the map).",
    ]),
  ],
  intermediate: [
    a("Walk through the exact `HashMap.put(k, v)` steps internally in Java 8+.", "intermediate", [
      "1) Compute perturbed hash `(h = key.hashCode()) ^ (h >>> 16)` (or `0` for `null`). 2) Lazily allocate `Node[16]` on first put. 3) Compute bucket `idx = (n - 1) & hash`. 4) If empty, insert `Node`. 5) Else scan list/Red-Black tree: overwrite existing matching key (`==` or `.equals`), or append new node. 6) If list length reaches `TREEIFY_THRESHOLD` (8), either resize if `n < 64` or convert bucket into Red-Black `TreeNode`s if `n >= 64`. 7) Increment `modCount` and resize (`2x`) if `++size > threshold`.",
    ]),
    a("How did Java 8 fix the infamous Java 7 `HashMap` infinite-CPU-loop bug, and is Java 8 `HashMap` now thread-safe?", "intermediate", [
      "Java 7 inserted nodes at bucket **head** during resize, so two concurrent threads reversing pointers could create a circular `Node` cycle causing infinite `get()` CPU hangs. Java 8 splits into order-preserving `lo`/`hi` tail lists eliminating cycles—yet `HashMap` is STILL **not thread-safe** (concurrent `put`s overwrite slots, corrupt `size`, and drop entries); always use `ConcurrentHashMap` across threads.",
    ]),
    a("How do you implement an O(1) LRU cache with `LinkedHashMap`, and what must you add if multiple threads share it?", "intermediate", [
      "Pass `accessOrder = true` (`new LinkedHashMap<>(cap, 0.75f, true)`) and override `removeEldestEntry(e) -> size() > maxCap`. Because even `get()` updates internal linked pointers in `accessOrder=true` mode, external synchronization (`Collections.synchronizedMap` or a lock) is mandatory if accessed concurrently!",
    ], code(`import java.util.*;\npublic class QuickLru {\n    public static void main(String[] args) {\n        Map<String, Integer> m = new LinkedHashMap<>(4, 0.75f, true) {\n            protected boolean removeEldestEntry(Map.Entry<String, Integer> e) { return size() > 2; }\n        };\n        m.put("a", 1); m.put("b", 2); m.get("a"); m.put("c", 3);\n        System.out.println(m.keySet());\n    }\n}`, "[a, c]", { filename: "QuickLru.java" })),
  ],
  advanced: [
    a("Compare Java 7 vs Java 8+ `ConcurrentHashMap` architecture (`Segment` vs CAS + `synchronized` + `CounterCell[]`).", "advanced", [
      "Java 7 partitioned the map into fixed `Segment` locks (default concurrency level 16). Java 8+ uses a flat `volatile Node[]` table: `get()` runs completely lock-free via `volatile` node fields, empty-bin inserts use hardware **CAS**, occupied-bin updates `synchronized(binHead)` lock only that single bucket head, `ForwardingNode` enables cooperative multi-threaded resizing, and `CounterCell[]` (`LongAdder`-style striping) tracks size without a contended atomic counter.",
    ]),
    a("Why can `ConcurrentHashMap.computeIfAbsent(k1, ...)` throw `IllegalStateException(\"Recursive update\")` or deadlock?", "advanced", [
      "`computeIfAbsent` acquires `synchronized` lock on `k1`'s bin head while executing the mapping lambda. If the lambda inserts/modifies another key landing in the same bin, Java rejects the recursion (`IllegalStateException`); if two threads invert bin locks via nested updates (`A -> B` and `B -> A`), deadlock can occur!",
    ]),
  ],
  takeaways: [
    "Master array growth, bit-masked buckets, 8/64 treeification, `accessOrder` LRU, `WeakHashMap` reference graphs, and `ConcurrentHashMap` CAS + bin-head design.",
  ],
  next: {
    id: "m23-overview",
    label: "Next: Module 23 — Multithreading Fundamentals, Synchronization & Locks",
    connection: "Move from concurrent data structures into OS threads, lifecycles, race conditions, deadlocks, monitors, ReentrantLock and Atomics.",
  },
  references: [
    { title: "OpenJDK Collections Source Internals", author: "OpenJDK", year: 2024, note: "ArrayList, HashMap, LinkedHashMap, ConcurrentHashMap and LongAdder." },
  ],
});

