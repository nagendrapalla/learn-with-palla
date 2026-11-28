// Java course, Module 14, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m14-interview",
  module: 14,
  title: "Module 14 interview questions",
  about: "Streams, lazy evaluation, Collectors, Gatherers, parallel streams and Optional",
  basic: [
    a("What is the difference between a `Collection` and a `Stream`?", "basic", [
      "A `Collection` is an in-memory data structure storing elements (`List`, `Set`). A `Stream` stores zero elements—it is a single-use, lazy pipeline that reads from a source without mutating it and executes only when a terminal operation runs.",
    ]),
    a("What is the difference between `map` and `flatMap`?", "basic", [
      "`map` is 1-to-1: each element becomes one new element (`Stream<List<String>>`). `flatMap` is 1-to-many + flatten: each element maps to a `Stream` and all nested elements stitch into a single flat `Stream<String>`.",
    ]),
    a("How do `Optional.of` and `Optional.ofNullable` differ?", "basic", [
      "`Optional.of(val)` throws `NullPointerException` immediately if `val` is `null` (fail fast when null is impossible). `Optional.ofNullable(val)` returns `Optional.empty()` cleanly when `val` is `null`.",
    ]),
    a("Why shouldn't you write `opt.orElse(createExpensiveDefault())` when a fallback is costly?", "basic", [
      "Java evaluates method arguments eagerly before calling `orElse`, so `createExpensiveDefault()` runs **even when `opt` already has a value**! Use lazy `opt.orElseGet(() -> createExpensiveDefault())` instead.",
    ], code(`import java.util.Optional;\npublic class OptLazy {\n    public static void main(String[] args) {\n        System.out.println(Optional.of("hit").orElseGet(() -> "expensive"));\n    }\n}`, "hit", { filename: "OptLazy.java" })),
  ],
  intermediate: [
    a("How does `Stream.toList()` (Java 16+) differ from `Collectors.toList()`?", "intermediate", [
      "`stream.toList()` returns an **unmodifiable** `List` (allowing `null` elements, unlike `List.copyOf`). `Collectors.toList()` currently returns an `ArrayList`, though its Javadoc makes no mutability guarantee—use `Collectors.toCollection(ArrayList::new)` if you explicitly need a mutable list.",
    ]),
    a("What happens in `Collectors.toMap(k, v)` when two elements produce the same key?", "intermediate", [
      "It throws `IllegalStateException: Duplicate key`. Supply a third merge `BinaryOperator` (e.g. `(oldV, newV) -> newV` or `Integer::sum`), and remember `Collectors.toMap` also rejects `null` values.",
    ]),
    a("How do `takeWhile` and `dropWhile` (Java 9+) differ from `filter`?", "intermediate", [
      "`filter` evaluates *every* element across the entire stream. `takeWhile` halts permanently the first time the predicate is `false` (ideal on sorted/ordered data), while `dropWhile` skips only the leading `true` prefix.",
    ]),
    a("Why does `IntStream` exist alongside `Stream<Integer>`?", "intermediate", [
      "`Stream<Integer>` boxes and unboxes primitive ints into `Integer` objects on every step. `IntStream`, `LongStream`, and `DoubleStream` operate directly on primitives and add `.sum()`, `.average()`, and `.summaryStatistics()`.",
    ]),
    a("What are Java's common `Optional` anti-patterns?", "intermediate", [
      "Using `Optional` as a field (it isn't `Serializable`), passing `Optional` as a method parameter (overload instead), calling bare `opt.get()` without checking (`orElseThrow()` is clearer), and wrapping collections (`Optional<List<T>>` instead of returning an empty list).",
    ]),
  ],
  advanced: [
    a("When can `parallelStream()` actually run **slower** or cause bugs compared to a sequential stream?", "advanced", [
      "When the dataset or per-item CPU cost is small (thread-splitting overhead dominates), when the source splits poorly (`LinkedList`, `Stream.iterate`, `Files.lines`), when pipelines block on I/O (starving the JVM-wide `ForkJoinPool.commonPool()`), or when code mutates shared non-thread-safe collections or supplies a non-identity seed to `reduce`.",
    ]),
    a("Why can `stream.peek(...)` unexpectedly skip running in Java 9+?", "advanced", [
      "Terminal operations like `.count()` on streams with known `SIZED` characteristics can short-circuit counting in $O(1)$ without pulling elements through intermediate `.peek()` steps! Reserve `peek()` solely for temporary debugging.",
    ]),
    a("What problem did **Stream Gatherers (Java 24, JEP 485)** solve?", "advanced", [
      "Before Java 24, `Collector` allowed custom *terminal* reductions, while intermediate operations were fixed (`map`, `filter`, `flatMap`). `stream.gather(Gatherer)` adds custom stateful/many-to-many intermediate operations—including built-in `Gatherers.windowFixed`, `windowSliding`, `fold` and `scan`.",
    ]),
    a("How does `mapMulti` (Java 16) outperform `flatMap` in tight pipelines?", "advanced", [
      "Instead of constructing a new `Stream` wrapper object per element (especially wasteful for 0-or-1 outputs), `mapMulti((item, downstream) -> ...)` invokes a consumer directly zero or more times with zero stream allocation.",
    ]),
  ],
  takeaways: [
    "Explain laziness, single-use rules, `toMap` duplicate handling, `parallelStream` pitfalls, Java 24 `Gatherers`, and `orElse` vs `orElseGet`.",
  ],
  next: {
    id: "m15-overview",
    label: "Next: Module 15 — Java 8+ Date and Time API",
    connection: "Replace broken legacy Date and Calendar with immutable, timezone-safe java.time classes.",
  },
  references: [
    { title: "JEP 485 (Stream Gatherers) & java.util.stream / Optional Javadocs", author: "OpenJDK / Oracle", year: 2025, note: "Streams, Gatherers, parallel caveats and Optional." },
  ],
});

