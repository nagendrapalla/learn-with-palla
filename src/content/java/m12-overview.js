// Java course, Module 12 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m12-overview",
  module: 12,
  title: "Module 12: Collections Framework — Lists, Sets, Queues and Maps",
  subtitle: "Iterable, SequencedCollection, List, Set, Queue, Deque, Map, equals/hashCode and Comparator",
  intro:
    "Plain arrays have fixed length and zero built-in deduplication or key lookup. Java's Collections Framework gives you battle-tested data structures—lists, sets, queues, deques, and maps—plus Java 21's unified SequencedCollection interfaces and clean sorting contracts.",
  objectives: [
    "Navigate Iterable -> Collection -> List/Set/Queue/Deque vs Map and Java 21 Sequenced interfaces",
    "Choose ArrayList vs LinkedList, HashSet vs LinkedHashSet vs TreeSet vs EnumSet, and ArrayDeque vs PriorityQueue",
    "Use HashMap, LinkedHashMap, TreeMap, EnumMap, computeIfAbsent and merge cleanly",
    "Prevent fail-fast ConcurrentModificationException and mutable-key hashCode traps",
    "Distinguish unmodifiable factories (List.of/copyOf) from views and compose Comparators safely",
  ],
  fits:
    "Module 11 explained generics; Module 12 puts generic collections at the center of everyday Core Java engineering before Modules 13–14 add Lambdas and Streams on top.",
  before: ["m11-review"],
  beforeNotes: ["Understanding <E>, <K, V>, and PECS wildcards from Module 11 makes every Collection signature clear."],
  ids: [
    "m12-hierarchy-and-iterators",
    "m12-lists",
    "m12-sets",
    "m12-queues-deques",
    "m12-maps",
    "m12-contracts-unmodifiable",
    "m12-review",
    "m12-interview",
  ],
  notes: [
    "Collection vs Map hierarchy, fail-fast Iterators, and Java 21 SequencedCollection/Set/Map.",
    "ArrayList vs LinkedList, and why legacy Vector/Stack are replaced.",
    "HashSet, LinkedHashSet, TreeSet/NavigableSet and high-speed EnumSet.",
    "Queue vs Deque contracts, ArrayDeque stacks/queues and min-heap PriorityQueue.",
    "HashMap null rules, LinkedHashMap insertion/access order, TreeMap, EnumMap, computeIfAbsent & merge.",
    "List.of vs copyOf vs unmodifiableList, Collections helpers, equals/hashCode and Comparable vs Comparator.",
    "A recap, WordFrequencyApp mini project, mutable-key trap case and a 15-question quiz.",
    "Interview questions on ArrayList vs LinkedList, ConcurrentModificationException, HashMap vs TreeMap and Comparator.",
  ],
  aside: [
    "Implementation internals come in Module 22",
    "Module 12 teaches how to pick and use each collection correctly; Module 22 in Level 3 opens the source code to examine HashMap treeification, ArrayList growth and ConcurrentHashMap internals.",
  ],
  takeaways: [
    "Module 12 has six lessons, a review with mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 12 practice pack.",
  ],
  next: {
    id: "m12-hierarchy-and-iterators",
    connection: "Start with the big picture: Iterable, Collection vs Map, fail-fast Iterators and Java 21 Sequenced collections.",
  },
});

