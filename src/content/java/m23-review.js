// Java course, Module 23 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m23-review",
  module: 23,
  title: "Module 23 review: Multithreading, Synchronization and Locks",
  intro:
    "Check that you can trace the 6 Thread states, handle Thread.interrupt() properly, break deadlocks with canonical ordering, wield synchronized monitors safely, pick ReentrantLock/StampedLock appropriately, and implement CAS loops.",
  objectives: [
    "Summarise all five lessons of Module 23 from memory",
    "Build BoundedBufferApp.java using ReentrantLock + two separate Condition queues (notFull / notEmpty)",
    "Explain why swallowing InterruptedException breaks cancellation chains cleanly across executors",
    "Score at least 12 out of 15 on the Module 23 assessment",
  ],
  ids: [
    "m23-threads-and-lifecycle",
    "m23-races-deadlocks-starvation",
    "m23-synchronized-and-monitors",
    "m23-explicit-locks-and-stamped",
    "m23-cas-varhandle-atomics",
  ],
  notes: [
    "Always call start() (never run() directly), distinguish 6 Thread.State values, never use Thread.stop, and restore interrupt status on catch.",
    "Read-modify-write & check-then-act require atomic invariants; deadlocks break cleanly via global canonical lock order.",
    "synchronized uses object Mark Word reentrant monitors; lock private final Objects cleanly and wrap wait() in while loops.",
    "ReentrantLock adds tryLock/interruptibility/multiple Conditions; StampedLock adds lock-free tryOptimisticRead() + validate() (non-reentrant!).",
    "CAS executes single-variable compare-and-swap via Atomic* / VarHandle; LongAdder stripes contended counters; AtomicStampedReference prevents ABA.",
  ],
  project: {
    short: "Dual-Condition Bounded Ring Buffer",
    block: {
      title: "BoundedBufferApp.java",
      goal: "Build a thread-safe fixed-capacity FIFO `BoundedBuffer<T>` backed by `ReentrantLock` with distinct `notFull` and `notEmpty` `Condition` queues, and verify producer/consumer virtual threads transfer 5 items cleanly.",
      requirements: [
        "Hold `ReentrantLock` + separate `notFull` and `notEmpty` `Condition`s",
        "Guard both `await()` calls inside `while` loops (`while (count == cap)` / `while (count == 0)`)",
        "Signal ONLY the complementary condition (`notEmpty.signal()` on `put`, `notFull.signal()` on `take`)",
      ],
      steps: [
        "Allocate circular array storage + `head`, `tail`, `count`.",
        "Implement `put(T)` and `take()` unlocking cleanly in `finally`.",
        "Run producer and consumer virtual threads transferring `" + "1..5" + "` cleanly.",
      ],
      starter: {
        filename: "BoundedBufferApp.java",
        code: `import java.util.concurrent.locks.*;\n\npublic class BoundedBufferApp {\n    public static void main(String[] args) throws InterruptedException {\n        // TODO: build ReentrantLock + two Conditions bounded buffer & transfer 5 items\n    }\n}\n`,
      },
      stretch: [
        "Add `offer(T item, long timeout, TimeUnit unit)` using `notFull.awaitNanos(...)` cleanly.",
        "Test 3 concurrent producers + 2 consumers verifying sum invariants.",
      ],
      solution: {
        filename: "BoundedBufferApp.java",
        output: "Transferred sum: 15",
        code: `import java.util.concurrent.locks.*;\n\npublic class BoundedBufferApp {\n    static class BoundedBuffer<T> {\n        private final Object[] items;\n        private int head, tail, count;\n        private final ReentrantLock lock = new ReentrantLock();\n        private final Condition notFull = lock.newCondition();\n        private final Condition notEmpty = lock.newCondition();\n\n        BoundedBuffer(int cap) { this.items = new Object[cap]; }\n\n        public void put(T item) throws InterruptedException {\n            lock.lock();\n            try {\n                while (count == items.length) notFull.await();\n                items[tail] = item;\n                tail = (tail + 1) % items.length;\n                count++;\n                notEmpty.signal();\n            } finally { lock.unlock(); }\n        }\n\n        @SuppressWarnings("unchecked")\n        public T take() throws InterruptedException {\n            lock.lock();\n            try {\n                while (count == 0) notEmpty.await();\n                T item = (T) items[head];\n                items[head] = null;\n                head = (head + 1) % items.length;\n                count--;\n                notFull.signal();\n                return item;\n            } finally { lock.unlock(); }\n        }\n    }\n\n    public static void main(String[] args) throws InterruptedException {\n        var q = new BoundedBuffer<Integer>(2);\n        Thread prod = Thread.ofVirtual().start(() -> {\n            try { for (int i = 1; i <= 5; i++) q.put(i); } catch (InterruptedException ignored) {}\n        });\n        int sum = 0;\n        for (int i = 0; i < 5; i++) sum += q.take();\n        prod.join();\n        System.out.println("Transferred sum: " + sum);\n    }\n}`,
      },
      solutionNote:
        "Using two Condition instances prevents the classic single-wait-set bug where a producer accidentally wakes another sleeping producer instead of a consumer!",
    },
  },
  real: {
    lead: "In production incident post-mortems, 'hung graceful shutdown' often traces straight back to one catch (InterruptedException ignored) {} block.",
    helps: [
      t("JVM clears the interrupt flag on throw", "When Thread.sleep or BlockingQueue.take throws InterruptedException, currentThread().isInterrupted() turns back to false."),
      t("Caller shutdown loops spin indefinitely if unnotified", "Restoring Thread.currentThread().interrupt() lets outer while (!isInterrupted()) loops and Executors abort smoothly."),
    ],
    title: "Why catch (InterruptedException ignored) {} silently breaks graceful shutdowns",
    text: "Imagine a worker loop `while (!Thread.currentThread().isInterrupted()) { helperSleep(); processItem(); }` running inside an `ExecutorService`. During rolling deploy, `executor.shutdownNow()` interrupts the worker. `Thread.sleep(...)` inside `helperSleep()` wakes up by throwing `InterruptedException`, which **clears** the thread's interrupt flag! Because `helperSleep` swallowed the exception without calling `Thread.currentThread().interrupt()`, the outer loop checks `isInterrupted() -> false` and keeps spinning endlessly—forcing ops teams to `kill -9` the JVM!",
    takeaway: "Either declare `throws InterruptedException` OR ALWAYS call `Thread.currentThread().interrupt();` in `catch`.",
    tryIt: [
      "Audit catch blocks across your projects: never leave `catch (InterruptedException e)` empty.",
    ],
  },
  quiz: [
    q("concept", "What happens if you invoke `workerThread.run()` directly instead of `workerThread.start()`?", [
      "The Runnable executes synchronously on the caller thread instead of spawning a new concurrent thread.",
      "Throws IllegalThreadStateException immediately.",
      "Launches a daemon Virtual Thread.",
      "Compiler refuses to compile.",
    ], 0, "Only start() allocates OS/JVM execution state and enters RUNNABLE asynchronously."),
    q("concept", "How do `Thread.State.BLOCKED` and `Thread.State.WAITING` differ?", [
      "BLOCKED means waiting to enter a synchronized block owned by another thread; WAITING means waiting indefinitely on wait(), join() or LockSupport.park().",
      "WAITING means sleeping with a timeout.",
      "BLOCKED means terminated.",
      "They are identical synonyms.",
    ], 0, "Thread dumps reveal lock bottlenecks (`BLOCKED`) vs idle pool workers (`WAITING`)."),
    q("concept", "What is the critical difference between `t.isInterrupted()` and static `Thread.interrupted()`?", [
      "Instance t.isInterrupted() reads the flag without clearing it; static Thread.interrupted() checks the current thread AND resets the flag to false.",
      "isInterrupted() restarts dead threads.",
      "Thread.interrupted() throws InterruptedException immediately.",
      "They are identical.",
    ], 0, "Be careful calling static Thread.interrupted() if downstream code still checks interrupt status!"),
    q("concept", "Which Coffman condition does strict global canonical lock ordering (`minId -> maxId`) break to guarantee zero deadlocks?", [
      "Circular Wait",
      "Mutual Exclusion",
      "No Preemption",
      "Hold and Wait",
    ], 0, "When every thread requests locks strictly in ascending canonical order, wait cycles cannot exist."),
    q("concept", "Why should `lock.wait()` ALWAYS be wrapped inside `while (!condition)` rather than `if (!condition)`?", [
      "To re-check the condition against both spurious OS wakeups and other threads altering state between notifyAll() and lock re-acquisition.",
      "Java requires while syntax around wait().",
      "if statements cannot appear inside synchronized.",
      "wait() releases CPU only inside loops.",
    ], 0, "While loops defend both correctness and liveness across multi-waiter transitions."),
    q("concept", "How do `lock.wait()` and `Thread.sleep(ms)` differ regarding intrinsic monitor locks?", [
      "wait() releases the monitor lock immediately while waiting; Thread.sleep() keeps holding every owned lock while paused.",
      "sleep() releases monitors automatically.",
      "wait() works outside synchronized blocks.",
      "Neither preserves visibility.",
    ], 0, "Never call Thread.sleep() holding a hot shared lock!"),
    q("concept", "Why should you NEVER synchronize on a String literal (`synchronized (\"LOCK\")`) or boxed `Integer`?", [
      "String literals and small boxed Integers are interned/cached JVM-wide—unrelated modules can lock the exact same object and accidentally block or deadlock.",
      "synchronized only accepts Object subclasses.",
      "JVM crashes immediately.",
      "Strings cannot have Mark Words.",
    ], 0, "Always lock on a dedicated `private final Object lock = new Object()`. "),
    q("concept", "What crucial limitation distinguishes `StampedLock` from `ReentrantLock` and `ReentrantReadWriteLock`?", [
      "StampedLock is NOT reentrant and does not provide Condition queues—re-acquiring writeLock on the same thread deadlocks itself!",
      "StampedLock forbids multiple readers.",
      "StampedLock releases automatically without calling unlock.",
      "StampedLock can lock primitive ints.",
    ], 0, "Save long stamp = writeLock() / tryOptimisticRead() and avoid nested lock acquisition with StampedLock."),

    qs("Code writes `try { if (lock.tryLock()) { work(); } } finally { lock.unlock(); }` when the lock is currently held by another thread.",
      "What happens inside `finally`?", [
        "Throws IllegalMonitorStateException because this thread never won tryLock()!",
        "Does nothing silently.",
        "Forces the other thread off the lock.",
        "Blocks until free.",
      ], 0, "Put `try { ... } finally { lock.unlock(); }` STRICTLY inside `if (lock.tryLock())`!"),
    qs("Thread A holds `rwLock.readLock()`, discovers it must mutate shared state, and calls `rwLock.writeLock().lock()` before calling `readLock().unlock()`.",
      "What happens on `ReentrantReadWriteLock`?", [
        "Immediate deadlock—ReentrantReadWriteLock does NOT allow upgrading a read lock to a write lock!",
        "Automatically promotes to write lock cleanly.",
        "Throws ClassCastException.",
        "Unlocks readLock implicitly.",
      ], 0, "Downgrading (write -> read) is permitted; upgrading (read -> write) deadlocks."),
    qs("Two concurrent threads run `if (counter.get() < 10) counter.incrementAndGet();` using `AtomicInteger counter` when `counter == 9`.",
      "Can `counter` accidentally reach `11`?", [
        "Yes! Checking .get() and calling .incrementAndGet() are two separate atomic steps—use compareAndSet / updateAndGet instead.",
        "No—AtomicInteger freezes other threads across if statements.",
        "No—JVM optimizes AtomicInteger inside if blocks.",
        "It throws ArithmeticException.",
      ], 0, "Compound conditions still need a CAS loop or lock."),
    qs("Code updates a high-traffic global request counter across 32 threads using `LongAdder` vs `AtomicLong`.",
      "Why does `LongAdder` handle heavy write throughput better, and what trade-off does `.sum()` have?", [
        "LongAdder stripes increments across thread-local/hashed Cell[] counters avoiding CAS contention; .sum() aggregates cells without locking, so it may lag concurrent in-flight writes slightly.",
        "LongAdder uses synchronized under the hood.",
        "AtomicLong fails over 1,000,000.",
        "LongAdder preserves exact monotonic ID ordering across callers.",
      ], 0, "Use LongAdder for hot telemetry metrics; use AtomicLong for sequential IDs."),

    q("advanced", "Explain why `AtomicStampedReference` eliminates the lock-free ABA problem.", [
      "CAS compares BOTH reference identity AND an integer version stamp `(ref, stamp)` atomically, detecting `A -> B -> A` reuses cleanly.",
      "It locks all heap objects globally during reads.",
      "It prevents GC forever.",
      "It disables object caching.",
    ], 0, "Incrementing version stamps ensures stale CAS never confuses returned pointer A for original A."),
    q("advanced", "How should you safely invoke a blocking method when acquiring multiple `ReentrantLock`s via `tryLock()` to avoid livelock?", [
      "After failing the second tryLock() and unlocking the first, wait for a small randomized/jittered backoff before retrying.",
      "Retry immediately in a zero-delay while(true) loop.",
      "Call notifyAll() directly on the ReentrantLock.",
      "Mark the fields transient.",
    ], 0, "Randomized backoff breaks symmetric livelock synchronization loops cleanly."),
    q("advanced", "Why did Java 9 introduce `java.lang.invoke.VarHandle` for field CAS and memory ordering?", [
      "To provide standard, type-safe, strongly encapsulated atomic/memory-fence field & array operations replacing internal sun.misc.Unsafe.",
      "To delete synchronized keywords.",
      "Only for BigDecimal math.",
      "To disable GC barriers.",
    ], 0, "VarHandle underpins modern JDK concurrency utilities cleanly without Unsafe."),
  ],
  takeaways: [
    "Master thread lifecycles, interrupt restoration, canonical lock order, `while`-guarded `wait/await`, explicit `Lock` `finally` discipline, `StampedLock` rules, and CAS/`LongAdder`.",
  ],
  next: {
    id: "m23-interview",
    label: "Next: Module 23 interview questions",
    connection: "Practise concurrency & locking interview explanations before tackling the Java Memory Model (Module 24).",
  },
  references: [
    { title: "Java Concurrency in Practice & JDK Locks API", author: "Goetz / Oracle", year: 2024, note: "Thread safety, monitors, Conditions, StampedLock and atomics." },
  ],
});

