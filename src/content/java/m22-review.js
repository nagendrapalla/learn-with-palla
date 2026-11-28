// Java course, Module 22 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m22-review",
  module: 22,
  title: "Module 22 review: Collections Framework Internals",
  intro:
    "Check that you can explain ArrayList growth and cache lines, HashMap hashing/treeification/resizing, LinkedHashMap LRU mechanics, TreeMap balancing, WeakHashMap reference traps and ConcurrentHashMap internals.",
  objectives: [
    "Summarise all four lessons of Module 22 from memory",
    "Build BucketSimulatorApp.java modeling power-of-two table growth, hash mixing and bin treeification",
    "Explain why Java 7 ConcurrentHashMap Segments evolved into Java 8 CAS + synchronized bins + ForwardingNode",
    "Score at least 12 out of 15 on the Module 22 assessment",
  ],
  ids: [
    "m22-arraylist-linkedlist-heap",
    "m22-hashmap-internals",
    "m22-linkedhashmap-treemap-weak",
    "m22-concurrenthashmap-internals",
  ],
  notes: [
    "ArrayList starts empty, initializes to 10, grows ~1.5x (old + (old >> 1)) and beats LinkedList via contiguous L1/L2 cache lines; PriorityQueue is a binary array heap.",
    "HashMap rounds capacities to 2^k, mixes h ^ (h >>> 16), treeifies bins > 8 once table.length >= 64, and splits buckets bitwise during resize.",
    "LinkedHashMap(accessOrder=true) drives O(1) LRU eviction; TreeMap balances Red-Black trees; IdentityHashMap uses ==; WeakHashMap drops GC-eligible keys.",
    "Java 8+ ConcurrentHashMap uses lock-free reads, CAS empty inserts, per-bin synchronized locks, ForwardingNode resize help and striped CounterCell[] sizes.",
  ],
  project: {
    short: "HashMap Bucket & Resize Inspector",
    block: {
      title: "BucketSimulatorApp.java",
      goal: "Write a clean inspector visualizing `HashMap` bit-mixing `(h ^ (h >>> 16))`, bucket slots `(cap - 1) & hash`, resize split (`loHead` vs `hiHead`), and treeification vs resize thresholds cleanly.",
      requirements: [
        "Implement `tableSizeFor`, `perturb`, `bucketSlot` and `resizes` matching OpenJDK bit logic",
        "Show which sample keys stay in `idx` vs jump to `idx + oldCap` when capacity doubles `16 -> 32`",
        "Verify `HashMap.newHashMap(100)` sizing and `TREEIFY` vs `RESIZE` decision for `binSize = 9`",
      ],
      steps: [
        "Implement `perturb(Object k)` and `slot(int hash, int cap)`.",
        "Simulate `16 -> 32` split across several integer/String keys cleanly.",
        "Print sorted bucket & decision summary.",
      ],
      starter: {
        filename: "BucketSimulatorApp.java",
        code: `public class BucketSimulatorApp {\n    public static void main(String[] args) {\n        // TODO: print HashMap perturb, bucket slots for 16 -> 32 resize, and treeify decision\n    }\n}\n`,
      },
      stretch: [
        "Track collision counts across 1,000 synthetic sequential vs poorly hashed keys.",
        "Print binary representations with `Integer.toBinaryString` padded to 6 bits.",
      ],
      solution: {
        filename: "BucketSimulatorApp.java",
        output: "tableSizeFor(10): 16\nresize 16->32 hash=21: 5 -> 21\nbin=9 at cap=16: RESIZE\nbin=9 at cap=64: TREEIFY",
        code: `public class BucketSimulatorApp {\n    static int tableSizeFor(int cap) {\n        int n = -1 >>> Integer.numberOfLeadingZeros(cap - 1);\n        return (n < 0) ? 1 : n + 1;\n    }\n    static int splitBucket(int hash, int oldCap) {\n        int oldIdx = (oldCap - 1) & hash;\n        return (hash & oldCap) == 0 ? oldIdx : oldIdx + oldCap;\n    }\n    static String thresholdRule(int binSize, int tableLen) {\n        if (binSize < 8) return "LIST";\n        return tableLen < 64 ? "RESIZE" : "TREEIFY";\n    }\n    public static void main(String[] args) {\n        System.out.println("tableSizeFor(10): " + tableSizeFor(10));\n        System.out.println("resize 16->32 hash=21: " + (15 & 21) + " -> " + splitBucket(21, 16));\n        System.out.println("bin=9 at cap=16: " + thresholdRule(9, 16));\n        System.out.println("bin=9 at cap=64: " + thresholdRule(9, 64));\n    }\n}`,
      },
      solutionNote:
        "Every HashMap resize reduces to checking one power-of-two bit (hash & oldCap) == 0.",
    },
  },
  real: {
    lead: "Two real-world production incidents trace directly to HashMap/ConcurrentHashMap internals: Java 7 HashMap infinite CPU loops and recursive computeIfAbsent deadlocks.",
    helps: [
      t("Thread-unsafe maps under race conditions corrupt structure", "In Java 7, concurrent HashMap resizes reversed singly-linked buckets into circular links so get() spun at 100% CPU forever!"),
      t("Even thread-safe ConcurrentHashMap locks bins during compute*", "Calling computeIfAbsent for another colliding key inside the mapping function throws IllegalStateException or deadlocks across threads."),
    ],
    title: "How HashMap concurrent resize froze servers (100% CPU) and how to use computeIfAbsent safely",
    text: "Classic pre-Java-8 `HashMap.transfer` inserted nodes at the **head** of new buckets while resizing. Two concurrent threads resizing an unsynchronized `HashMap` simultaneously could invert `e1.next = e2; e2.next = e1;` into a closed cycle—every future `.get(missingKey)` walked the loop infinitely pinning a CPU core! Java 8 moved to tail-preserving `lo`/`hi` chains, yet unsynchronized `HashMap` writes still drop entries and corrupt counts. Even on thread-safe `ConcurrentHashMap`, never recursively call `map.compute*`/`put` on the same map inside a `computeIfAbsent` lambda.",
    takeaway: "Use `ConcurrentHashMap` strictly for concurrent maps, and keep `compute*` lambdas strictly pure.",
    tryIt: [
      "Remember `HashMap.newHashMap(expectedCount)` (Java 19+) whenever you know size ahead of time to eliminate resize spikes altogether.",
    ],
  },
  quiz: [
    q("concept", "When calling `new ArrayList<>()` with no arguments, how much array space is allocated immediately vs on first `add(...)`?", [
      "Empty shared zero-length array on construction; Object[10] allocated lazily on first add().",
      "Object[16] immediately.",
      "Object[100] immediately.",
      "Allocates a LinkedList first.",
    ], 0, "Lazy empty-array sharing keeps unused ArrayList fields cheap."),
    q("concept", "By what factor does `ArrayList` grow when its backing array fills up (`old + (old >> 1)`)?", [
      "Approximately 1.5x (50% increase)",
      "2.0x (doubles every time)",
      "+10 fixed slots",
      "1.1x",
    ], 0, "1.5x growth balances memory slack vs array copy frequency."),
    q("concept", "Why does `ArrayList` generally beat `LinkedList` even in iteration and mid-list scenarios?", [
      "Contiguous element references hit CPU cache lines smoothly without per-element Node allocations and pointer-chasing cache misses.",
      "LinkedList uses Red-Black trees internally.",
      "ArrayList uses multiple threads automatically.",
      "LinkedList cannot store generics.",
    ], 0, "Hardware cache locality makes ArrayList and ArrayDeque the right defaults."),
    q("concept", "What happens when you iterate `PriorityQueue` (`for (Integer x : pq)`) expecting sorted ascending order?", [
      "You get raw binary-heap array order, NOT sorted order—poll() repeatedly to extract sorted priority order.",
      "PriorityQueue always iterates in exact ascending sorted order.",
      "It iterates in reverse descending order.",
      "Iterator throws UnsupportedOperationException.",
    ], 0, "Heaps maintain parent <= children rather than full array sorting."),
    q("concept", "Why does `HashMap.hash(key)` compute `(h = key.hashCode()) ^ (h >>> 16)`?", [
      "To mix upper 16 bits down into the lower bits used by power-of-two bucket mask (n - 1) & hash, reducing collisions.",
      "To encrypt the key against reflection.",
      "To make hashCode return strictly positive ints.",
      "To avoid calling equals().",
    ], 0, "Bitwise masking (n - 1) only looks at low bits unless high bits are XOR-folded downward."),
    q("concept", "When does a `HashMap` bin convert from a linked list into a Red-Black tree?", [
      "When bin length exceeds 8 (TREEIFY_THRESHOLD) AND table capacity is at least 64 (MIN_TREEIFY_CAPACITY); otherwise the table resizes first.",
      "As soon as 2 keys share a bucket.",
      "Only when capacity reaches 1,024.",
      "Never—HashMap always stays a linked list.",
    ], 0, "Below capacity 64, HashMap doubles the table instead of building tree nodes."),
    q("concept", "Which `LinkedHashMap` constructor enables automatic LRU (`accessOrder = true`) reordering on `get()` calls?", [
      "new LinkedHashMap<>(initialCapacity, 0.75f, true)",
      "new LinkedHashMap<>(initialCapacity)",
      "new LinkedHashMap<>(map)",
      "LinkedHashMap.newLRU()",
    ], 0, "The third boolean parameter true switches doubly-linked list ordering from insertion to access order."),
    q("concept", "How did **Java 8 `ConcurrentHashMap`** change locking compared to Java 7?", [
      "Replaced fixed Segment ReentrantLocks with CAS insertion on empty slots and synchronized(binHead) locking per single bucket node.",
      "Moved to a single global ReentrantLock.",
      "Removed thread safety from get().",
      "Made every value immutable.",
    ], 0, "Fine-grained bin-head locking scales naturally as the Node[] table grows."),

    qs("You pre-size `new HashMap<>(100)` intending to insert `100` entries with zero resizes.",
      "Why does `100` still trigger a resize before 100 entries finish? (Wait—100 rounds to 128, 128*0.75=96!)", [
        "100 rounds up to capacity 128, whose threshold is 128 * 0.75 = 96! Entries 97..100 force a resize to 256 (prefer HashMap.newHashMap(100) in Java 19+).",
        "HashMap ignores capacity parameters.",
        "Capacity 100 shrinks to 64.",
        "128 * 0.75 is 120.",
      ], 0, "Use HashMap.newHashMap(100) (Java 19+) to compute ceil(n / 0.75) automatically."),
    qs("A `WeakHashMap<Key, Value>` retains `10,000` entries long after external variables dropped references to `Key` because each `Value` stores a `Key owner` field.",
      "Why didn't GC evict those entries?", [
        "Strong references from Value -> Key prevent WeakReference keys from becoming weakly reachable while the Value resides inside the map!",
        "WeakHashMap only frees entries on JVM shutdown.",
        "WeakReference tracks Values rather than Keys.",
        "Garbage collection ignores HashMaps.",
      ], 0, "Never let Values hold strong cycles back to WeakHashMap Keys."),
    qs("A thread increments counters inside `ConcurrentHashMap` via `chm.computeIfAbsent(k1, k -> chm.put(k2, 1))`.",
      "What runtime bug occurs when `k1` and `k2` map to the same bin (or two threads cross lock bins)?", [
        "Throws IllegalStateException('Recursive update') on same bin, or risks deadlock across bins!",
        "ConcurrentHashMap converts into TreeMap silently.",
        "Lock automatically re-enters with zero risk across threads.",
        "Both keys merge.",
      ], 0, "Keep computeIfAbsent lambdas free of nested writes to the same ConcurrentHashMap."),
    qs("Two `String` objects `new String(\"x\")` and `new String(\"x\")` are inserted into an `IdentityHashMap`.",
      "What is `.size()`?", [
        "2 (because IdentityHashMap compares references with == rather than .equals()).",
        "1",
        "0",
        "Throws ClassCastException.",
      ], 0, "IdentityHashMap intentionally uses == and System.identityHashCode()."),

    q("advanced", "Why does `ConcurrentHashMap` use `baseCount` + striped `CounterCell[]` (like `LongAdder`) rather than one shared `AtomicLong` for size tracking?", [
      "Updating a single AtomicLong CAS loop under high multi-core write contention bottlenecks cache coherency; striping updates across CounterCell[] avoids CAS storms.",
      "AtomicLong only counts to 32 bits.",
      "CounterCell[] makes size() exact zero-drift during concurrent puts.",
      "JVM forbids AtomicLong inside java.util.concurrent.",
    ], 0, "Striped counters scale write throughput proportionally to CPU cores cleanly."),
    q("advanced", "How does `ConcurrentHashMap` resize an enormous table without pausing all writers on one single lock?", [
      "A ForwardingNode marks migrated buckets, letting any arriving writer/reader help migrate remaining stride chunks cooperatively across threads.",
      "It stops the whole JVM via a safepoint.",
      "It drops old entries asynchronously.",
      "It splits into two separate HashMaps permanently.",
    ], 0, "Cooperative multi-threaded transfer splits resizing work cleanly across active threads."),
    q("advanced", "During `HashMap` power-of-two resize from `oldCap = 32` to `newCap = 64`, given `node.hash = 45` (`0b101101`), where does the node move?", [
      "Old index 13 + 32 = new index 45, because (45 & 32) != 0!",
      "Stays at index 13.",
      "Jumps to index 63.",
      "Re-invokes hashCode().",
    ], 0, "Checking bit (hash & oldCap) determines lo (same slot) vs hi (slot + oldCap) in O(1)."),
  ],
  takeaways: [
    "Understanding growth factors, CPU cache lines, bit-masked buckets, treeification thresholds and CAS bin locks guides every collection performance choice in Level 3.",
  ],
  next: {
    id: "m22-interview",
    label: "Next: Module 22 interview questions",
    connection: "Practise explaining HashMap 8/64 rules, Java 7 resize bugs, LRU cache eviction and ConcurrentHashMap internals cleanly.",
  },
  references: [
    { title: "OpenJDK java.util & java.util.concurrent Source Internals", author: "OpenJDK", year: 2024, note: "ArrayList, HashMap, LinkedHashMap, TreeMap and ConcurrentHashMap." },
  ],
});

