// Java course, Module 22 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m22-overview",
  module: 22,
  title: "Module 22: Collections Framework Internals",
  subtitle: "ArrayList growth & cache locality, HashMap treeification/resizing, LinkedHashMap/TreeMap and ConcurrentHashMap internals",
  intro:
    "Welcome to Level 3: Advanced Java. Using ArrayList or HashMap takes a minute, yet diagnosing CPU cache misses, hash-flooding DoS, LinkedHashMap LRU eviction, WeakHashMap leaks and ConcurrentHashMap bin locking requires knowing the data structures underneath.",
  objectives: [
    "Trace ArrayList 1.5x resizing and CPU cache locality vs LinkedList node pointer chasing",
    "Walk HashMap (h ^ (h >>> 16)), power-of-two masking, Java 8 treeification (8/64) and lock-free read loops",
    "Understand LinkedHashMap accessOrder LRU maps, TreeMap Red-Black balancing, PriorityQueue heaps, IdentityHashMap and WeakHashMap",
    "Compare Java 7 Segment locking vs Java 8+ ConcurrentHashMap CAS node insertion, synchronized bin heads, ForwardingNode and CounterCell[]",
  ],
  fits:
    "Module 12 taught how to pick List/Set/Queue/Map; Module 22 pops the hood on OpenJDK's exact array, tree, bucket and concurrent striping designs before Multithreading (m23) and JMM (m24).",
  before: ["m12-review"],
  beforeNotes: ["Make sure HashMap/equals/hashCode contracts from Module 12 are fresh before inspecting hash tables and CAS nodes."],
  ids: [
    "m22-arraylist-linkedlist-heap",
    "m22-hashmap-internals",
    "m22-linkedhashmap-treemap-weak",
    "m22-concurrenthashmap-internals",
    "m22-review",
    "m22-interview",
  ],
  notes: [
    "ArrayList capacity/1.5x Arrays.copyOf growth, fail-fast modCount, CPU cache lines vs LinkedList nodes, and PriorityQueue binary heaps.",
    "HashMap table length (power of 2), hash perturbation, bucket linked lists -> Red-Black trees (8 & 64), and power-of-two resize splitting.",
    "LinkedHashMap doubly-linked buckets & accessOrder LRU, TreeMap Red-Black invariants, IdentityHashMap linear probing and WeakHashMap pitfalls.",
    "ConcurrentHashMap Java 7 Segments vs Java 8+ CAS + per-bin synchronized, ForwardingNode resizing and LongAdder-style CounterCell[].",
    "A recap, MiniLruTableApp project, computeIfAbsent recursive deadlock case and a 15-question quiz.",
    "Interview questions on HashMap 8/64 thresholds, HashMap thread infinite loop in Java 7, WeakHashMap keys and ConcurrentHashMap sizing.",
  ],
  aside: [
    "Why power-of-two sizes make resize cheap",
    "When `HashMap` doubles capacity from `n` to `2n`, every entry stays at index `idx` OR jumps by `+n`—determined solely by checking a single bit `(hash & oldCap) == 0` without re-hashing!",
  ],
  takeaways: [
    "Module 22 has four deep-dive lessons, a review with mini project and quiz, and an interview page.",
    "Tested hash-index, heap and LRU utilities compile into the Module 22 practice pack.",
  ],
  next: {
    id: "m22-arraylist-linkedlist-heap",
    connection: "Start with ArrayList 1.5x growth, fail-fast modCount, cache locality vs LinkedList and PriorityQueue heaps.",
  },
});

