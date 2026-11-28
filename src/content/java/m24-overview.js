// Java course, Module 24 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m24-overview",
  module: 24,
  title: "Module 24: Java Memory Model (JMM)",
  subtitle: "CPU caches, instruction reordering, happens-before rules, volatile barriers, final field safety and safe publication",
  intro:
    "Why can Thread B observe ready == true yet STILL see old/zero data fields written before ready = true? Because compilers, JIT optimizers and CPU store buffers reorder memory operations whenever threads lack formal synchronization. The Java Memory Model (JSR-133) defines the exact happens-before contract.",
  objectives: [
    "Understand why L1/L2 CPU caches, store buffers and JIT/CPU reordering break naive unsynchronized flags",
    "Apply Java's core happens-before edges (program order, monitor unlock->lock, volatile write->read, start(), join(), transitivity)",
    "Distinguish volatile visibility/ordering from mutual-exclusion atomicity (volatile count++ is STILL broken!)",
    "Publish shared objects safely via final freeze semantics, static initializers, volatile/AtomicReference or Initialization-on-Demand Holder / DCL",
  ],
  fits:
    "Module 23 gave you monitors, locks and CAS; Module 24 explains WHY those constructs establish cross-thread visibility guarantees cleanly before you dive into thread pools (m25) and Virtual Threads (m26).",
  before: ["m23-review"],
  beforeNotes: ["Remember that synchronized, Lock, volatile, join() and CAS all enforce visibility across threads."],
  ids: [
    "m24-caches-reordering-hb",
    "m24-volatile-and-visibility",
    "m24-final-and-safe-publication",
    "m24-review",
    "m24-interview",
  ],
  notes: [
    "Hardware L1/L2 store buffers, compiler & CPU reordering, JMM threads vs main memory, and happens-before edges.",
    "volatile visibility & piggybacking ordering, 64-bit long/double non-atomicity history, and why volatile++ loses updates.",
    "final field JSR-133 freeze semantics, 'this' reference escape hazard during construction, Double-Checked Locking and Holder pattern.",
    "A recap, SafePublishHolderApp mini project, broken non-volatile DCL singleton case and a 15-question quiz.",
    "Interview questions on happens-before rules, volatile vs synchronized, piggybacking, DCL volatile requirement and safe publication.",
  ],
  aside: [
    "Never leak `this` from a constructor!",
    "Even if all fields are `final`, registering `this` inside a static list or spawning `new Thread(() -> use(this)).start()` before the constructor finishes exposes partially initialized zeros to other threads!",
  ],
  takeaways: [
    "Module 24 has three deep lessons, a review with mini project and quiz, and an interview page.",
    "Tested safe publication, happens-before validation and holder helpers compile into the Module 24 practice pack.",
  ],
  next: {
    id: "m24-caches-reordering-hb",
    connection: "Start with CPU store buffers, reordering and formal happens-before relationships.",
  },
});

