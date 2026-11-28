// Java course, Module 26, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m26-interview",
  module: 26,
  title: "Module 26 interview questions",
  about: "Virtual Threads vs Platform Threads, never pooling VTs, JEP 491 pinning, ScopedValue & Structured Concurrency",
  basic: [
    a("What is a Virtual Thread (`Java 21 JEP 444`), and how does it scale better than Platform Threads?", "basic", [
      "A Platform Thread maps 1:1 to a heavyweight ~1 MB OS kernel thread. A Virtual Thread is a lightweight JVM-managed execution context storing resizable continuation stacks in the Java heap (~hundreds of bytes) and multiplexed M:N over a shared FIFO `ForkJoinPool` of OS carrier threads. Whenever a Virtual Thread blocks on socket I/O or locks/sleep, the JVM **unmounts** it from the carrier so other Virtual Threads immediately run cleanly.",
    ]),
    a("Should you put Virtual Threads inside a fixed thread pool (`Executors.newFixedThreadPool(20, vtFactory)`)?", "basic", [
      "**No—never pool Virtual Threads!** We pooled platform threads only because OS threads were slow/expensive to create and scarce. Create a brand-new Virtual Thread per task (`Executors.newVirtualThreadPerTaskExecutor()`), and throttle concurrent calls to scarce DBs/APIs with a `Semaphore(permits)`.",
    ]),
    a("Do Virtual Threads make pure CPU-bound computations faster?", "basic", [
      "**No.** A Virtual Thread still executes instructions on physical CPU cores via its carrier thread. Virtual Threads skyrocket throughput for **high-concurrency blocking I/O** (wait-heavy microservices, DB calls, sockets); pure CPU math still uses `ForkJoinPool` / parallel streams matching core count.",
    ]),
  ],
  intermediate: [
    a("What was 'carrier thread pinning' in Java 21–23, how did engineers avoid it, and what changed in Java 24 (JEP 491)?", "intermediate", [
      "In **Java 21–23**, holding an intrinsic `synchronized` monitor lock while blocking (`socket.read()`, `Thread.sleep`) prevented the JVM from unmounting the continuation cleanly—pinning the underlying OS carrier thread hostage (worked around by swapping critical blocking locks to **`ReentrantLock`**). Starting in **Java 24 (JEP 491)**, Virtual Threads acquire, wait and release `synchronized` monitors **without pinning** carriers—leaving only native C/JNI frames (tracked by JFR `jdk.VirtualThreadPinned`) pinned.",
    ]),
    a("Why are heavy `ThreadLocal` caches dangerous with Virtual Threads, and how does `ScopedValue` (Java 25 JEP 506) fix context propagation?", "intermediate", [
      "100,000 concurrent Virtual Threads holding cached buffers inside `ThreadLocal` blow up JVM heap, and uncleaned `ThreadLocal`s leak in pools. `ScopedValue` shares **immutable**, one-way lexically scoped values cleanly bound for the duration of `ScopedValue.where(KEY, val).run(...)`—automatically disappearing on exit with zero `.remove()` boilerplate and O(1) structured child visibility.",
    ], code(`public class ScopedSnippet {\n    static final ScopedValue<String> USER = ScopedValue.newInstance();\n    public static void main(String[] args) {\n        ScopedValue.where(USER, "alice").run(() -> System.out.println(USER.get() + " bound=" + USER.isBound()));\n        System.out.println("after=" + USER.isBound());\n    }\n}`, "alice bound=true\nafter=false", { filename: "ScopedSnippet.java", since: "25" })),
    a("Why must callers always `.join()` Virtual Threads or close `newVirtualThreadPerTaskExecutor()` cleanly?", "intermediate", [
      "Every Virtual Thread is permanently a **daemon** thread (`setDaemon(false)` throws `IllegalArgumentException`). If the last non-daemon platform thread (`main`) finishes, the JVM exits immediately without waiting for active daemon Virtual Threads.",
    ]),
  ],
  advanced: [
    a("Explain the JEP lifecycle and core benefit of **Structured Concurrency (`StructuredTaskScope`)**.", "advanced", [
      "Traditional `ExecutorService.submit()` fires detached background futures that can outlive failed parents (thread leaks / slow error surfacing). `StructuredTaskScope` ties forked subtasks strictly to a lexical `try`-block lifetime: sibling failure cancels remaining subtasks cleanly, errors propagate deterministically, and child threads inherit scopes cleanly. Always track its exact status accurately: it progressed through **Preview JEPs** across Java 21–26+ (initially `ShutdownOnFailure`/`ShutdownOnSuccess`, redesigned cleanly to `StructuredTaskScope.open()` + `Joiner` policies in JEP 505/525).",
    ]),
    a("Why should you prefer `Semaphore` backpressure over unbounded `Executors.newVirtualThreadPerTaskExecutor()` queues when hitting a 20-connection DB pool?", "advanced", [
      "Virtual Threads let you accept 50,000 incoming requests cleanly without exhausting OS threads, yet your database still handles ~20 active queries at once. Gating DB work with `Semaphore` (or pooled `DataSource` permits) fails fast / bounds memory usage gracefully rather than piling 50,000 queries onto overloaded DB sockets simultaneously.",
    ]),
  ],
  takeaways: [
    "Embrace thread-per-task Virtual Threads (`JEP 444`), guard scarce resources with `Semaphore`, rely on JEP 491 (or `ReentrantLock` on JDK 21) for unpinned locks, propagate context with `ScopedValue` (Java 25 JEP 506), and state `StructuredTaskScope`'s preview status cleanly.",
  ],
  next: {
    id: "m27-overview",
    label: "Next: Module 27 — JVM Architecture, Class Loading & Bytecode",
    connection: "Step inside HotSpot itself: .class structure, Java 24 Class-File API, ClassLoader delegation, stack frames, javap bytecode and JIT compilation.",
  },
  references: [
    { title: "JEPs 444, 491, 506, 505 & 525 — Project Loom", author: "OpenJDK", year: 2025, note: "Virtual Threads, unpinned monitors, ScopedValue and Structured Concurrency." },
  ],
});

