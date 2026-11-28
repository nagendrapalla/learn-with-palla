// Java course, Module 23, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m23-interview",
  module: 23,
  title: "Module 23 interview questions",
  about: "Thread.State, InterruptedException handling, deadlocks, monitors vs ReentrantLock, StampedLock and CAS/LongAdder",
  basic: [
    a("What is the difference between calling `t.start()` and `t.run()`?", "basic", [
      "`t.start()` asks the JVM to allocate thread execution context and schedule the `Runnable` asynchronously on a new thread. Calling `t.run()` directly just executes the method synchronously on the caller's thread.",
    ]),
    a("List Java's six `Thread.State` values and distinguish `BLOCKED` vs `WAITING`.", "basic", [
      "`NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING`, `TERMINATED`. `BLOCKED` means trying to enter a `synchronized` monitor held by another thread; `WAITING` means parked indefinitely waiting for a signal (`wait()`, `join()`, `LockSupport.park()`).",
    ]),
    a("What is the difference between `Object.wait()` and `Thread.sleep()`?", "basic", [
      "`wait()` must run inside `synchronized(obj)`, **releases** the monitor lock immediately while sleeping until `notify()`/`notifyAll()`, and must sit in a `while` loop. `sleep()` holds onto every currently owned lock while pausing.",
    ]),
    a("Why must `InterruptedException` never be caught and ignored silently?", "basic", [
      "Throwing `InterruptedException` clears the thread's interrupt flag. Catching it without propagating or restoring `Thread.currentThread().interrupt()` hides cancellation from callers and prevents clean thread pool shutdown.",
    ]),
  ],
  intermediate: [
    a("Compare `synchronized` vs `ReentrantLock`.", "intermediate", [
      "Both provide reentrant mutual exclusion and identical JMM visibility guarantees. `synchronized` is concise, compiler-managed (impossible to forget unlocking), and optimizes cleanly on uncontended objects. `ReentrantLock` adds `tryLock(timeout)`, `lockInterruptibly()`, optional fairness (`new ReentrantLock(true)`), and multiple dedicated `Condition` queues (`notEmpty` vs `notFull`).",
    ]),
    a("How do you guarantee two threads locking two shared objects (`from`, `to`) never deadlock?", "intermediate", [
      "Enforce a **global canonical lock order** across every thread—for instance sorting by unique immutable account ID (`minId` first, `maxId` second), or by `System.identityHashCode` plus a tie-breaker lock on hash collisions—breaking the Circular Wait condition cleanly.",
    ]),
    a("When should you choose `LongAdder` over `AtomicLong`?", "intermediate", [
      "`AtomicLong` uses a single memory address updated by CAS—under heavy multi-core write contention, cache-line bouncing stalls throughput. `LongAdder` stripes increments across an internal `Cell[]` array (`CounterCell`) for massive multi-core write speed, trading exact instantaneous reads for eventual `.sum()`. Use `AtomicLong` for sequential IDs and `LongAdder` for hot metrics/counters.",
    ]),
  ],
  advanced: [
    a("How does `StampedLock.tryOptimisticRead()` work, and what two traps must you guard against?", "advanced", [
      "`tryOptimisticRead()` returns a version stamp *without acquiring a lock or writing to shared memory*. You copy shared fields into local variables and call `sl.validate(stamp)`—if no writer intervened, you succeeded completely lock-free! Traps: 1) Always fall back to `readLock()` if `validate()` fails; 2) `StampedLock` is **NOT reentrant** (nested write/read acquisition on the same thread deadlocks!).",
    ], code(`import java.util.concurrent.locks.StampedLock;\npublic class OptPoint {\n    private final StampedLock sl = new StampedLock();\n    private int x = 3, y = 4;\n    public int sum() {\n        long s = sl.tryOptimisticRead();\n        int lx = x, ly = y;\n        if (!sl.validate(s)) { s = sl.readLock(); try { lx = x; ly = y; } finally { sl.unlockRead(s); } }\n        return lx + ly;\n    }\n    public static void main(String[] args) { System.out.println(new OptPoint().sum()); }\n}`, "7", { filename: "OptPoint.java" })),
    a("Explain the ABA problem in lock-free CAS programming and how Java solves it.", "advanced", [
      "If Thread 1 observes `ref == A`, gets preempted, and Thread 2 changes `A -> B -> A`, Thread 1's `compareAndSet(A, C)` sees `A == A` and succeeds mistakenly even though intervening state changed! `AtomicStampedReference` fixes it by comparing both object reference AND a monotonic integer version stamp atomically.",
    ]),
  ],
  takeaways: [
    "Choose the simplest safe abstraction: immutability first, concurrent collections/atomics second, explicit ordered locks when multi-field invariants demand coordination.",
  ],
  next: {
    id: "m24-overview",
    label: "Next: Module 24 — The Java Memory Model (JMM)",
    connection: "Go deeper into CPU store buffers, instruction reordering, happens-before edges, volatile semantics and safe publication.",
  },
  references: [
    { title: "Java Concurrency in Practice & OpenJDK java.util.concurrent", author: "Goetz / Lea", year: 2024, note: "Thread lifecycle, locks, StampedLock and lock-free CAS." },
  ],
});

