// Java course, Module 14 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m14-review",
  module: 14,
  title: "Module 14 review: streams, collectors, Optional and sales analyzer",
  intro:
    "Check that you can build lazy pipelines, flatten nested data with flatMap/mapMulti, summarize with Collectors and Gatherers, avoid parallel stream traps, and unwrap Optional fluently.",
  objectives: [
    "Summarise all five lessons of Module 14 from memory",
    "Build SalesReportApp.java grouping orders by region and summarizing totals with Collectors",
    "Explain why ForkJoinPool.commonPool starvation occurs when blocking inside parallelStream()",
    "Score at least 12 out of 15 on the Module 14 assessment",
  ],
  ids: [
    "m14-stream-pipelines",
    "m14-stream-ops-and-primitives",
    "m14-collectors-gatherers",
    "m14-parallel-streams",
    "m14-optional",
  ],
  notes: [
    "Streams are lazy and single-use; flatMap/mapMulti flatten 1-to-many outputs cleanly.",
    "takeWhile/dropWhile short-circuit ordered streams; Int/Long/DoubleStream avoid numeric boxing.",
    "toList() is unmodifiable; toMap needs merge functions on duplicates; Java 24 Gatherers add custom intermediate ops.",
    "parallelStream() uses ForkJoinPool.commonPool()—avoid on small lists, LinkedList, shared mutable state or blocking I/O.",
    "Optional models absent returns cleanly; prefer orElseGet over eager orElse and avoid fields/params.",
  ],
  project: {
    short: "Order Revenue Aggregator",
    block: {
      title: "SalesReportApp.java",
      goal: "Parse CSV-like `region,amountCents` sales lines from `Scanner` until `done`, group revenue totals per region alphabetically using `Collectors.groupingBy(..., TreeMap::new, Collectors.summingLong(...))`, and report the top region cleanly via `Optional`.",
      requirements: [
        "Parse `region,cents` into `record Sale(String region, long cents)`",
        "Group revenue per region sorted alphabetically using `Collectors.groupingBy` + `TreeMap::new` + `Collectors.summingLong`",
        "Find the top-earning region using `.entrySet().stream().max(Map.Entry.comparingByValue())` and unwrap via `.map(...)` + `.orElse(\"None\")`",
        "Print each region total and `Top region: ...`",
      ],
      steps: [
        "Read non-empty lines until `done` into `List<Sale>`.",
        "Collect `Map<String, Long> byRegion` with `TreeMap::new` and `summingLong(Sale::cents)`.",
        "Print formatted region totals and `Top region:` unwrapped via `Optional`.",
      ],
      starter: {
        filename: "SalesReportApp.java",
        code: `import java.util.*;\nimport java.util.stream.Collectors;\n\nrecord Sale(String region, long cents) {}\n\npublic class SalesReportApp {\n    public static void main(String[] args) {\n        // TODO: read region,cents until done, group totals with Collectors, find top via Optional\n    }\n}\n`,
      },
      stretch: [
        "Use `Collectors.teeing` to report both grand total and order count in a single stream pass.",
        "Compute average order cents per region with `averagingLong`.",
      ],
      solution: {
        filename: "SalesReportApp.java",
        stdin: "WEST,1200\nEAST,3500\nWEST,2800\ndone\n",
        output: "EAST: 3500\nWEST: 4000\nTop region: WEST (4000)",
        code: `import java.util.*;\nimport java.util.stream.Collectors;\n\nrecord Sale(String region, long cents) {}\n\npublic class SalesReportApp {\n    public static void main(String[] args) {\n        List<Sale> sales = new ArrayList<>();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("done")) break;\n                if (line.isEmpty()) continue;\n                String[] parts = line.split(",");\n                sales.add(new Sale(parts[0].trim().toUpperCase(), Long.parseLong(parts[1].trim())));\n            }\n        }\n        Map<String, Long> byRegion = sales.stream()\n                .collect(Collectors.groupingBy(Sale::region, TreeMap::new, Collectors.summingLong(Sale::cents)));\n        byRegion.forEach((k, v) -> System.out.println(k + ": " + v));\n        String top = byRegion.entrySet().stream()\n                .max(Map.Entry.comparingByValue())\n                .map(e -> e.getKey() + " (" + e.getValue() + ")")\n                .orElse("None");\n        System.out.println("Top region: " + top);\n    }\n}`,
      },
      solutionNote:
        "Combining groupingBy + TreeMap::new + summingLong and Optional.map handles empty input cleanly while keeping aggregation declarative.",
    },
  },
  real: {
    lead: "Turning every loop into .parallelStream() often causes worse tail latency and starvation than single-threaded streams.",
    helps: [
      t("Protect shared ForkJoinPool.commonPool()", "Because every parallel stream in a JVM shares one thread pool, blocking I/O inside one parallel stream blocks CPU tasks elsewhere."),
      t("Choose splittable data structures and unboxed streams", "ArrayList + IntStream parallelize cleanly; small lists and LinkedLists do not."),
    ],
    title: "Why Brian Goetz emphasizes: 'When to use parallel streams' rather than defaulting to .parallel()",
    text: "In Oracle's official Java parallel-streams guidance (co-authored with Brian Goetz, Stuart Marks and Doug Lea), the JDK team stresses that `parallelStream()` shares the JVM-wide `ForkJoinPool.commonPool()` sized to CPU cores. Splitting work costs thread coordination and merging, so parallel pipelines only win when $N \\times Q$ (items times CPU cost per item) is large and the source splits evenly—while blocking calls or shared mutable collections break throughput or correctness.",
    takeaway: "Start sequential by default; parallelize only proven CPU-bound bottlenecks over splittable data with thread-safe reductions.",
    tryIt: [
      "Check `ForkJoinPool.commonPool().getParallelism()` in JShell to see how many shared worker threads `parallelStream()` actually has on your CPU.",
    ],
  },
  quiz: [
    q("concept", "When do intermediate Stream operations such as `filter` and `map` actually execute?", [
      "Lazily element-by-element only when a terminal operation (like toList, count, findFirst) runs.",
      "Immediately as each intermediate method is called.",
      "In reverse order after collect() finishes.",
      "Always in parallel on ForkJoinPool.",
    ], 0, "Intermediate ops build a lazy pipeline description and run only once a terminal operation pulls data."),
    q("concept", "What happens if you call `.toList()` on a `Stream` variable that already ran `.count()`?", [
      "Throws IllegalStateException: stream has already been operated upon or closed.",
      "Re-runs from the original List cleanly.",
      "Returns an empty List.",
      "Compile error.",
    ], 0, "Streams obey a strict single-use lifecycle."),
    q("concept", "How does `takeWhile(pred)` differ from `filter(pred)`?", [
      "takeWhile stops permanently at the very first element where pred returns false; filter tests every element.",
      "takeWhile sorts elements first.",
      "filter stops at the first false element.",
      "They are identical.",
    ], 0, "takeWhile (Java 9+) is an ordered prefix short-circuiting operator."),
    q("concept", "What kind of `List` is returned by Java 16's `stream.toList()`?", [
      "An unmodifiable List (rejects .add/.sort, though permits null elements unlike List.copyOf).",
      "A mutable ArrayList.",
      "A LinkedList.",
      "An unmodifiable Set.",
    ], 0, "Stream.toList() produces an unmodifiable list; use Collectors.toCollection(ArrayList::new) when mutability is needed."),
    q("concept", "Which collector lets you run two independent collectors over a stream in a single pass and combine their results?", [
      "Collectors.teeing(c1, c2, merger)",
      "Collectors.joining",
      "Collectors.partitioningBy",
      "Collectors.mapping",
    ], 0, "Added in Java 12, Collectors.teeing feeds each element to two downstream collectors and merges both results."),
    q("concept", "What feature finalized in **Java 24 (JEP 485)** lets you write custom intermediate stream steps like fixed-size windows (`windowFixed`)?", [
      "Stream Gatherers (stream.gather(Gatherers.windowFixed(n)))",
      "Parallel collectors",
      "String Gatherers",
      "Sequenced streams",
    ], 0, "JEP 485 finalized Gatherer and Gatherers in JDK 24."),
    q("concept", "Which `Optional` rule is true for `opt.orElse(compute())` vs `opt.orElseGet(() -> compute())`?", [
      "orElse evaluates compute() eagerly even when opt is present; orElseGet evaluates its Supplier lazily only when empty.",
      "orElseGet evaluates eagerly; orElse is lazy.",
      "Both skip compute() when opt is present.",
      "orElseGet throws if opt is empty.",
    ], 0, "Always prefer orElseGet when the default expression calls a method or allocates."),

    qs("You write `list.stream().collect(Collectors.toMap(User::dept, User::name))` and two users belong to `\"ENG\"`.",
      "What happens at runtime?", [
        "Throws IllegalStateException: Duplicate key ENG (supply a third merge argument (a, b) -> ... to resolve collisions).",
        "Second user silently overwrites the first.",
        "Values turn into a List<String> automatically.",
        "Throws NullPointerException.",
      ], 0, "Two-arg Collectors.toMap rejects duplicate keys unless a merge BinaryOperator is passed."),
    qs("A team puts HTTP network calls inside `urls.parallelStream().map(this::httpFetch).toList()`.",
      "What hidden performance bug does this introduce?", [
        "Blocking I/O ties up the tiny shared ForkJoinPool.commonPool(), starving unrelated CPU-bound parallel work across the JVM.",
        "httpFetch runs twice per URL.",
        "parallelStream forbids IOException.",
        "It automatically spawns 10,000 OS threads.",
      ], 0, "Never block ForkJoinPool.commonPool() with slow I/O—use Virtual Threads / ExecutorService instead."),
    qs("You write `Optional<String> opt = Optional.of(findNullableName());` and `findNullableName()` returns `null`.",
      "What happens?", [
        "Optional.of(null) throws NullPointerException immediately; use Optional.ofNullable(...) when null is possible.",
        "opt becomes Optional.empty().",
        "NPE waits until opt.get() is called.",
        "Compiles with warning.",
      ], 0, "Use Optional.ofNullable whenever the value may be null."),
    qs("You pass `List.of(1, 2, 3, 4).stream().peek(System.out::println).count();` on Java 21.",
      "Why might nothing print?!", [
        "Stream.count() optimizes known-size SIZED streams directly without executing intermediate peek() side effects.",
        "peek() only works on parallel streams.",
        "count() crashes on Strings.",
        "System.out disables inside streams.",
      ], 0, "Since Java 9, count() can skip elements cleanly when upstream size is already fixed—never rely on peek() for production side effects."),
    qs("Code runs `10 + IntStream.range(1, 5).parallel().reduce(10, Integer::sum)` expecting `10 + 10 + (1+2+3+4)` = `30`.",
      "Why does parallel execution return a MUCH larger wrong answer?", [
        "10 is NOT the additive identity (0 is), so parallel worker chunks each initialize from 10 and sum multiple 10s!",
        "range(1, 5) includes 5 in parallel mode.",
        "Integer::sum overflows.",
        "parallel streams forbid reduce.",
      ], 0, "Pass true identity 0 inside reduce(0, Integer::sum) and add offsets outside."),

    q("advanced", "Why does `LinkedList` split poorly under `parallelStream()` compared to `ArrayList`?", [
      "LinkedList cannot bisect by index in O(1)—its Spliterator has to traverse nodes sequentially just to partition chunks.",
      "LinkedList elements are synchronized.",
      "LinkedList forbids parallelStream().",
      "ArrayList uses fewer GC pauses only during collect().",
    ], 0, "O(1) random-access midpoint splits make ArrayList/arrays ideal for parallel decomposition."),
    q("advanced", "When mapping `Optional<User>` with a method `Optional<Address> address()`, why use `.flatMap(User::address)` instead of `.map(User::address)`?", [
      ".map produces nested Optional<Optional<Address>>, whereas .flatMap keeps it flat as Optional<Address>.",
      ".map throws NullPointerException on empty Optional.",
      ".flatMap runs in parallel.",
      "They return the exact same type.",
    ], 0, "Optional.flatMap unwraps Optional-returning functions cleanly."),
    q("advanced", "What does `Stream.mapMulti` (Java 16) offer over `Stream.flatMap`?", [
      "mapMulti pushes 0, 1 or many results directly into a downstream Consumer without allocating a tiny Stream object per input element.",
      "mapMulti parallelizes automatically.",
      "mapMulti removes duplicates automatically.",
      "mapMulti replaces Collectors.groupingBy.",
    ], 0, "mapMulti avoids per-element Stream creation overhead in hot 0/1/few expansion steps."),
  ],
  takeaways: [
    "Keep streams lazy, stateless, and unboxed where numeric (`IntStream`), pick the right `Collector`/`Gatherer`, and respect `orElseGet` + `Optional` return rules.",
  ],
  next: {
    id: "m14-interview",
    label: "Next: Module 14 interview questions",
    connection: "Practise explaining laziness, flatMap vs map, toMap duplicates, parallel hazards and Optional out loud.",
  },
  references: [
    { title: "JEP 485 (Stream Gatherers) & Parallel Streams Guidance", author: "OpenJDK / Oracle", year: 2025, note: "Gatherers and N*Q parallel threshold." },
  ],
});

