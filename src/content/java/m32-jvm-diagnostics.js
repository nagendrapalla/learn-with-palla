// Module 32, Project 7: JVM memory and thread diagnostic utility.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-jvm-diagnostics",
  n: 166,
  base: 159,
  module: 32,
  title: "Project 7: JVM memory and thread diagnostic utility",
  subtitle: "MemoryMXBean, GarbageCollectorMXBean, ThreadMXBean deadlock scanner & JFR snapshot check",
  intro:
    "Build an embedded zero-agent JVM observability utility inspecting active Heap/Non-Heap pools, loaded classes, active GC collector names, Thread.State counts, deadlock checks (`findDeadlockedThreads()`), and JVM runtime version cleanly through standard java.lang.management beans.",
  uses: "Modules 27, 28 and 29: ManagementFactory MXBeans, Heap vs Metaspace metrics, Thread.State & JFR health checks",
  minutes: 30,
  objectives: [
    "Query Heap and Non-Heap memory pools cleanly through MemoryMXBean and MemoryPoolMXBean",
    "Inspect live thread state distributions & detect deadlocks safely without crashing when findDeadlockedThreads() returns null",
    "Enumerate active GarbageCollectorMXBeans cleanly (identifying G1/ZGC/Shenandoah collectors at runtime!)",
  ],
  plan: [
    p("Expose a single immutable `record HealthReport(...)` snapshot collected purely via `java.lang.management.ManagementFactory` cleanly."),
    h3("MXBeans Checked"),
    table(["Bean", "Collected metric"],
      ["`MemoryMXBean`", "Heap committed/used invariant check (`used <= max`)"],
      ["`GarbageCollectorMXBean`", "Active GC names count `> 0`"],
      ["`ThreadMXBean`", "Live `Thread.State` breakdown + `findDeadlockedThreads() == null`"],
      ["`ClassLoadingMXBean`", "Active loaded classes count `> 0`"],
    ),
  ],
  project: {
    title: "JvmDiagnosticsApp",
    goal: "Collect a structured `JvmReport` spanning Memory, Collector, ClassLoading and Thread states cleanly and verify all runtime invariants without fragile exact byte counts.",
    requirements: [
      "Null-guard `findDeadlockedThreads()` cleanly when zero deadlocks exist",
      "Group `dumpAllThreads(false, false)` states cleanly using Java streams",
      "Verify `Heap.used <= Heap.max`, `GC count >= 1`, `loadedClasses > 0`, and `RUNNABLE >= 1`",
    ],
    steps: [
      "Collect `MemoryMXBean`, `ClassLoadingMXBean`, `GarbageCollectorMXBean` and `ThreadMXBean` snapshots.",
      "Compute `hasHeap`, `hasGcs`, `hasLoadedClasses`, `deadlocked`, `hasRunnable` boolean health checks cleanly.",
      "Print clean structured report lines.",
    ],
    starter: {
      filename: "JvmDiagnosticsApp.java",
      code: `import java.lang.management.*;\n\npublic class JvmDiagnosticsApp {\n    public static void main(String[] args) {\n        // TODO: build zero-dependency ManagementFactory diagnostic health summary\n    }\n}\n`,
    },
    stretch: [
      "Emit a warning string automatically whenever heap usage exceeds `85%` of `getMax()` cleanly.",
      "Capture a live 1-second JFR `Recording` outputting recorded event counts cleanly.",
    ],
    solution: {
      filename: "JvmDiagnosticsApp.java",
      output: "Heap bounds valid: true\nGC beans present: true\nClasses loaded>0: true\nDeadlocked threads: 0\nMain RUNNABLE>=1: true",
      code: `import java.lang.management.*;\nimport java.util.*;\nimport java.util.stream.Collectors;\n\npublic class JvmDiagnosticsApp {\n    public static void main(String[] args) {\n        MemoryUsage heap = ManagementFactory.getMemoryMXBean().getHeapMemoryUsage();\n        boolean heapValid = heap.getCommitted() > 0 && (heap.getMax() < 0 || heap.getUsed() <= heap.getMax());\n        boolean hasGcs = !ManagementFactory.getGarbageCollectorMXBeans().isEmpty();\n        boolean classesOk = ManagementFactory.getClassLoadingMXBean().getLoadedClassCount() > 0;\n\n        ThreadMXBean tx = ManagementFactory.getThreadMXBean();\n        long[] dead = tx.findDeadlockedThreads();\n        int deadCount = dead == null ? 0 : dead.length;\n        Map<Thread.State, Long> states = Arrays.stream(tx.dumpAllThreads(false, false))\n            .collect(Collectors.groupingBy(ThreadInfo::getThreadState, Collectors.counting()));\n\n        System.out.println("Heap bounds valid: " + heapValid);\n        System.out.println("GC beans present: " + hasGcs);\n        System.out.println("Classes loaded>0: " + classesOk);\n        System.out.println("Deadlocked threads: " + deadCount);\n        System.out.println("Main RUNNABLE>=1: " + (states.getOrDefault(Thread.State.RUNNABLE, 0L) >= 1));\n    }\n}`,
    },
    solutionNote:
      "Note checking heap.getMax() < 0 handles JVM flags or collectors where max heap isn't reported numerically cleanly!",
  },
  extend: [
    "Expose the report over local loopback `HttpServer` (`/metrics`) cleanly as JSON/Prometheus text.",
    "Include `OperatingSystemMXBean` CPU load averages cleanly.",
  ],
  takeaways: [
    "`java.lang.management.ManagementFactory` gives any Core Java app zero-agent access to heap pools, active collectors, class loading counts and thread deadlock graphs cleanly.",
  ],
  next: {
    id: "m32-spliterator-gatherer",
    connection: "Next project: write a custom Spliterator + Java 24 Stream Gatherer data pipeline.",
  },
  references: [
    { title: "Java API Documentation — java.lang.management & Monitoring", author: "Oracle", year: 2024, note: "MXBean telemetry and deadlock checks." },
  ],
});

