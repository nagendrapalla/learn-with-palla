// Java course, Module 29 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m29-review",
  module: 29,
  title: "Module 29 review: Diagnostics, Profiling & Performance Engineering",
  intro:
    "Check that you can triage live JVMs with jcmd/jstat/thread dumps/dominator trees, run Java Flight Recorder (JFR) safely in production, avoid microbenchmark compiler traps, and design cache-friendly low-allocation Java code.",
  objectives: [
    "Summarise all four lessons of Module 29 from memory",
    "Build SelfDiagnosticsApp.java capturing custom JFR events, deadlock check and heap stats programmatically",
    "Explain why missing warmup/DCE turned naive benchmarks into 0 ns false winners cleanly",
    "Score at least 12 out of 15 on the Module 29 assessment",
  ],
  ids: [
    "m29-diagnostic-cli-tools",
    "m29-jfr-and-jmc",
    "m29-microbenchmark-traps",
    "m29-gc-pressure-and-cache-lines",
  ],
  notes: [
    "Use jps, jstat -gcutil, jcmd Thread.print, jcmd Thread.dump_to_file (includes Virtual Threads!), jcmd GC.class_histogram; focus on Retained Size cleanly.",
    "JFR records <1% continuous telemetry + custom Event subclasses + Java 25 JEPs 509/518/520 (cooperative & CPU-time profiling).",
    "Avoid Cold Warmup, Dead-Code Elimination, Constant Folding and Coordinated Omission; consume outputs or use JMH.",
    "Minimize boxing/churn via primitives & pre-sized buffers; align scans along 64-byte cache lines and isolate contended writes against False Sharing.",
  ],
  project: {
    short: "Self-Contained JFR & Thread Diagnostic Probe",
    block: {
      title: "SelfDiagnosticsApp.java",
      goal: "Write a clean diagnostic monitor defining a custom `jdk.jfr.Event` (`CheckEvent`), recording inside `jdk.jfr.Recording`, verifying `ThreadMXBean.findDeadlockedThreads() == null` cleanly, and counting recorded events from `.dump(...)` without external libraries.",
      requirements: [
        "Emit a custom `@Name(\"app.HealthCheck\")` `jdk.jfr.Event` wrapped cleanly in `begin()` / `end()` / `shouldCommit()`",
        "Check both `ThreadMXBean.findDeadlockedThreads() == null` and `MemoryMXBean` heap usage",
        "Clean up the temporary `.jfr` dump cleanly inside `finally`",
      ],
      steps: [
        "Declare `HealthCheckEvent` extending `jdk.jfr.Event` cleanly.",
        "Start `Recording`, execute timed check verifying zero deadlocks, stop & dump `.jfr`.",
        "Print deadlock state + verified recorded event count.",
      ],
      starter: {
        filename: "SelfDiagnosticsApp.java",
        code: `import jdk.jfr.*;\n\npublic class SelfDiagnosticsApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: emit HealthCheckEvent inside Recording, verify findDeadlockedThreads()==null & count events\n    }\n}\n`,
      },
      stretch: [
        "Stream events live in memory using `RecordingStream` instead of writing a temp `.jfr` file cleanly.",
        "Add `PercentileStats` printing `p50` and `p95` across 10 sample ticks.",
      ],
      solution: {
        filename: "SelfDiagnosticsApp.java",
        output: "Deadlocked: false\nRecorded JFR checks: 1",
        code: `import java.lang.management.*;\nimport java.nio.file.*;\nimport jdk.jfr.*;\nimport jdk.jfr.consumer.RecordingFile;\n\npublic class SelfDiagnosticsApp {\n    @Name("app.HealthCheck")\n    static class HealthCheckEvent extends Event { boolean healthy; }\n\n    public static void main(String[] args) throws Exception {\n        Path jfr = Files.createTempFile("diag-", ".jfr");\n        try {\n            boolean deadlocked;\n            try (Recording r = new Recording()) {\n                r.enable(HealthCheckEvent.class);\n                r.start();\n                HealthCheckEvent ev = new HealthCheckEvent();\n                ev.begin();\n                deadlocked = ManagementFactory.getThreadMXBean().findDeadlockedThreads() != null;\n                ev.healthy = !deadlocked;\n                ev.end();\n                if (ev.shouldCommit()) ev.commit();\n                r.stop(); r.dump(jfr);\n            }\n            long count = RecordingFile.readAllEvents(jfr).stream()\n                .filter(e -> e.getEventType().getName().equals("app.HealthCheck")).count();\n            System.out.println("Deadlocked: " + deadlocked);\n            System.out.println("Recorded JFR checks: " + count);\n        } finally {\n            Files.deleteIfExists(jfr);\n        }\n    }\n}`,
      },
      solutionNote:
        "Combining JFR custom events with built-in ThreadMXBean gives zero-dependency continuous diagnostics inside any Java process.",
    },
  },
  real: {
    lead: "Skipping JFR and relying on one naive nanoTime() loop famously tricked a team into deleting clear code in favor of '100x faster' code whose JIT simply compiled away an unused return value!",
    helps: [
      t("Dead-Code Elimination destroys microbenchmark honesty", "When the JIT sees that a pure method's output isn't read anywhere afterward, C2 simply skips calling it altogether!"),
      t("Profile production first with JFR instead of guessing micro-optimizations", "Fixing 1 actual top allocation hotspot shown by JFR often beats 20 speculative micro-tweaks cleanly."),
    ],
    title: "Why guessing without JFR and honest benchmarks misleads performance tuning",
    text: "A team replaced a readable library call with custom bit hacks after an un-warmed `for (int i=0; i<10_000; i++) customCalc(42);` loop timed at `0.002 ms`. In truth, HotSpot saw fixed `42` and ignored the return value, folding/deleting the entire loop via **Constant Folding + Dead-Code Elimination**! In real traffic with dynamic inputs, the hack allocated temporary arrays that doubled GC pause frequency—exposed immediately when they finally switched on **Java Flight Recorder (`jfr`)**.",
    takeaway: "Always measure *real* bottlenecks with **JFR / JMC** first, and verify micro-benchmarks via **JMH** (`Blackhole`, mutable `@State`, warmup forks).",
    tryIt: [
      "Keep `-XX:StartFlightRecording` flags or `jcmd <pid> JFR.dump` commands handy for any staging/load test run!",
    ],
  },
  quiz: [
    q("concept", "Which single JDK diagnostic binary handles `Thread.print`, `GC.class_histogram`, `GC.heap_dump`, `VM.native_memory` AND `JFR.start`?", [
      "jcmd",
      "jps",
      "jstat",
      "javap",
    ], 0, "Learn `jcmd <pid> help` cleanly—it unifies jstack/jmap/jinfo/JFR in one modern CLI."),
    q("concept", "On Java 21+, why is `jcmd <pid> Thread.dump_to_file -format=json out.json` superior to classic `jstack` for modern microservices?", [
      "Classic jstack omits unmounted Virtual Threads completely; Thread.dump_to_file captures every mounted and unmounted Virtual Thread cleanly!",
      "jstack was removed in Java 17.",
      "Thread.dump_to_file deletes deadlocks automatically.",
      "jstack runs only on Windows.",
    ], 0, "Always reach for jcmd Thread.dump_to_file when debugging Virtual Thread apps."),
    q("concept", "In heap dump analysis (Eclipse MAT / JMC), what is the difference between **Shallow Size** and **Retained Size**?", [
      "Shallow Size is memory of the single object itself; Retained Size is the entire object subgraph freed cleanly if GC collected that root!",
      "Retained Size ignores arrays cleanly.",
      "Shallow Size counts Metaspace classes.",
      "They are equal for every HashMap.",
    ], 0, "Find leaks immediately by sorting dominator trees by Retained Size descending."),
    q("concept", "Why can leaving continuous JFR enabled in production stay at **<1% overhead**?", [
      "JFR writes compact binary events into lock-free thread-local ring buffers without triggering safepoint freezes per sample.",
      "JFR skips logging Stack Traces completely.",
      "JFR runs inside GPU drivers.",
      "JFR pauses only every hour.",
    ], 0, "JFR replaced heavyweight JVMTI/bytecode polling profilers for always-on production observability."),
    q("concept", "How did **Java 25 (JEP 518 & JEP 509 & JEP 520)** advance Java Flight Recorder cleanly?", [
      "JEP 518 reduced CPU sampling safepoint bias via cooperative sampling; JEP 509 added Linux CPU-time profiling; JEP 520 added native JFR method timing/tracing.",
      "Java 25 removed JFR completely.",
      "Java 25 forced JFR to stop all threads on every event.",
      "Java 25 moved JFR into Spring.",
    ], 0, "Java 25 delivered one of the biggest built-in observability upgrades in HotSpot history."),
    q("concept", "In microbenchmarking, what triggers **Dead-Code Elimination (DCE)**?", [
      "Ignoring the return value of a pure computation inside a loop—allowing C2 JIT to skip computing it entirely!",
      "Using System.nanoTime().",
      "Compiling with javac -O.",
      "Returning results from main().",
    ], 0, "Consume outputs in JMH Blackhole or returned accumulators consistently."),
    q("concept", "Which Java time API must ALWAYS measure elapsed durations accurately instead of `System.currentTimeMillis()`?", [
      "System.nanoTime() (monotonic elapsed clock immune to wall-clock NTP backward jumps)",
      "LocalDateTime.now()",
      "Date.getTime()",
      "Thread.currentTimeMillis()",
    ], 0, "Use nanoTime() strictly for deltas (t1 - t0); never compare absolute nanoTime() to epoch dates."),
    q("concept", "What hardware phenomenon causes **False Sharing** between two unrelated fields written concurrently by separate CPU cores?", [
      "Both fields live inside the same 64-byte CPU L1/L2 cache line, causing cores to invalidate each other's cache line repeatedly!",
      "Both fields share a Synchronized monitor lock.",
      "Java compacts longs to 32 bits silently.",
      "Two cores share the same L1 register file.",
    ], 0, "Classes like LongAdder pad CounterCells across cache lines via @Contended cleanly."),

    qs("Operations runs `jmap -dump:live,format=b,file=heap.hprof <pid>` on an overloaded 32 GB heap JVM during peak checkout traffic.",
      "What unexpected impact hits production traffic immediately?", [
        "The ':live' option forces a synchronous Stop-The-World Full GC before dumping 32 GB to disk, freezing all requests for tens of seconds!",
        "':live' skips paused threads completely cleanly.",
        "jmap runs strictly asynchronously with zero latency.",
        "Only Young Gen gets paused for 1ms.",
      ], 0, "Consider continuous JFR, GC.class_histogram without :live, or draining node traffic behind the load balancer first."),
    qs("A JFR audit reveals a hot parser method spends 80% of CPU inside `String.matches(\"^[a-z0-9]+$\")` called inside a tight line loop.",
      "Why did allocating plummet cleanly after hoisting `Pattern.compile` into `private static final Pattern`?", [
        "Hoisting compiled NFA automata out of the hot loop stopped allocating temporary Pattern + char[]/node structures per line!",
        "Static Patterns turn regexes into GPU kernels.",
        "Pattern.compile runs only on Virtual Threads.",
        "matches() deletes Strings from heap automatically.",
      ], 0, "Checking JFR jdk.ObjectAllocationSample instantly pinpoints hidden hot-loop allocations like regex compile or autoboxing."),
    qs("A programmer 'benchmarks' `calc(10)` via `long t0 = System.nanoTime(); for(int i=0; i<100_000; i++) calc(10); System.out.println(System.nanoTime() - t0);` and sees ~20 microseconds.",
      "Which **two** JIT effects invalidated that timing cleanly?", [
        "Constant Folding (calc(10) input is fixed!) AND Dead-Code Elimination (loop result never used!).",
        "False Sharing and Metaspace overflow.",
        "Safepoint bias and Thread pinning.",
        "Serialization and Parent Delegation.",
      ], 0, "Always pass non-constant runtime inputs AND consume return values cleanly (ideally with JMH)."),
    qs("Numerical code sums a 10,000 x 10,000 matrix via `grid[col][row]` outer=`col`, inner=`row` instead of `grid[row][col]`.",
      "Why is `grid[row][col]` several times faster in HotSpot?", [
        "Walking contiguous row elements hits 64-byte L1 cache lines sequentially rather than skipping pointer-to-pointer across 10,000 separate row arrays per inner step!",
        "javac rejects grid[col][row] unless C2 is disabled.",
        "Row loops skip bounds checking completely cleanly always.",
        "grid[col][row] runs single-threaded only.",
      ], 0, "Sequential spatial locality along flat/row arrays unlocks CPU hardware prefetchers."),

    q("advanced", "What is **Coordinated Omission** in service/benchmark latency measurement?", [
      "When a synchronous test client waits for each stalled request before scheduling the next timer start—hiding queuing latency during pauses and painting unrealistically low p99 latency!",
      "Omitting try/catch blocks to speed benchmarks up.",
      "Skipping warmup forks cleanly.",
      "Running GC without Safepoints.",
    ], 0, "Compare fixed-rate arrival schedules (`send every 1ms regardless`) vs closed sequential loops cleanly."),
    q("advanced", "Why can dumping just **1 thread dump** misdiagnose an apparent hung application?", [
      "A snapshot doesn't prove whether a thread is actually stuck cleanly vs making rapid forward progress; taking 3–5 dumps spaced several seconds apart proves persistent lock holders or infinite loops!",
      "JVM scrambles stack frame order on the first dump.",
      "1 thread dump omits daemon threads.",
      "The first dump clears blocked monitors.",
    ], 0, "Compare multiple sequential dumps (`diff` lock owners & stack offsets over 5–10s)."),
    q("advanced", "How does `jdk.jfr.consumer.RecordingStream` (`Java 14+`) differ from batch `jcmd JFR.dump`?", [
      "RecordingStream consumes JFR telemetry events asynchronously in near-real-time directly inside memory—ideal for live self-monitoring alerts cleanly without external files!",
      "RecordingStream stops the JVM per event.",
      "RecordingStream cannot read GC events.",
      "RecordingStream runs only outside Java 21.",
    ], 0, "RecordingStream (JEP 349) turns JFR into an in-process real-time observability API cleanly."),
  ],
  takeaways: [
    "Diagnose first (`jcmd`, JFR, thread/heap dumps), validate honestly (avoid DCE/constant-folding benchmarks), and optimize where allocation/cache telemetry actually points.",
  ],
  next: {
    id: "m29-interview",
    label: "Next: Module 29 interview questions",
    connection: "Practise jcmd, JFR, JMH/DCE traps and cache-locality/False Sharing interviews before Module 30 JPMS & FFM.",
  },
  references: [
    { title: "Java Flight Recorder, jcmd, JMH & Mechanical Sympathy", author: "Oracle & OpenJDK", year: 2025, note: "Diagnostics, continuous profiling and cache performance." },
  ],
});

