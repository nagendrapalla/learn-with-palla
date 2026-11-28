// Java course, Module 26 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m26-overview",
  module: 26,
  title: "Module 26: Virtual Threads and Modern Java Concurrency",
  subtitle: "Project Loom Virtual Threads, carrier unmounting, Java 24 pinning fix, ScopedValue and Structured Concurrency",
  intro:
    "Platform threads map 1:1 to heavyweight OS threads, forcing developers into callback/reactive spaghetti just to handle 50,000 concurrent sockets. Project Loom (Java 21+) gives you lightweight M:N JVM-scheduled Virtual Threads—plus ScopedValue (Java 25 JEP 506) and Structured Concurrency preview evolution.",
  objectives: [
    "Understand M:N Virtual Thread mounting/unmounting on ForkJoinPool carrier threads (and why NEVER to pool virtual threads)",
    "Diagnose carrier pinning (-Djdk.tracePinnedThreads / JFR jdk.VirtualThreadPinned) and see how Java 24 JEP 491 unpinned synchronized",
    "Replace leak-prone ThreadLocal inheritance with immutable, lexically bounded ScopedValue (Java 25 JEP 506)",
    "Distinguish finalized features (Virtual Threads 21, Unpin synchronized 24, ScopedValue 25) from preview Structured Concurrency (21–26+)",
  ],
  fits:
    "Module 25 taught platform thread pools and CompletableFuture async pipelines; Module 26 shows when straightforward blocking code on Virtual Threads replaces callback chains—and how JEP lifecycles protect correctness.",
  before: ["m25-review"],
  beforeNotes: ["Remember ThreadPoolExecutor sizing vs Semaphore concurrency limits before switching from pools to thread-per-task virtual executors."],
  ids: [
    "m26-virtual-threads-loom",
    "m26-pinning-and-synchronization",
    "m26-scopedvalues-and-structured",
    "m26-review",
    "m26-interview",
  ],
  notes: [
    "Java 21 JEP 444 Virtual Threads: M:N heap continuation stacks, mounting/unmounting, Executor per-task and CPU-bound limits.",
    "Carrier thread pinning, ReentrantLock workaround on Java 21–23, Java 24 JEP 491 synchronized unpinning and JFR diagnostics.",
    "ThreadLocal memory leaks vs Java 25 JEP 506 ScopedValue and Structured Concurrency (preview lifecycle across Java 21–26+).",
    "A recap, VirtualFanoutSemaphoreApp mini project, pinning + ThreadLocal bloat real-world case and a 15-question quiz.",
    "Interview questions on Virtual vs Platform threads, why not pool Virtual Threads, JEP 491 pinning, ScopedValue and StructuredTaskScope.",
  ],
  aside: [
    "Limit concurrency with Semaphore—NEVER pool Virtual Threads!",
    "Virtual Threads are not faster at CPU math—they make waiting on I/O cheap cleanly. Spawn a fresh Virtual Thread per task (`Executors.newVirtualThreadPerTaskExecutor()`) and cap downstream DB/API concurrency via `Semaphore(maxPermits)`.",
  ],
  takeaways: [
    "Module 26 has three lessons, a review with mini project and quiz, and an interview page.",
    "Tested Virtual Thread, pinning-free concurrency and ScopedValue (Java 25+) helpers compile into the Module 26 practice pack.",
  ],
  next: {
    id: "m26-virtual-threads-loom",
    connection: "Start with Java 21 JEP 444 Virtual Threads, carrier scheduling and unmounting on blocking I/O.",
  },
});

