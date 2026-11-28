// Java course, Module 23 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m23-overview",
  module: 23,
  title: "Module 23: Multithreading Fundamentals, Synchronization and Locks",
  subtitle: "Thread lifecycle, interruption, race conditions, deadlocks, monitors, ReentrantLock, StampedLock and atomics",
  intro:
    "Concurrency lets programs overlap blocking I/O and saturate multiple CPU cores—at the price of data races, lost updates, visibility bugs and deadlocks if state mutates carelessly. This module builds concurrent thinking from OS threads up through monitors, explicit locks and hardware CAS atomics.",
  objectives: [
    "Trace Java Thread states (NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED) and handle Thread.interrupt() properly",
    "Diagnose check-then-act races, deadlocks (Coffman conditions) and enforce global lock ordering + tryLock",
    "Understand synchronized object monitor headers, intrinsic reentrancy, and guarded while-loop wait()/notifyAll()",
    "Choose among ReentrantLock, ReadWriteLock, StampedLock optimistic reads, VarHandle and Atomic*/LongAdder classes",
  ],
  fits:
    "Module 22 uncovered ConcurrentHashMap internals; Module 23 teaches the threads, intrinsic locks, Lock APIs and CAS building blocks beneath java.util.concurrent before JMM (m24) and Executors/Virtual Threads (m25–m26).",
  before: ["m22-review"],
  beforeNotes: ["Keep ConcurrentHashMap CAS vs bin locking concepts fresh as you inspect hardware CAS and monitors here."],
  ids: [
    "m23-threads-and-lifecycle",
    "m23-races-deadlocks-starvation",
    "m23-synchronized-and-monitors",
    "m23-explicit-locks-and-stamped",
    "m23-cas-varhandle-atomics",
    "m23-review",
    "m23-interview",
  ],
  notes: [
    "Thread vs Runnable, start() vs run(), six Thread.State values, join(), daemon threads and interruption rules.",
    "Lost updates, check-then-act, deadlocks, livelocks, starvation and preventing circular waits via lock ordering.",
    "Monitor ownership, reentrancy, synchronized(obj) vs synchronized(this), wait()/notifyAll() and spurious wakeups.",
    "ReentrantLock fairness & tryLock(timeout), Condition queues, ReadWriteLock and StampedLock optimistic reads.",
    "Hardware Compare-And-Swap, VarHandle, AtomicInteger, AtomicReference, LongAdder striping and AtomicStampedReference ABA fix.",
    "A recap, SafeBoundedQueueApp mini project, swallowed InterruptedException case and a 15-question quiz.",
    "Interview questions on start vs run, Thread.State, wait vs sleep, deadlock prevention, StampedLock and LongAdder.",
  ],
  aside: [
    "Never swallow InterruptedException!",
    "When catching `InterruptedException`, JVM clears the thread's interrupt flag automatically. Either propagate `throws InterruptedException` or restore the flag via `Thread.currentThread().interrupt()` so callers still see cancellation!",
  ],
  takeaways: [
    "Module 23 has five lessons, a review with mini project and quiz, and an interview page.",
    "Tested interruption, lock-ordering, CAS and accumulator helpers compile into the Module 23 practice pack.",
  ],
  next: {
    id: "m23-threads-and-lifecycle",
    connection: "Start with Thread creation, start() vs run(), lifecycle states, daemons and Thread.interrupt().",
  },
});

