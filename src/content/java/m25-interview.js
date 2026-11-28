// Java course, Module 25, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m25-interview",
  module: 25,
  title: "Module 25 interview questions",
  about: "ThreadPoolExecutor queue order, OOM factory risks, ForkJoinPool work-stealing, CompletableFuture & synchronizers",
  basic: [
    a("Why does `Executors.newFixedThreadPool(n)` risk `OutOfMemoryError` in production?", "basic", [
      "It pairs `n` threads with an **unbounded `LinkedBlockingQueue` (`Integer.MAX_VALUE`)**. If tasks submit faster than `n` threads finish (e.g., slow downstream DB), queued task objects accumulate until JVM heap exhausts. Conversely, `newCachedThreadPool()` has unbounded thread creation (`Integer.MAX_VALUE`), risking OS thread exhaustion on bursts.",
    ]),
    a("In what order does `ThreadPoolExecutor` assign tasks across `corePoolSize`, `workQueue` and `maximumPoolSize`?", "basic", [
      "1) If `activeThreads < corePoolSize`, spawn a new thread immediately. 2) Else **enqueue into `workQueue`**. 3) Only if the queue is **full** AND `activeThreads < maximumPoolSize`, spawn a thread up to `max`. 4) If queue is full AND at `max`, invoke `RejectedExecutionHandler` (`AbortPolicy`, `CallerRunsPolicy`, etc.).",
    ]),
    a("Compare `CountDownLatch`, `CyclicBarrier` and `Semaphore`.", "basic", [
      "`CountDownLatch(N)` is a **one-shot** gate waiting for `N` `countDown()` calls (never resets). `CyclicBarrier(N)` is a **reusable** rendezvous where `N` threads block at `.await()` until all arrive, optionally running a barrier action before resetting for the next cycle. `Semaphore(P)` bounds concurrency to at most `P` concurrent holders via `acquire()`/`release()`.",
    ]),
  ],
  intermediate: [
    a("Why shouldn't you execute blocking HTTP or JDBC calls inside `parallelStream()` or no-arg `CompletableFuture.supplyAsync()`?", "intermediate", [
      "Both default to **`ForkJoinPool.commonPool()`**, which sizes strictly for **CPU cores (`processors - 1`)**. Blocking those few shared daemon threads on slow network sockets stalls parallel computation and unrelated async completions across the entire JVM! Pass a dedicated executor or `Executors.newVirtualThreadPerTaskExecutor()` instead.",
    ]),
    a("Explain the difference between `thenApply` and `thenCompose` (and `thenCombine`) in `CompletableFuture`.", "intermediate", [
      "`thenApply(fn)` transforms a value synchronously (`T -> U`, like `Stream.map`). `thenCompose(fn)` flattens an asynchronous function returning another `CompletableFuture<U>` (`T -> CF<U>`, like `Stream.flatMap`). `thenCombine(otherCf, fn)` merges two independent futures running in parallel once both finish.",
    ], code(`import java.util.concurrent.CompletableFuture;\npublic class CfPick {\n    public static void main(String[] args) {\n        var a = CompletableFuture.completedFuture(10);\n        var b = CompletableFuture.completedFuture(20);\n        System.out.println(a.thenCombine(b, Integer::sum).thenApply(x -> x * 2).join());\n    }\n}`, "60", { filename: "CfPick.java" })),
    a("Why must exceptions be caught inside tasks passed to `ScheduledExecutorService.scheduleAtFixedRate`?", "intermediate", [
      "Any uncaught `RuntimeException`/`Error` thrown from a scheduled periodic task causes `ScheduledExecutorService` to **silently cancel all future executions** of that schedule without alerting callers unless you inspect the `ScheduledFuture`!",
    ]),
  ],
  advanced: [
    a("How does `ForkJoinPool`'s work-stealing deque reduce contention during recursive divide-and-conquer?", "advanced", [
      "Each worker thread keeps a double-ended queue (`WorkQueue`). Pushing/popping its own child sub-tasks runs LIFO at the **head** (local cache-warm, zero locking), whereas idle worker threads steal older larger sub-tasks FIFO from the **tail** of busy workers—minimizing head/tail contention cleanly while keeping cores balanced.",
    ]),
    a("When is `CopyOnWriteArrayList` a win—and when does it become a major GC/latency bottleneck?", "advanced", [
      "Because every mutation copies the entire backing `Object[]` under lock while reads/iterators traverse lock-free snapshots cleanly without `ConcurrentModificationException`, `CopyOnWriteArrayList` shines strictly for **small, read-99.9% lists** (observer listeners, route tables). Frequent `.add()` calls turn into `O(n)` memory-copy storms.",
    ]),
  ],
  takeaways: [
    "Understand queueing semantics before tuning pools, keep `commonPool()` non-blocking, compose `CompletableFuture` cleanly with explicit executors and timeouts, and choose the lightest safe synchronizer.",
  ],
  next: {
    id: "m26-overview",
    label: "Next: Module 26 — Virtual Threads & Modern Java Concurrency",
    connection: "Step into Java 21–26+ Project Loom: Virtual Threads, carrier unmounting, Java 24 pinning fixes, ScopedValue and Structured Concurrency.",
  },
  references: [
    { title: "Java Concurrency in Practice & JDK Executor Javadoc", author: "Goetz / Lea", year: 2024, note: "ThreadPoolExecutor, ForkJoin, CompletableFuture and synchronizers." },
  ],
});

