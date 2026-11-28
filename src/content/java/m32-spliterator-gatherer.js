// Module 32, Project 8: Custom Spliterator and Stream Gatherer data pipeline.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-spliterator-gatherer",
  n: 167,
  base: 159,
  module: 32,
  title: "Project 8: Custom Spliterator and Stream Gatherer data pipeline",
  subtitle: "Range Spliterator with trySplit() parallelism + Java 24 JEP 485 custom Gatherer<T, A, R>",
  intro:
    "Take total control of Stream pipelines at both ends cleanly: build a custom Spliterator that divides an integer chunk range across cores via trySplit(), and pair it with a custom Java 24 Stream Gatherer (`Gatherer.ofSequential`) emitting deduplicated/consecutive-change telemetry!",
  uses: "Modules 14, 24 and 31 (Java 24 JEP 485): Spliterator characteristics, trySplit() halving & Stream Gatherer",
  minutes: 35,
  objectives: [
    "Implement Spliterator.tryAdvance, trySplit, estimateSize and NONNULL|ORDERED|SIZED|SUBSIZED characteristics cleanly",
    "Implement a custom Java 24 Gatherer.ofSequential emitting filtered/stateful transformations cleanly",
    "Verify both sequential and .parallel() splits produce identical deterministic totals without missing or duplicating items",
  ],
  plan: [
    p("Combine two modular building blocks: `IntRangeSpliterator(lo, hi)` (splits ranges cleanly down to leaf chunks) and a stateful `distinctConsecutive()` `Gatherer` skipping consecutive duplicates smoothly!"),
    h3("Pipeline Flow"),
    table(["Stage", "Mechanism"],
      ["Source", "`StreamSupport.stream(new IntRangeSpliterator(0, 100), true)` parallel stream"],
      ["Transform", "Map `n -> n / 10` then sequentially `.gather(distinctConsecutive())` collapsing `[0,0..0, 1,1..1, ...]`"],
    ),
  ],
  project: {
    title: "SpliteratorGathererApp",
    goal: "Implement a splittable `RangeSpliterator` (`0..100`), sum in parallel (`4950`) cleanly, and implement a custom Java 24 `Gatherer<T, ?, T>` (`distinctAdjacent()`) collapsing adjacent duplicates (`[a, b, a]`).",
    requirements: [
      "Declare accurate `SIZED | SUBSIZED | ORDERED | NONNULL | IMMUTABLE` characteristics matching `trySplit()`",
      "Write custom `Gatherer.ofSequential(...)` collapsing consecutive equal values (`[a, a, b, b, b, a]` -> `[a, b, a]`)",
      "Verify `.parallel().mapToInt(Integer::intValue).sum()` matches sequential sum `4950`",
    ],
    steps: [
      "Write `IntRangeSpliterator` splitting `(cur + end) >>> 1` whenever remaining elements `> 16`.",
      "Write `distinctAdjacent()` cleanly with an `AtomicReference` or 1-slot state box inside `Gatherer.ofSequential`.",
      "Run both pipelines and verify exact outputs cleanly.",
    ],
    starter: {
      filename: "SpliteratorGathererApp.java",
      code: `import java.util.*;\nimport java.util.stream.*;\n\npublic class SpliteratorGathererApp {\n    public static void main(String[] args) {\n        // TODO: build parallel RangeSpliterator + custom Java 24 Gatherer.ofSequential\n    }\n}\n`,
    },
    stretch: [
      "Implement a combiner cleanly (`Gatherer.of(...)`) so `distinctAdjacent()` or moving averages run in parallel!",
      "Support early short-circuiting (`downstream.isRejecting()`) inside the Gatherer integrator.",
    ],
    solution: {
      since: "24",
      filename: "SpliteratorGathererApp.java",
      output: "Parallel Spliterator sum: 4950\nCustom Gatherer collapsed: [a, b, a]",
      code: `import java.util.*;\nimport java.util.function.Consumer;\nimport java.util.stream.*;\n\npublic class SpliteratorGathererApp {\n    static class RangeSpliterator implements Spliterator<Integer> {\n        private int cur;\n        private final int end;\n        RangeSpliterator(int start, int end) { this.cur = start; this.end = end; }\n\n        public boolean tryAdvance(Consumer<? super Integer> action) {\n            if (cur >= end) return false;\n            action.accept(cur++);\n            return true;\n        }\n        public Spliterator<Integer> trySplit() {\n            int remaining = end - cur;\n            if (remaining <= 16) return null;\n            int mid = cur + (remaining >>> 1);\n            int prevStart = cur;\n            cur = mid;\n            return new RangeSpliterator(prevStart, mid);\n        }\n        public long estimateSize() { return end - cur; }\n        public int characteristics() { return ORDERED | SIZED | SUBSIZED | NONNULL | IMMUTABLE; }\n    }\n\n    static <T> Gatherer<T, ?, T> distinctAdjacent() {\n        class Box { boolean hasPrev; T prev; }\n        return Gatherer.ofSequential(\n            Box::new,\n            Gatherer.Integrator.ofGreedy((box, elem, downstream) -> {\n                if (!box.hasPrev || !Objects.equals(box.prev, elem)) {\n                    box.hasPrev = true;\n                    box.prev = elem;\n                    return downstream.push(elem);\n                }\n                return !downstream.isRejecting();\n            })\n        );\n    }\n\n    public static void main(String[] args) {\n        int sum = StreamSupport.stream(new RangeSpliterator(0, 100), true).mapToInt(Integer::intValue).sum();\n        List<String> collapsed = Stream.of("a", "a", "b", "b", "b", "a").gather(distinctAdjacent()).toList();\n        System.out.println("Parallel Spliterator sum: " + sum);\n        System.out.println("Custom Gatherer collapsed: " + collapsed);\n    }\n}`,
    },
    solutionNote:
      "Note SIZED + SUBSIZED guarantees parallel ForkJoin execution accurate split offsets cleanly without copying intermediate arrays!",
  },
  extend: [
    "Yield sliding-delta tuples cleanly inside another custom Gatherer.",
    "Track how many splits `trySplit()` performed cleanly with an `AtomicInteger`.",
  ],
  takeaways: [
    "`Spliterator.trySplit()` feeds balanced data sources into parallel streams, while **Java 24 `Gatherer`** unlocks arbitrary custom intermediate ops cleanly.",
  ],
  next: {
    id: "m32-reflection-router",
    connection: "Next project: build an annotation and reflection-driven CLI Command Router.",
  },
  references: [
    { title: "JEP 485 (Stream Gatherers) & Spliterator Javadoc", author: "OpenJDK", year: 2025, note: "Custom stream sources and stateful intermediate gatherers." },
  ],
});

