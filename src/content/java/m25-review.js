// Java course, Module 25 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m25-review",
  module: 25,
  title: "Module 25 review: Executors, ForkJoin, Synchronizers & CompletableFuture",
  intro:
    "Check that you understand ThreadPoolExecutor queue-before-max ordering and OOM factory risks, ForkJoinPool work-stealing, CompletableFuture composition/timeouts, and java.util.concurrent synchronizers.",
  objectives: [
    "Summarise all four lessons of Module 25 from memory",
    "Build AsyncFanoutApp.java combining a Semaphore rate limit, CompletableFuture fan-out, custom pool and timeout fallback",
    "Explain why newFixedThreadPool OOMs on bursts and why blocking I/O inside commonPool stalls unrelated streams",
    "Score at least 12 out of 15 on the Module 25 assessment",
  ],
  ids: [
    "m25-executors-and-pools",
    "m25-forkjoin-and-workstealing",
    "m25-completablefuture",
    "m25-synchronizers-and-queues",
  ],
  notes: [
    "ThreadPoolExecutor fills core -> workQueue -> max -> RejectedExecutionHandler; bounded queues prevent OOM; ExecutorService is AutoCloseable since Java 19.",
    "ForkJoinPool uses per-worker work-stealing deques (LIFO self, FIFO steal); call right.fork(), left.compute(), right.join(); keep commonPool CPU-bound.",
    "CompletableFuture uses thenApply (map), thenCompose (flatMap async), thenCombine, allOf, handle/exceptionally, and orTimeout/completeOnTimeout.",
    "CountDownLatch (1-shot), CyclicBarrier/Phaser (reusable phases), Semaphore (permits), ArrayBlockingQueue (bounded), CopyOnWriteArrayList (rare writes).",
  ],
  project: {
    short: "Semaphore-Guarded CompletableFuture Fan-Out",
    block: {
      title: "AsyncFanoutApp.java",
      goal: "Build an async fan-out runner processing 4 tasks through a dedicated Virtual Thread / bounded executor limited to 2 simultaneous executions via `Semaphore(2)`, applying `completeOnTimeout`, and summing completed results via `allOf`.",
      requirements: [
        "Execute async tasks on an explicit `ExecutorService` inside `try-with-resources` (never blocking `commonPool()`)",
        "Gate concurrent execution strictly via `Semaphore(2)` releasing in `finally`",
        "Wait with `CompletableFuture.allOf` and collect exact total cleanly",
      ],
      steps: [
        "Construct `Semaphore limit = new Semaphore(2)` and track `AtomicInteger activePeak` cleanly.",
        "Launch 4 `CompletableFuture.supplyAsync(..., pool)` stages returning `10` each.",
        "Join with `allOf` and verify `sum == 40` and `activePeak <= 2`.",
      ],
      starter: {
        filename: "AsyncFanoutApp.java",
        code: `import java.util.concurrent.*;\n\npublic class AsyncFanoutApp {\n    public static void main(String[] args) {\n        // TODO: run 4 async stages capped at concurrency 2 via Semaphore + allOf\n    }\n}\n`,
      },
      stretch: [
        "Inject one intentionally failing stage and recover cleanly via `.exceptionally(ex -> 0)`.",
        "Collect per-task latency with `System.nanoTime()` cleanly.",
      ],
      solution: {
        filename: "AsyncFanoutApp.java",
        output: "Sum: 40\nPeak<=2: true",
        code: `import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.AtomicInteger;\n\npublic class AsyncFanoutApp {\n    public static void main(String[] args) {\n        Semaphore sem = new Semaphore(2);\n        AtomicInteger cur = new AtomicInteger(), peak = new AtomicInteger();\n        try (ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor()) {\n            List<CompletableFuture<Integer>> fs = List.of(1, 2, 3, 4).stream().map(id ->\n                CompletableFuture.supplyAsync(() -> {\n                    sem.acquireUninterruptibly();\n                    try {\n                        int now = cur.incrementAndGet();\n                        peak.accumulateAndGet(now, Math::max);\n                        try { Thread.sleep(20); } catch (InterruptedException ignored) {}\n                        return 10;\n                    } finally {\n                        cur.decrementAndGet();\n                        sem.release();\n                    }\n                }, exec).completeOnTimeout(0, 1, TimeUnit.SECONDS)\n            ).toList();\n            CompletableFuture.allOf(fs.toArray(CompletableFuture[]::new)).join();\n            int sum = fs.stream().mapToInt(CompletableFuture::join).sum();\n            System.out.println("Sum: " + sum);\n            System.out.println("Peak<=2: " + (peak.get() <= 2));\n        }\n    }\n}`,
      },
      solutionNote:
        "Combining Virtual Threads for concurrency + Semaphore for bounded external concurrency limits gives effortless scalability without thread starvation!",
    },
  },
  real: {
    lead: "In microservice outages, default Executor traps cause two classic meltdowns: unbounded queues eating heap (OOM) and blocking calls inside CompletableFuture stalling parallelStream() globally.",
    helps: [
      t("Explicit bounded ThreadPoolExecutor surfaces overload fast", "With ArrayBlockingQueue + CallerRunsPolicy or AbortPolicy, overloaded nodes shed load cleanly instead of swapping to death with millions of queued objects."),
      t("Dedicated I/O Executors isolate commonPool()", "Passing explicit Executor parameters to supplyAsync keeps ForkJoinPool.commonPool() snappy for CPU tasks across the JVM."),
    ],
    title: "Why Executors.newFixedThreadPool and unconfigured supplyAsync() cause cascading timeouts",
    text: "Calling `Executors.newFixedThreadPool(16)` backs your pool with a `LinkedBlockingQueue` of size `Integer.MAX_VALUE` (2 billion slots!). When a downstream database stalls, incoming HTTP threads keep pushing heavy payloads into memory endlessly until Garbage Collection freezes and **OutOfMemoryError** crashes the node. Similarly, writing `CompletableFuture.supplyAsync(() -> dbCall())` without an executor argument quietly runs blocking socket I/O inside `ForkJoinPool.commonPool()`, starving every `parallelStream()` and sibling async pipeline JVM-wide.",
    takeaway: "Use bounded `ThreadPoolExecutor` queues for platform pools, pass explicit executors to `CompletableFuture.*Async`, or leverage Virtual Threads + `Semaphore` limits (Module 26).",
    tryIt: [
      "Check every `CompletableFuture.supplyAsync(...)` in production code for an explicit `Executor` second argument.",
    ],
  },
  quiz: [
    q("concept", "Given `new ThreadPoolExecutor(2, 5, 60s, new ArrayBlockingQueue<>(10))`, when does task submission spawn a **3rd** worker thread?", [
      "Only AFTER 2 core threads are busy AND all 10 queue slots are full (the 13th concurrent task spawns thread #3!).",
      "Immediately on the 3rd submitted task.",
      "Never—maximumPoolSize is ignored unless priority queue is used.",
      "Every 60 seconds.",
    ], 0, "ThreadPoolExecutor queues up to capacity BEFORE expanding beyond corePoolSize."),
    q("concept", "Why can `Executors.newFixedThreadPool(8)` trigger `OutOfMemoryError` under slow-consumer bursts, whereas `Executors.newCachedThreadPool()` can fail with thread-creation OOM?", [
      "newFixedThreadPool queues up to Integer.MAX_VALUE tasks in heap; newCachedThreadPool spawns up to Integer.MAX_VALUE OS threads immediately on burst.",
      "Both reject tasks after 8 items.",
      "newFixedThreadPool allocates 1GB stacks per thread.",
      "newCachedThreadPool uses BlockingQueues.",
    ], 0, "Bound BOTH thread count and queue capacity in production platform pools."),
    q("concept", "How did **Java 19** simplify cleaning up short-lived `ExecutorService` instances?", [
      "ExecutorService extends AutoCloseable cleanly—try (ExecutorService exec = ...) automatically shuts down and awaits termination on block exit.",
      "Pools no longer keep JVM alive.",
      "shutdownNow() runs every minute automatically.",
      "submit() returns Thread instead of Future.",
    ], 0, "try-with-resources eliminates dangling pool leaks cleanly."),
    q("concept", "Why does `ForkJoinPool` assign each worker its own **double-ended queue (deque)** instead of one shared global queue?", [
      "Workers push/pop child subtasks LIFO locally (cache-hot, zero lock contention) while idle threads steal FIFO from the tail of busy workers.",
      "Only LIFO ordering is legal in Java.",
      "Deques prevent RecursiveTask return values.",
      "Global queues cannot store Runnables.",
    ], 0, "Work-stealing keeps CPU cores saturated with minimal inter-thread synchronization."),
    q("concept", "When decomposing work inside `RecursiveTask.compute()`, why should you write `right.fork(); T a = left.compute(); T b = right.join();` rather than forking both and joining left first?", [
      "Running left.compute() directly reuses the current thread immediately instead of parking it while waiting in queues.",
      "left.fork() throws UnsupportedOperationException.",
      "right.fork() returns Void.",
      "Both behave identically.",
    ], 0, "Reusing the worker stack on one branch halves queue pushes and maximizes locality."),
    q("concept", "What is the key semantic difference between `CompletableFuture.thenApply` and `CompletableFuture.thenCompose`?", [
      "thenApply transforms a value synchronously (T -> U); thenCompose flattens another asynchronous CompletableFuture-returning step (T -> CompletableFuture<U>).",
      "thenCompose discards exceptions.",
      "thenApply always spawns a brand-new OS thread.",
      "thenCompose runs stages in reverse.",
    ], 0, "Just like Stream.map vs Stream.flatMap."),
    q("concept", "How do `CompletableFuture.orTimeout(2, SECONDS)` and `.completeOnTimeout(fallback, 2, SECONDS)` differ?", [
      "orTimeout completes exceptionally with TimeoutException; completeOnTimeout resolves normally with the supplied fallback value.",
      "Both always throw TimeoutException.",
      "completeOnTimeout cancels OS sockets immediately cleanly without threads.",
      "orTimeout retries automatically.",
    ], 0, "Pick orTimeout for strict failure SLAs vs completeOnTimeout for graceful degraded defaults."),
    q("concept", "Which synchronizer CANNOT reset its count back up once it hits `0`, vs which synchronizer resets cleanly per generation?", [
      "CountDownLatch is one-shot (stays at 0); CyclicBarrier resets automatically after each barrier trip (and runs optional barrier action).",
      "CyclicBarrier is one-shot; CountDownLatch resets automatically.",
      "Semaphore resets every 10 seconds.",
      "Phaser only runs once.",
    ], 0, "Reach for CyclicBarrier or Phaser when rounds repeat."),

    qs("Code runs `CompletableFuture.supplyAsync(() -> blockingHttp())` (no executor argument) inside a service using `parallelStream()` extensively.",
      "What risk is introduced?", [
        "Both share ForkJoinPool.commonPool(); blocking I/O inside supplyAsync starves CPU workers across parallelStream() JVM-wide.",
        "parallelStream() cancels CompletableFutures.",
        "No risk—supplyAsync always uses Virtual Threads automatically.",
        "JVM increases commonPool to 5,000 threads.",
      ], 0, "Pass a dedicated I/O executor (or Virtual Threads) into supplyAsync."),
    qs("A `ScheduledExecutorService` task scheduled every 1 second throws `NullPointerException` on iteration 1.",
      "What happens to iterations 2, 3 and 4?", [
        "All subsequent executions of that scheduled task are silently cancelled by the scheduler!",
        "It continues running every 1 second printing stack traces automatically.",
        "The whole JVM exits with exit code 1.",
        "ScheduledExecutorService retries immediately in 1ms.",
      ], 0, "Always wrap periodic runnables cleanly inside try { ... } catch (Throwable t) { log(t); }."),
    qs("Thread submits tasks faster than workers drain a bounded `ArrayBlockingQueue` configured with `ThreadPoolExecutor.CallerRunsPolicy`.",
      "What happens to excess tasks cleanly?", [
        "The submitting producer thread executes the excess task synchronously itself, applying automatic natural backpressure without dropping work.",
        "Throws RejectedExecutionException.",
        "Silently discards the oldest item.",
        "Creates an unbounded overflow list.",
      ], 0, "CallerRunsPolicy gives zero-config backpressure when callers can tolerate temporary throttling."),
    qs("Code builds `new ThreadPoolExecutor(4, 20, 60L, SECONDS, new LinkedBlockingQueue<>())` expecting threads `5..20` to spawn during heavy traffic.",
      "Why do threads never scale past `4`?", [
        "Default LinkedBlockingQueue is unbounded (capacity Integer.MAX_VALUE), so queue rejection never occurs to trigger scaling toward max=20.",
        "max must exceed 100.",
        "LinkedBlockingQueue disables keepAliveTime.",
        "ThreadPoolExecutor ignores max if queue is non-empty.",
      ], 0, "Always pair maximumPoolSize > corePoolSize with a BOUNDED queue (ArrayBlockingQueue or SynchronousQueue)!"),

    q("advanced", "Why does `CopyOnWriteArrayList` degrade catastrophically if used as a concurrent producer/consumer list with frequent `.add()` calls?", [
      "Every single add()/set()/remove() acquires an internal lock and allocates + copies the ENTIRE underlying Object[] array (O(n) per write).",
      "Iterators lock every element individually.",
      "It forbids storing more than 16 items.",
      "It spawns a thread per add().",
    ], 0, "Reserve CopyOnWriteArrayList strictly for tiny, infrequently updated listener/config lists."),
    q("advanced", "Explain why `BlockingQueue.drainTo(list, max)` improves consumer throughput over looping `poll()` N times.", [
      "drainTo transfers up to max elements cleanly under a single internal lock/guard acquisition rather than locking/unlocking on every individual item.",
      "drainTo runs asynchronously on GPU.",
      "poll() copies the entire queue every call.",
      "drainTo bypasses JMM visibility safely without memory fences.",
    ], 0, "Batch draining reduces lock acquisition overhead across producer/consumer queues."),
    q("advanced", "When using `CompletableFuture.allOf(f1, f2, f3)`, how do you retrieve typed results cleanly once `allOf(...).join()` finishes?", [
      "Call f1.join(), f2.join(), f3.join() directly afterward—allOf returns CompletableFuture<Void>, and individual futures already contain completed values.",
      "Cast allOf().join() directly to List<T>.",
      "Call f1.getNow(null) unconditionally discarding errors.",
      "allOf populates a static global array.",
    ], 0, "Use allOf as the completion barrier, then extract results via CompletableFuture::join."),
  ],
  takeaways: [
    "Bound queue sizes explicitly on platform pools, never block `commonPool()`, combine `CompletableFuture` cleanly with timeouts and explicit executors, and match synchronizers to the exact coordination pattern.",
  ],
  next: {
    id: "m25-interview",
    label: "Next: Module 25 interview questions",
    connection: "Practise concurrency architecture & thread-pool interviews before stepping into Project Loom Virtual Threads (Module 26).",
  },
  references: [
    { title: "Java Concurrency in Practice & JDK Executor/CF API", author: "Goetz / Lea", year: 2024, note: "ThreadPoolExecutor queuing, ForkJoin work-stealing and CompletableFuture." },
  ],
});

