// Java course, Module 29 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m29-overview",
  module: 29,
  title: "Module 29: Diagnostics, Profiling and Performance Engineering",
  subtitle: "jps, jstat, jstack, jmap, jcmd, Java Flight Recorder (JFR/JMC), microbenchmark traps and mechanical sympathy",
  intro:
    "When a JVM server slows down, pegs CPU, or stalls in production, Principal engineers never guess—they capture thread dumps, heap histograms and continuous <1% overhead JFR recordings using built-in JDK tools, and measure optimizations scientifically.",
  objectives: [
    "Diagnose live JVMs with jps, jstat, jstack, jmap and the unified jcmd utility (Thread.print, GC.heap_dump, VM.flags)",
    "Capture and stream continuous telemetry via Java Flight Recorder (jdk.jfr / RecordingStream) & analyze in JDK Mission Control",
    "Avoid microbenchmarking traps (cold warmup, Dead-Code Elimination, Constant Folding) using JMH concepts cleanly",
    "Optimize allocation rate, object boxing and L1/L2 CPU 64-byte cache-line locality (avoiding False Sharing)",
  ],
  fits:
    "Module 28 mapped the Heap and GC mechanics; Module 29 equips you to observe and measure live JVMs accurately before Module 30 covers JPMS, jlink and FFM native interop.",
  before: ["m28-review"],
  beforeNotes: ["Remember BLOCKED/WAITING thread states and Safepoint/OOM types before reading thread dumps and JFR events."],
  ids: [
    "m29-diagnostic-cli-tools",
    "m29-jfr-and-jmc",
    "m29-microbenchmark-traps",
    "m29-gc-pressure-and-cache-lines",
    "m29-review",
    "m29-interview",
  ],
  notes: [
    "jps, jstat, jstack, jmap, jcmd troubleshooting commands, programmatic ThreadMXBean deadlock scans and dominator trees.",
    "Java Flight Recorder (JFR <1% production overhead), RecordingStream, JMC and Java 25 JFR enhancements (JEPs 509/518/520).",
    "Why System.nanoTime loops deceive developers: cold interpreter warmup, DCE, constant folding and JMH Blackhole concepts.",
    "Reducing allocation churn, primitive collections/builders, CPU 64-byte cache lines and False Sharing padding.",
    "A recap, JfrTelemetryApp mini project, naive nanoTime false-winner case and a 15-question quiz.",
    "Interview questions on jcmd vs legacy tools, reading thread dumps, JFR overhead, Dead-Code Elimination and False Sharing.",
  ],
  aside: [
    "jcmd rules them all cleanly!",
    "Instead of memorizing separate `jstack`, `jmap` and `jinfo` flags, learn `jcmd <pid> help`: it performs thread dumps (`Thread.print`), class histograms (`GC.class_histogram`), heap dumps (`GC.heap_dump`), native memory tracking (`VM.native_memory`), and live JFR recordings (`JFR.start`) through one tool!",
  ],
  takeaways: [
    "Module 29 has four lessons, a review with mini project and quiz, and an interview page.",
    "Tested ThreadMXBean, JFR custom events, benchmark guard and cache-stride helpers compile into the Module 29 practice pack.",
  ],
  next: {
    id: "m29-diagnostic-cli-tools",
    connection: "Start with jps, jstat, jstack, jmap, jcmd workflows and reading live thread & heap diagnostics.",
  },
});

