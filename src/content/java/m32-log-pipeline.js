// Module 32, Project 3: Multi-threaded log ingestion and aggregation pipeline.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-log-pipeline",
  n: 162,
  base: 159,
  module: 32,
  title: "Project 3: Multi-threaded log ingestion and aggregation pipeline",
  subtitle: "Bounded ArrayBlockingQueue backpressure, poison-pill shutdown, ConcurrentHashMap & LongAdder",
  intro:
    "Build a high-throughput concurrent log pipeline separating producers from worker parsers via a bounded ArrayBlockingQueue, shutting workers down cleanly via sentinel poison pills, and accumulating thread-safe service counts without hot-counter contention using LongAdder.",
  uses: "Modules 17, 22, 23 and 25: Pattern parsing, Bounded BlockingQueue, Poison Pill shutdown & ConcurrentHashMap + LongAdder",
  minutes: 30,
  objectives: [
    "Prevent heap OOM under burst ingestion cleanly using bounded ArrayBlockingQueue",
    "Coordinate multi-worker shutdown cleanly using dedicated POISON sentinel strings (one per worker!)",
    "Accumulate per-level & per-service metrics contention-free with ConcurrentHashMap.computeIfAbsent(..., _ -> new LongAdder())",
  ],
  plan: [
    p("Simulate multiple concurrent producer streams feeding a capacity-64 `ArrayBlockingQueue<String>` drained cleanly by 3 Virtual Thread parser workers."),
    h3("Pipeline Pieces"),
    table(["Stage", "Component"],
      ["Queue", "`ArrayBlockingQueue<String>(64)` providing backpressure on `put()`"],
      ["Shutdown", "Sentinel `\"__POISON__\"` string (enqueued once per worker after producers finish cleanly)"],
      ["Aggregator", "`ConcurrentHashMap<String, LongAdder>` sorted at end for deterministic report"],
    ),
  ],
  project: {
    title: "LogPipelineApp",
    goal: "Ingest simulated `[LEVEL] service` messages from 2 producer threads through a bounded `BlockingQueue` across 3 consumer threads cleanly using poison-pill shutdown and `LongAdder` tallies.",
    requirements: [
      "Use `ArrayBlockingQueue` (bounded capacity, never unbounded queue) with `.put()` and `.take()`",
      "Emit exact `WORKER_COUNT` poison pills after producers finish so all workers terminate cleanly",
      "Accumulate counts contention-free via `LongAdder` inside `ConcurrentHashMap`",
    ],
    steps: [
      "Launch 2 producer Virtual Threads enqueuing log lines, join producers cleanly.",
      "Push `WORKER_COUNT` poison pills cleanly once producers exit.",
      "Join all 3 worker Virtual Threads and print sorted counts.",
    ],
    starter: {
      filename: "LogPipelineApp.java",
      code: `import java.util.concurrent.*;\nimport java.util.concurrent.atomic.LongAdder;\n\npublic class LogPipelineApp {\n    public static void main(String[] args) throws InterruptedException {\n        // TODO: bounded ArrayBlockingQueue, producers -> poison pills -> 3 workers -> ConcurrentHashMap<String, LongAdder>\n    }\n}\n`,
    },
    stretch: [
      "Use `queue.drainTo(batch, 16)` cleanly inside workers to parse small batches under single locks.",
      "Add latency tracking (`maxLatencyNanos`) using `AtomicLong.accumulateAndGet` cleanly.",
    ],
    solution: {
      since: "22",
      filename: "LogPipelineApp.java",
      output: "Totals: {ERROR=20, INFO=40}",
      code: `import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.LongAdder;\n\npublic class LogPipelineApp {\n    private static final String POISON = "__POISON__";\n\n    public static void main(String[] args) throws InterruptedException {\n        int workers = 3;\n        BlockingQueue<String> queue = new ArrayBlockingQueue<>(32);\n        var counts = new ConcurrentHashMap<String, LongAdder>();\n\n        List<Thread> workerThreads = new ArrayList<>();\n        for (int i = 0; i < workers; i++) {\n            workerThreads.add(Thread.ofVirtual().start(() -> {\n                try {\n                    while (true) {\n                        String msg = queue.take();\n                        if (POISON.equals(msg)) break;\n                        counts.computeIfAbsent(msg, _ -> new LongAdder()).increment();\n                    }\n                } catch (InterruptedException e) {\n                    Thread.currentThread().interrupt();\n                }\n            }));\n        }\n\n        List<Thread> producers = new ArrayList<>();\n        for (int p = 0; p < 2; p++) {\n            producers.add(Thread.ofVirtual().start(() -> {\n                try {\n                    for (int i = 0; i < 20; i++) queue.put("INFO");\n                    for (int i = 0; i < 10; i++) queue.put("ERROR");\n                } catch (InterruptedException e) {\n                    Thread.currentThread().interrupt();\n                }\n            }));\n        }\n        for (Thread pt : producers) pt.join();\n        for (int i = 0; i < workers; i++) queue.put(POISON);\n        for (Thread wt : workerThreads) wt.join();\n\n        TreeMap<String, Long> sorted = new TreeMap<>();\n        counts.forEach((k, v) -> sorted.put(k, v.sum()));\n        System.out.println("Totals: " + sorted);\n    }\n}`,
    },
    solutionNote:
      "One poison pill per worker (NEVER putting just one poison pill for 3 workers!) guarantees all remaining consumers exit cleanly.",
  },
  extend: [
    "Stream real rotated files from NIO.2 `Files.lines` cleanly inside producers.",
    "Track per-second rolling error-rate alerts via `AtomicLong` window timestamps.",
  ],
  takeaways: [
    "Bound ingestion queues explicitly with `ArrayBlockingQueue` and enqueue `N` poison pills for `N` consumer workers.",
    "Use `ConcurrentHashMap.computeIfAbsent(..., _ -> new LongAdder()).increment()` for contention-free counters.",
  ],
  next: {
    id: "m32-kv-store",
    connection: "Next project: implement a TCP socket-based concurrent In-Memory Key-Value Store.",
  },
  references: [
    { title: "Java Concurrency in Practice — Producer-Consumer & Poison Pills", author: "Brian Goetz", year: 2006, note: "Bounded queues and clean shutdown protocols." },
  ],
});

