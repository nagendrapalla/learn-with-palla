// Java course, Module 25 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m25-overview",
  module: 25,
  title: "Module 25: Modern Concurrency — Executors, ForkJoin, Synchronizers and CompletableFuture",
  subtitle: "ThreadPoolExecutor internals, OOM pool traps, ForkJoinPool work-stealing, CompletableFuture and synchronizers",
  intro:
    "Spawning raw `new Thread(...)` per incoming request wastes OS memory and scheduling overhead. java.util.concurrent replaces ad-hoc threads with managed Executors, ForkJoin work-stealing queues, composable CompletableFuture pipelines and industrial synchronizers.",
  objectives: [
    "Trace ThreadPoolExecutor sizing (corePoolSize, queue, maxPoolSize, rejection policies) and avoid unbounded Executors OOM traps",
    "Understand ForkJoinPool work-stealing deques and why CPU-bound commonPool() must never run blocking I/O",
    "Compose non-blocking async pipelines cleanly with CompletableFuture (thenApply vs thenCompose, allOf, handle, orTimeout)",
    "Choose CountDownLatch, CyclicBarrier, Phaser, Semaphore, BlockingQueue and CopyOnWriteArrayList intentionally",
  ],
  fits:
    "Modules 23–24 explained locks and JMM; Module 25 builds production concurrency pipelines cleanly before Java 21+ Virtual Threads & Structured Concurrency (Module 26).",
  before: ["m24-review"],
  beforeNotes: ["Remember that Executor submission establishes happens-before between submit() and task execution cleanly."],
  ids: [
    "m25-executors-and-pools",
    "m25-forkjoin-and-workstealing",
    "m25-completablefuture",
    "m25-synchronizers-and-queues",
    "m25-review",
    "m25-interview",
  ],
  notes: [
    "ExecutorService lifecycle (Java 19 AutoCloseable), ThreadPoolExecutor parameters, OOM traps and ScheduledExecutorService.",
    "ForkJoinPool work-stealing deques, RecursiveTask divide-and-conquer and commonPool() starvation traps.",
    "CompletableFuture stages (Apply vs Compose, Combine, allOf/anyOf), *Async executor selection, exceptionally/handle and orTimeout.",
    "CountDownLatch vs CyclicBarrier vs Phaser, Semaphore permits, BlockingQueues and CopyOnWriteArrayList.",
    "A recap, MiniAsyncPipelineApp mini project, commonPool blocking + shutdownNow leak case and a 15-question quiz.",
    "Interview questions on ThreadPoolExecutor order, newFixedThreadPool OOM, ForkJoin vs ThreadPoolExecutor and CompletableFuture.",
  ],
  aside: [
    "Java 19+ ExecutorService extends AutoCloseable!",
    "In modern Java, `try (ExecutorService exec = Executors.newFixedThreadPool(4)) { ... }` automatically triggers ordered `shutdown()` and awaits task termination cleanly when exiting the `try` block!",
  ],
  takeaways: [
    "Module 25 has four lessons, a review with mini project and quiz, and an interview page.",
    "Tested pool/future/synchronizer helpers compile into the Module 25 practice pack.",
  ],
  next: {
    id: "m25-executors-and-pools",
    connection: "Start with ExecutorService AutoCloseable lifecycles and ThreadPoolExecutor's queue-before-max surprise.",
  },
});

