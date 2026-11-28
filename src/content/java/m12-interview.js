// Java course, Module 12, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m12-interview",
  module: 12,
  title: "Module 12 interview questions",
  about: "Lists, Sets, Queues, Maps, SequencedCollection, fail-fast iterators and Comparators",
  basic: [
    a("Why does `Map` not extend `Collection`?", "basic", [
      "`Collection<E>` models single-element containers (`List`, `Set`, `Queue`) supporting `add(E)` and `Iterable<E>`. `Map<K, V>` maps keys to values (`put(K, V)`), so its view projections come via `keySet()`, `values()`, and `entrySet()` instead.",
    ]),
    a("When would you ever choose `LinkedList` over `ArrayList`?", "basic", [
      "Almost never in modern Java. `ArrayList` offers $O(1)$ indexed access and contiguous CPU cache locality, whereas `LinkedList` allocates a `Node` wrapper per element and traverses in $O(n)$. For queue/deque head-tail operations, `ArrayDeque` outperforms `LinkedList` cleanly.",
    ]),
    a("Compare `HashSet`, `LinkedHashSet`, `TreeSet` and `EnumSet`.", "basic", [
      "`HashSet` is unordered $O(1)$ average; `LinkedHashSet` keeps insertion order ($O(1)$); `TreeSet` maintains sorted `Comparable`/`Comparator` order ($O(\\log n)$, no `null`s); `EnumSet` packs enum membership into compact bit-vectors ($O(1)$).",
    ]),
    a("Why should you replace legacy `java.util.Stack` and `Vector` in new code?", "basic", [
      "Both synchronize every individual method (hurting single-threaded throughput without protecting compound multi-step sequences), and `Stack` mistakenly extends `Vector` exposing indexed random inserts. Use `ArrayList` and `ArrayDeque` (or `ConcurrentHashMap`/`Collections.synchronizedList` when thread safety is needed).",
    ]),
  ],
  intermediate: [
    a("What causes a fail-fast `ConcurrentModificationException` even in a single-threaded loop?", "intermediate", [
      "Calling structural mutation methods directly on the collection (`list.remove(x)`) while an active `Iterator` (or enhanced `for-each`) is running changes the collection's internal `modCount` without updating the iterator's `expectedModCount`, failing immediately on the next step. Fix with `it.remove()` or `list.removeIf(...)`.",
    ]),
    a("What is the `List<Integer>.remove` overload trap?", "intermediate", [
      "`List<Integer>` inherits `remove(int index)` and `remove(Object o)`. Calling `list.remove(2)` deletes **index 2**, not integer value `2`. Pass `Integer.valueOf(2)` to remove by value.",
    ], code(`import java.util.*;\npublic class IntRemove {\n    public static void main(String[] args) {\n        List<Integer> nums = new ArrayList<>(List.of(10, 2, 30));\n        nums.remove(Integer.valueOf(2));\n        System.out.println(nums);\n    }\n}`, "[10, 30]", { filename: "IntRemove.java" })),
    a("What happens if you mutate a field used in `hashCode()` after putting the object into a `HashMap` or `HashSet`?", "intermediate", [
      "The object remains stored in the bucket calculated from its old `hashCode()`, while future `get`/`contains` lookups hash its new state into a different bucket—silently returning `null`/`false` and preventing removal. Always use immutable keys like `String`, `Integer`, or `record`s.",
    ]),
    a("How do `List.of`, `List.copyOf` and `Collections.unmodifiableList` differ?", "intermediate", [
      "`List.of(...)` constructs a new unmodifiable list rejecting `null`s. `List.copyOf(c)` returns an independent unmodifiable snapshot rejecting `null`s (unchanged if `c` mutates later). `Collections.unmodifiableList(c)` is an unmodifiable **view**—changes to `c` remain visible through the wrapper.",
    ]),
    a("What is the difference between `Comparable` and `Comparator`?", "intermediate", [
      "`Comparable<T>` (`compareTo(T)`) defines a class's single natural ordering inside the class itself. `Comparator<T>` (`compare(T, T)`) defines external or multiple custom sort orders (e.g. `Comparator.comparing(User::age).thenComparing(User::name)`).",
    ]),
  ],
  advanced: [
    a("What did Java 21 `SequencedCollection` / `SequencedSet` / `SequencedMap` (JEP 431) add?", "advanced", [
      "They introduced a unified interface for collections with defined encounter order—adding `getFirst()`, `getLast()`, `addFirst()`, `addLast()`, `removeFirst()`, `removeLast()`, and an $O(1)$ `reversed()` view across `List`, `Deque`, `LinkedHashSet`, `SortedSet`, `LinkedHashMap` and `SortedMap`.",
    ]),
    a("Why does `(a, b) -> a - b` break inside a `Comparator`?", "advanced", [
      "Subtracting large negative and positive `int`s overflows 32-bit signed range (`Integer.MIN_VALUE - 10` wraps positive!), violating transitivity and corrupting TimSort. Always use `Integer.compare(a, b)` or `Comparator.comparingInt(...)`.",
    ]),
    a("Explain the `compareTo` vs `equals` inconsistency in `TreeSet` / `TreeMap` when using `BigDecimal` or `CASE_INSENSITIVE_ORDER`.", "advanced", [
      "`TreeSet` and `TreeMap` decide key equality exclusively via `compare == 0`, not `equals()`. Thus `new BigDecimal(\"2.0\")` and `new BigDecimal(\"2.00\")` have `compareTo == 0` (so `TreeSet` treats them as identical even though `BigDecimal.equals` returns `false`).",
    ]),
    a("Why does `PriorityQueue` reject `null` and why is `for-each` unsorted?", "advanced", [
      "`PriorityQueue` backs an array-based binary min-heap (not sorted end-to-end—only parent <= children holds, so `for-each` walks array slots rather than sorted order; `poll()` restores heap order in $O(\\log n)$). It bans `null` because `poll()` returns `null` to mean empty.",
    ]),
  ],
  takeaways: [
    "Know complexity, null rules, fail-fast iterators, Java 21 Sequenced views, mutable-key bugs and overflow-safe Comparators.",
  ],
  next: {
    id: "m13-overview",
    label: "Next: Module 13 — Functional Programming & Lambdas",
    connection: "Pass behavior concisely into Collections and APIs with lambdas, functional interfaces and method references.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Chapter 6 & JEP 431", author: "Joshua Bloch / OpenJDK", year: 2023, note: "Collections best practices and Sequenced Collections." },
  ],
});

