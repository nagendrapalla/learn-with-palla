// Java course, Module 29, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m29-interview",
  module: 29,
  title: "Module 29 interview questions",
  about: "jcmd & thread/heap triage, JFR & Java 25 sampling, Microbenchmarking traps & Mechanical Sympathy",
  basic: [
    a("Which JDK tools do you use first to inspect high CPU, GC pause spikes, deadlocks and heap leaks on a running JVM?", "basic", [
      "`jps` finds the Java PID; `jstat -gcutil <pid> 1000` monitors live Gen/Metaspace percentages; `jcmd <pid> Thread.print` (or `Thread.dump_to_file -format=json` to include Virtual Threads cleanly!) snapshots threads & locks; `jcmd <pid> GC.class_histogram` inspects class counts quickly before capturing full `.hprof` heap dumps (`GC.heap_dump`) or continuous JFR (`JFR.start`/`JFR.dump`).",
    ]),
    a("Why does capturing ONE thread dump often mislead an outage diagnosis?", "basic", [
      "One snapshot catches healthy busy threads mid-method looking like they're 'stuck'. Capturing **3–5 dumps 5 seconds apart** proves whether threads actually progressed, swapped locks, or stayed wedged on the exact same line and lock monitor address (`BLOCKED` / `WAITING`).",
    ]),
    a("What is **Java Flight Recorder (JFR)** and why is it safe to leave running continuously in production?", "basic", [
      "JFR is HotSpot's built-in low-overhead binary telemetry recorder writing events lock-free into thread-local ring buffers rather than injecting expensive heavyweight instrumentation—running comfortably around **~1% overhead** continuously in production.",
    ]),
  ],
  intermediate: [
    a("In a heap dump analyzer like Eclipse MAT, explain **Shallow Size** vs **Retained Size**.", "intermediate", [
      "**Shallow Size** counts only the memory allocated directly for that object's header and fields (~48 bytes for a `HashMap`). **Retained Size** (Dominator Tree metric) sums every child object exclusively reachable through that object that GC could reclaim immediately if that single reference dropped—exposing which single static cache or session holds gigabytes!",
    ]),
    a("Why do naive `System.nanoTime()` microbenchmark loops lie so dramatically in HotSpot?", "intermediate", [
      "1) Without warmup, you time Interpreter/C1 compile costs cleanly mixed with execution. 2) **Dead-Code Elimination (DCE)** deletes computations whose return values are never consumed. 3) **Constant Folding** evaluates fixed literal inputs once at JIT compile time (`O(1)`). 4) **Coordinated Omission** hides queuing pauses in sequential loops. Real benchmarks use **JMH** (`Blackhole`, `@State`, warmup forks).",
    ]),
    a("Why is iterating `int[][]` row-major (`for (row) for (col)`) much faster than column-major (`for (col) for (row)`)?", "intermediate", [
      "Each `int[]` row stores primitive integers contiguously, streaming sequentially into 64-byte **CPU L1/L2 cache lines** cleanly via hardware prefetching. Column traversal jumps across different row heap arrays on every inner iteration, flooding cache misses.",
    ]),
  ],
  advanced: [
    a("Explain **False Sharing** in concurrent counters and how Java (`LongAdder` / `@Contended`) prevents it.", "advanced", [
      "CPUs transfer memory in **64-byte cache lines**. If Thread 1 increments `counterA` and Thread 2 increments adjacent `counterB` residing inside the *same* 64-byte cache line, hardware MESI cache coherency invalidates both cores' L1 lines continuously despite zero shared Java state! `LongAdder` (built with internal `@Contended` padding) pads striped cells cleanly across separate cache lines.",
    ], code(`import java.util.concurrent.atomic.LongAdder;\npublic class AdderExample {\n    public static void main(String[] args) {\n        LongAdder a = new LongAdder();\n        a.add(42);\n        System.out.println(a.sum());\n    }\n}`, "42", { filename: "AdderExample.java" })),
    a("What changed for **JFR** in **Java 25 (JEPs 509, 518 & 520)**?", "advanced", [
      "**JEP 518 (JFR Cooperative Sampling)** improved stack-sampling accuracy safely cleanly minimizing safepoint bias; **JEP 509** introduced experimental Linux CPU-time profiling (`jdk.CPUTimeSample`) capturing true on-CPU cycles; **JEP 520** added built-in declarative JFR Method Timing & Tracing without external bytecode agents.",
    ]),
  ],
  takeaways: [
    "Use `jcmd`, `jstat`, `Thread.dump_to_file` and JFR to find actual bottlenecks, measure strictly with warmup & sinks (or JMH), and eliminate unnecessary heap churn & cache misses.",
  ],
  next: {
    id: "m30-overview",
    label: "Next: Module 30 — JPMS & Advanced Core Java APIs",
    connection: "Explore Jigsaw module-info.java encapsulation, jlink/jpackage runtimes, Foreign Function & Memory (FFM) API replacing Unsafe, ProcessHandle and Core Security.",
  },
  references: [
    { title: "HotSpot JFR, jcmd, JMH & OpenJDK JEPs 509/518/520", author: "Oracle & OpenJDK", year: 2025, note: "Diagnostics, cooperative sampling and performance engineering." },
  ],
});

