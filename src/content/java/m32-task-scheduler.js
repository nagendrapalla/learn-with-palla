// Module 32, Project 6: Dependency-free scheduled task engine.
import { project, p, h3, table } from "./_kit.js";

export default project({
  id: "m32-task-scheduler",
  n: 165,
  base: 159,
  module: 32,
  title: "Project 6: Dependency-free scheduled task engine",
  subtitle: "java.util.concurrent.DelayQueue heap, LockSupport/Delayed wakeup, error isolation & clean cancellation",
  intro:
    "Look beneath ScheduledThreadPoolExecutor by implementing your own mini scheduled task engine using java.util.concurrent.DelayQueue, Delayed comparable deadline items, isolated task exception guards, and deterministic shutdown without relying on legacy java.util.Timer!",
  uses: "Modules 15, 22, 23 and 25: Delayed binary heap queue, monotonic nanoTime deadlines, AtomicBoolean cancellation & worker loops",
  minutes: 35,
  objectives: [
    "Implement java.util.concurrent.Delayed cleanly using monotonic System.nanoTime() deltas",
    "Dispatch queued delayed tasks smoothly via worker Virtual Thread isolating per-task runtime exceptions",
    "Support task cancellation flags cleanly without corrupting other queued tasks",
  ],
  plan: [
    p("Note why deadline ordering uses **`System.nanoTime()`** (monotonic relative duration) instead of `System.currentTimeMillis()` (wall clock that can jump backwards cleanly)."),
    h3("Pieces"),
    table(["Piece", "Responsibility"],
      ["`ScheduledItem implements Delayed`", "Stores target `deadlineNanos`, cancellation `AtomicBoolean`, `getDelay` & `compareTo` cleanly."],
      ["`MiniScheduler`", "Single dispatcher + Virtual Thread task executor catching task failures safely + `close()` shutdown."],
    ),
  ],
  project: {
    title: "MiniSchedulerApp",
    goal: "Schedule three tasks (`30ms`, cancelled `15ms`, `5ms`) onto a custom `DelayQueue` engine executing them strictly in deadline order while ignoring failing/cancelled items and shutting down cleanly.",
    requirements: [
      "Compute `compareTo` using `Long.compare(this.triggerNano, other.triggerNano)` cleanly avoiding `long` overflow subtraction bugs!",
      "Execute fired jobs cleanly inside `try { task.run(); } catch (Throwable ignored) {}` so one exception never kills the dispatcher",
      "Support `cancel()` flag checking BEFORE executing fired work",
    ],
    steps: [
      "Implement `ScheduledTask` storing `triggerNanos`, `AtomicBoolean cancelled` and `Runnable`.",
      "Run dispatcher thread pulling `queue.take()` cleanly until interrupted or shutdown.",
      "Verify `fast` (5ms) runs before `later` (30ms) cleanly and `cancelled` is skipped!",
    ],
    starter: {
      filename: "MiniSchedulerApp.java",
      code: `import java.util.concurrent.*;\n\npublic class MiniSchedulerApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: implement DelayQueue-backed task scheduler executing out-of-order delayed runnables in deadline order\n    }\n}\n`,
    },
    stretch: [
      "Add `scheduleAtFixedRate` rescheduling next `triggerNanos + periodNanos` cleanly after firing.",
      "Replace idle spin completely using `DelayQueue.take()` condition signaling cleanly.",
    ],
    solution: {
      filename: "MiniSchedulerApp.java",
      output: "Order: [fast, later]\nDone clean: true",
      code: `import java.util.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.AtomicBoolean;\n\npublic class MiniSchedulerApp {\n    static class Job implements Delayed {\n        final long triggerNanos;\n        final Runnable task;\n        final AtomicBoolean cancelled = new AtomicBoolean(false);\n\n        Job(long delayMs, Runnable task) {\n            this.triggerNanos = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(delayMs);\n            this.task = task;\n        }\n        void cancel() { cancelled.set(true); }\n        public long getDelay(TimeUnit unit) { return unit.convert(triggerNanos - System.nanoTime(), TimeUnit.NANOSECONDS); }\n        public int compareTo(Delayed o) { return Long.compare(this.triggerNanos, ((Job) o).triggerNanos); }\n    }\n\n    public static void main(String[] args) throws Exception {\n        var q = new DelayQueue<Job>();\n        var executed = Collections.synchronizedList(new ArrayList<String>());\n        Job j1 = new Job(40, () -> executed.add("later"));\n        Job j2 = new Job(20, () -> executed.add("cancelled"));\n        Job j3 = new Job(5, () -> executed.add("fast"));\n        j2.cancel();\n        q.addAll(List.of(j1, j2, j3));\n\n        int pending = 3;\n        while (pending-- > 0) {\n            Job next = q.take();\n            if (!next.cancelled.get()) { try { next.task.run(); } catch (Throwable ignored) {} }\n        }\n        System.out.println("Order: " + executed);\n        System.out.println("Done clean: " + q.isEmpty());\n    }\n}`,
    },
    solutionNote:
      "Comparing triggerNanos via Long.compare prevents integer wraparound subtraction bugs cleanly across nanoTime epochs!",
  },
  extend: [
    "Wrap in an `AutoCloseable` daemon loop executing fired tasks cleanly onto a worker `ExecutorService`.",
    "Add duplicate task deduplication keys cleanly.",
  ],
  takeaways: [
    "Understanding `DelayQueue` and monotonic `nanoTime` ordering explains the core timing engine underneath JDK `ScheduledThreadPoolExecutor`.",
    "Never subtract two `nanoTime()` timestamps blindly for `compareTo` ordering without overflow-safe comparisons cleanly (`Long.compare` or `t1 - t2 < 0`).",
  ],
  next: {
    id: "m32-jvm-diagnostics",
    connection: "Next project: write an embedded JVM Memory, GC & Thread Diagnostic Utility.",
  },
  references: [
    { title: "Java API Documentation — DelayQueue & System.nanoTime", author: "Oracle", year: 2024, note: "Leader-follower condition queue delays cleanly." },
  ],
});

