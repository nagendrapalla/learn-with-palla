// Java course, Module 14 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m14-overview",
  module: 14,
  title: "Module 14: Stream API, Collectors and Optional",
  subtitle: "Lazy pipelines, flatMap, primitive streams, Collectors, Stream Gatherers, parallel caveats and Optional",
  intro:
    "Streams turn noisy nested loops and temporary lists into declarative, lazy pipelines: filter, transform, group and summarize data without mutating sources. Alongside Collectors and Optional, Java 24's Stream Gatherers make custom windowed pipelines clean as well.",
  objectives: [
    "Trace lazy stream execution, the single-use rule and flatMap/mapMulti flattening",
    "Use terminal operations, reduce, short-circuit takeWhile/dropWhile and primitive Int/Long/DoubleStreams",
    "Build multi-level groupings and summaries with Collectors and Java 24 Stream Gatherers",
    "Decide when parallelStream() helps vs hurts performance or correctness",
    "Use Optional fluently (map, flatMap, orElseGet) while avoiding classic Optional anti-patterns",
  ],
  fits:
    "Module 13 gave you lambdas and method references; Module 14 combines them with Collections into declarative data pipelines.",
  before: ["m13-review"],
  beforeNotes: ["Stream operations take Predicate, Function, Consumer, Supplier and BinaryOperator from Module 13."],
  ids: [
    "m14-stream-pipelines",
    "m14-stream-ops-and-primitives",
    "m14-collectors-gatherers",
    "m14-parallel-streams",
    "m14-optional",
    "m14-review",
    "m14-interview",
  ],
  notes: [
    "External vs internal iteration, stream creation, single-use rule, filter, map, flatMap and mapMulti.",
    "distinct, sorted, takeWhile/dropWhile, reduce, primitive streams and terminal operations.",
    "toList vs Collectors, toMap duplicate merge, groupingBy, teeing and Java 24 Gatherers.",
    "parallelStream() ForkJoinPool mechanics, contention hazards and when sequential streams beat parallel.",
    "Optional creation, map/flatMap, orElse vs eager orElseGet trap, and Optional anti-patterns.",
    "A recap, SalesSummaryApp mini project, parallel common-pool pitfall case and a 15-question quiz.",
    "Interview questions on lazy streams, flatMap, Collectors.toMap, parallel hazards and Optional.",
  ],
  aside: [
    "A stream is NOT a data structure",
    "Unlike a `List`, a `Stream` holds no elements of its own, never mutates its backing collection, and can be consumed **only once**.",
  ],
  takeaways: [
    "Module 14 has five lessons, a review with mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 14 practice pack.",
  ],
  next: {
    id: "m14-stream-pipelines",
    connection: "Start with lazy stream lifecycles, single-use rules and flattening nested structures with flatMap.",
  },
});

