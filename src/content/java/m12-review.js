// Java course, Module 12 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m12-review",
  module: 12,
  title: "Module 12 review: collections, maps and word frequency ranker",
  intro:
    "Check that you can choose the best Collection or Map for ordering, uniqueness and time complexity, avoid ConcurrentModificationException and mutable-key bugs, and sort safely with Comparators.",
  objectives: [
    "Summarise all six lessons of Module 12 from memory",
    "Build TopWordsApp.java using HashMap.merge and Comparator chaining",
    "Explain how HashMap mutable keys break lookup contracts silently",
    "Score at least 12 out of 15 on the Module 12 assessment",
  ],
  ids: [
    "m12-hierarchy-and-iterators",
    "m12-lists",
    "m12-sets",
    "m12-queues-deques",
    "m12-maps",
    "m12-contracts-unmodifiable",
  ],
  notes: [
    "Collection extends Iterable while Map sits separate; remove safely via Iterator.remove(), and use Java 21 Sequenced collections.",
    "ArrayList beats LinkedList in cache locality and O(1) random access; use ArrayDeque instead of Stack/Vector.",
    "HashSet (O(1)), LinkedHashSet (insertion), TreeSet (sorted, no null), EnumSet (bitwise flags).",
    "Prefer offer/poll/peek on Queue/Deque; drain PriorityQueue via poll(), not for-each.",
    "HashMap allows 1 null key, TreeMap/EnumMap allow none; group via computeIfAbsent and count via merge.",
    "List.copyOf snapshots vs live views; never mutate HashMap keys or subtract ints in Comparators.",
  ],
  project: {
    short: "Top Word Frequency Ranker",
    block: {
      title: "TopWordsApp.java",
      goal: "Read lines of words via `Scanner` until `done`, count lowercased word frequencies with `HashMap.merge`, sort entries by count descending then alphabetically, and print every word and count.",
      requirements: [
        "Split each line cleanly into lowercase words and skip blanks",
        "Accumulate counts using `map.merge(word, 1, Integer::sum)`",
        "Sort `new ArrayList<>(counts.entrySet())` using `Map.Entry.comparingByValue(Comparator.reverseOrder()).thenComparing(Map.Entry.comparingByKey())`",
        "Print each `<word>: <count>` entry cleanly",
      ],
      steps: [
        "Build `Map<String, Integer> counts = new HashMap<>();`.",
        "Loop `Scanner` lines until `done`, tokenizing `line.toLowerCase().split(\"\\\\s+\")`.",
        "Sort `List<Map.Entry<String, Integer>>` with reversed value comparator + key tiebreaker.",
      ],
      starter: {
        filename: "TopWordsApp.java",
        code: `import java.util.*;\n\npublic class TopWordsApp {\n    public static void main(String[] args) {\n        // TODO: count word frequencies with merge and sort descending by frequency, then alpha\n    }\n}\n`,
      },
      stretch: [
        "Strip punctuation cleanly from tokens before counting.",
        "Print only the top `N` words using `Math.min(limit, entries.size())`.",
      ],
      solution: {
        filename: "TopWordsApp.java",
        stdin: "Java core java\ncode java streams core\ndone\n",
        output: "java: 3\ncore: 2\ncode: 1\nstreams: 1",
        code: `import java.util.*;\n\npublic class TopWordsApp {\n    public static void main(String[] args) {\n        Map<String, Integer> counts = new HashMap<>();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("done")) break;\n                if (line.isEmpty()) continue;\n                for (String token : line.toLowerCase().split("\\\\s+")) {\n                    counts.merge(token, 1, Integer::sum);\n                }\n            }\n        }\n        List<Map.Entry<String, Integer>> ranked = new ArrayList<>(counts.entrySet());\n        ranked.sort(Map.Entry.<String, Integer>comparingByValue(Comparator.reverseOrder())\n                .thenComparing(Map.Entry.comparingByKey()));\n        for (var entry : ranked) {\n            System.out.println(entry.getKey() + ": " + entry.getValue());\n        }\n    }\n}`,
      },
      solutionNote:
        "Map.Entry.comparingByValue and comparingByKey compose cleanly with zero subtraction-overflow traps.",
    },
  },
  real: {
    lead: "In real services, unmodifiable views vs snapshots and mutable map keys are common sources of hard-to-reproduce bugs.",
    helps: [
      t("Make keys immutable", "Java Strings and records make safe Map/Set keys because their hashCode cannot shift after insertion."),
      t("Keep collections defensive at API boundaries", "Returning List.copyOf(...) prevents callers from mutating internal service lists or seeing unexpected partial edits."),
    ],
    title: "Why Effective Java recommends EnumSet, ArrayDeque and List.copyOf over legacy collections",
    text: "Across *Effective Java* (Items 37, 50, 64), Joshua Bloch emphasizes three rules embodied in modern JDK designs: replace `int` bit-flags with `EnumSet`, replace `LinkedList` and `Stack` with `ArrayDeque` and `ArrayList`, and expose unmodifiable snapshots (`List.copyOf`) instead of handing out raw internal collections. Additionally, Java 21's JEP 431 added `SequencedCollection`/`Set`/`Map` specifically because missing first/last/reverse contracts forced ad-hoc loops across real codebases.",
    takeaway: "Use immutable keys, `List.copyOf`/`Map.copyOf` snapshots at boundaries, and `ArrayList` / `ArrayDeque` / `HashMap` / `EnumSet` by default.",
    tryIt: [
      "Test `List.copyOf(List.of(\"a\", \"b\"))` in JShell and verify calling `copy == orig` returns `true` (no extra copy when input is already unmodifiable!).",
    ],
  },
  quiz: [
    q("concept", "Does `java.util.Map` extend `java.util.Collection`?", [
      "No; Map is its own separate root interface for key-value pairs.",
      "Yes, Map extends Collection<Entry>.",
      "Yes, Map extends Set.",
      "Only TreeMap extends Collection.",
    ], 0, "Collection represents single-element containers extending Iterable, whereas Map stores key-value associations."),
    q("concept", "Which `Set` preserves insertion order while keeping $O(1)$ average lookup?", [
      "LinkedHashSet",
      "HashSet",
      "TreeSet",
      "EnumSet",
    ], 0, "LinkedHashSet pairs hash-table speed with a doubly-linked insertion order chain."),
    q("concept", "Which class is recommended in modern Java for implementing a fast LIFO stack?", [
      "ArrayDeque (using push/pop/peek)",
      "java.util.Stack",
      "LinkedList",
      "Vector",
    ], 0, "ArrayDeque has zero Stack/Vector synchronization overhead and no per-node LinkedList overhead."),
    q("concept", "What does `PriorityQueue.iterator()` guarantee about traversal order?", [
      "Nothing—for-each traverses internal heap storage, NOT sorted priority order; drain with poll().",
      "Strict ascending order.",
      "Strict insertion order.",
      "Strict descending order.",
    ], 0, "Only repeated poll() extracts elements in priority order."),
    q("concept", "Which Map implementations forbid `null` keys?", [
      "TreeMap, EnumMap, and Map.of(...) unmodifiable maps",
      "HashMap and LinkedHashMap",
      "HashMap only",
      "None; every Map permits one null key",
    ], 0, "HashMap and LinkedHashMap allow one null key; TreeMap, EnumMap and Map.of reject null keys with NPE."),
    q("concept", "Which `List` call deletes an element safely by **value** on a `List<Integer>`?", [
      "list.remove(Integer.valueOf(5))",
      "list.remove(5)",
      "list.delete(5)",
      "list.poll(5)",
    ], 0, "list.remove(int) treats 5 as an index; passing Integer selects remove(Object)."),
    q("concept", "What does `List.copyOf(src)` return compared to `Collections.unmodifiableList(src)`?", [
      "An independent unmodifiable snapshot unaffected by later edits to src (unlike unmodifiableList, which is a live view).",
      "A mutable ArrayList copy.",
      "A sorted TreeSet.",
      "An identical live wrapper allowing null elements.",
    ], 0, "List.copyOf snapshots non-null elements cleanly; unmodifiableList stays backed by src."),

    qs("Inside `for (String s : list)`, your code calls `list.remove(s)` when a match occurs.",
      "What happens at runtime?", [
        "ConcurrentModificationException (fail-fast iterator detects modCount mismatch).",
        "s is removed cleanly.",
        "Only happens in multi-threaded apps.",
        "NullPointerException.",
      ], 0, "Use an explicit Iterator's it.remove() or list.removeIf(...) when removing during iteration."),
    qs("You sort `List<Integer>` with `(a, b) -> a - b` and pass `Integer.MIN_VALUE` and `10`.",
      "What goes wrong?", [
        "Integer.MIN_VALUE - 10 overflows positive, inverting comparison sign and sorting wrongly; use Integer.compare(a, b).",
        "Subtraction throws ArithmeticException.",
        "Java prevents negative numbers in sort.",
        "Works identically to Integer.compare.",
      ], 0, "Never subtract ints in Comparators; use Integer.compare or Comparator.comparingInt."),
    qs("A `TreeSet<String>` uses `String.CASE_INSENSITIVE_ORDER`. You add `\"Java\"`, then `\"java\"`.",
      "What is `set.size()` afterward?", [
        "1, because TreeSet treats compare(...) == 0 as equal and ignores the duplicate.",
        "2",
        "Throws ClassCastException",
        "0",
      ], 0, "Sorted sets/maps define duplicate keys via Comparator returning 0."),
    qs("You store a mutable `User` object inside a `HashSet`, then modify `user.email` which participates in `User.hashCode()`.",
      "What happens when you call `set.contains(user)` afterward?", [
        "false, because HashSet hashes the new email into a different bucket than where user sits.",
        "true, because == still matches.",
        "HashSet automatically re-hashes user when fields mutate.",
        "Throws ConcurrentModificationException.",
      ], 0, "Never mutate hashCode-relevant fields on objects while stored inside HashMap/HashSet."),
    qs("You call `map.putIfAbsent(\"group\", new ArrayList<>()).add(\"Sam\")` when `\"group\"` is missing.",
      "Why does this throw `NullPointerException`?", [
        "putIfAbsent returns the PREVIOUS mapped value (null when absent), whereas computeIfAbsent returns the new value.",
        "putIfAbsent forbids ArrayList values.",
        "\"Sam\" cannot be added inside a chain.",
        "HashMap rejects String keys.",
      ], 0, "Use computeIfAbsent(k, key -> new ArrayList<>()).add(...) for multimap insertion."),

    q("advanced", "How does `new LinkedHashMap<>(16, 0.75f, true)` support building an LRU cache?", [
      "accessOrder=true moves every accessed (get/put) entry to the tail, keeping least-recently-used entries at the front.",
      "It automatically removes items after 60 seconds.",
      "It sorts keys alphabetically.",
      "It locks reads across threads.",
    ], 0, "Access ordering puts LRU entries at the head (overriding removeEldestEntry optionally evicts automatically)."),
    q("advanced", "Why does Java 21's `SequencedCollection.reversed()` NOT allocate an $O(n)$ copied array/list?", [
      "reversed() returns a lightweight reverse-ordered view backed by the original SequencedCollection.",
      "It uses System.arraycopy backwards.",
      "It only supports immutable lists.",
      "It mutates the original collection permanently.",
    ], 0, "reversed() gives O(1) view construction backed by the underlying collection."),
    q("advanced", "Why is `EnumSet` vastly faster and smaller than `HashSet<MyEnum>`?", [
      "EnumSet represents membership as bits inside a single 64-bit long (RegularEnumSet) or long[], avoiding node/entry objects and hashing.",
      "EnumSet skips equals checks at compile time only.",
      "EnumSet caches every enum subset globally.",
      "HashSet stores Strings instead of enum references.",
    ], 0, "Up to 64 enum constants fit inside a single primitive long bitmask."),
  ],
  takeaways: [
    "Choose the right collection for order/complexity (`ArrayList`, `ArrayDeque`, `LinkedHashSet`, `EnumSet`, `HashMap`, `TreeMap`).",
    "Use `Iterator.remove()`, `List.copyOf`, `merge`, `computeIfAbsent`, `Integer.compare` and immutable map keys.",
  ],
  next: {
    id: "m12-interview",
    label: "Next: Module 12 interview questions",
    connection: "Practise explaining ArrayList vs LinkedList, ConcurrentModificationException, HashMap vs TreeMap and Comparator traps.",
  },
  references: [
    { title: "JEP 431: Sequenced Collections & Collections Overview", author: "OpenJDK / Oracle", year: 2024, note: "Collections hierarchy, fail-fast iterators and Sequenced interfaces." },
  ],
});

