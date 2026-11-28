// Java course, Module 32 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m32-overview",
  module: 32,
  title: "Module 32: Advanced Java Projects",
  subtitle: "Ten demanding Pure Core Java capstone systems combining internals, concurrency, Loom, JFR, Gatherers and locks",
  intro:
    "Level 3 culminates in ten serious Core Java engineering projects—each solving a classic production backend challenge with zero external frameworks: web crawlers, TTL/LRU thread-safe caches, concurrent log pipelines, binary TCP KV stores, async retry orchestrators, task schedulers, JVM diagnostic probes, custom Spliterator/Gatherers, annotation CLI routers and lock-free sliding-window limiters.",
  objectives: [
    "Architect concurrent data structures, pools, semaphores, Virtual Threads and CAS atomics cleanly without deadlocks or races",
    "Combine Java 21–26+ enhancements (Gatherers, HttpClient AutoCloseable, ThreadMXBean, Records, Sealed types) naturally in real builds",
    "Validate timing, concurrency bounds and network protocols deterministically using loopback endpoints and injected clocks",
  ],
  fits:
    "Module 32 finishes the Pure Core Java curriculum by proving everything from Level 3 internals, JMM, Virtual Threads, JVM Diagnostics and Java 8–27 Evolution works together cleanly.",
  before: ["m31-review"],
  beforeNotes: ["Complete Modules 22–31 so ConcurrentHashMap, StampedLock/CAS, JMM happens-before, Virtual Threads, Gatherers and ThreadMXBean feel second nature."],
  ids: [
    "m32-web-crawler",
    "m32-lru-ttl-cache",
    "m32-log-pipeline",
    "m32-kv-store",
    "m32-async-orchestrator",
    "m32-task-scheduler",
    "m32-jvm-diagnostics",
    "m32-spliterator-gatherer",
    "m32-reflection-router",
    "m32-rate-limiter",
    "m32-interview",
  ],
  notes: [
    "High-throughput concurrent web crawler: loopback HttpServer site graph, HttpClient, ConcurrentHashMap dedup & Virtual Threads + Semaphore.",
    "Thread-safe in-memory LRU and TTL cache engine: LinkedHashMap/StampedLock or ReentrantLock, injected Clock TTL expiry & O(1) eviction.",
    "Multi-threaded log ingestion and aggregation pipeline: producer-consumer BlockingQueue, parallel consumer workers & LongAdder/ConcurrentHashMap stats.",
    "Socket-based key-value store: length/line TCP protocol, Virtual Thread handlers & ConcurrentHashMap atomic SET/GET/DEL.",
    "CompletableFuture async workflow and retry orchestrator: async exponential/clean backoff, compose/exceptionally retries & timeout recovery.",
    "Dependency-free scheduled task engine: PriorityBlockingQueue / DelayQueue timer scheduler, injected clock/delay & graceful close.",
    "JVM memory and thread diagnostic utility: MemoryMXBean, ThreadMXBean deadlock detection & JFR health snapshot.",
    "Custom Spliterator and Stream Gatherer data pipeline: batched Spliterator characteristics & Java 24 Stream Gatherers.",
    "Annotation and reflection-driven CLI command router: @Command/@Flag runtime discovery, type conversion & dispatcher.",
    "Lock-free sliding-window rate limiter: AtomicReference / CAS monotonic ring timestamps & zero-lock admit checks.",
    "Principal Core Java synthesis interview questions across concurrency, GC, JMM, Loom and modern JDK upgrades.",
  ],
  aside: [
    "Deterministic self-contained tests",
    "Every Module 32 solution compiles and runs cleanly on standalone JDK 24–26+ using loopback sockets, `Clock.fixed` / monotonic ticks and clean shutdowns.",
  ],
  takeaways: [
    "Module 32 delivers ten production-grade Core Java architecture projects plus a final synthesis interview page.",
    "Once you complete these ten builds, you've mastered Pure Core Java from basics through modern JDK internals.",
  ],
  next: {
    id: "m32-web-crawler",
    connection: "Start Project 1: build a high-throughput concurrent web crawler over a local loopback HTTP site graph.",
  },
});

