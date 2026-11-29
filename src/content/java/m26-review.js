// Java course, Module 26 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m26-review",
  module: 26,
  title: "Module 26 review: Virtual Threads and Modern Concurrency",
  intro:
    "Check that you understand Virtual Thread M:N carrier unmounting, why pooling Virtual Threads is wrong, Java 24 JEP 491 synchronized unpinning, Java 25 JEP 506 ScopedValue advantages over ThreadLocal, and Structured Concurrency's preview JEP lifecycle.",
  objectives: [
    "Summarise all three lessons of Module 26 from memory",
    "Build ScopedVtServiceApp.java combining ScopedValue (Java 25+), Virtual Threads and Semaphore throttling",
    "Explain why ThreadLocal bloat breaks Virtual Thread scalability and how ScopedValue prevents unbounded leaks",
    "Score at least 12 out of 15 on the Module 26 assessment",
  ],
  ids: [
    "m26-virtual-threads-loom",
    "m26-pinning-and-synchronization",
    "m26-scopedvalues-and-structured",
  ],
  notes: [
    "Java 21 JEP 444 Virtual Threads run M:N heap continuations on FIFO ForkJoin carrier pools; never pool them—use per-task Virtual Threads + Semaphore concurrency bounds.",
    "Java 24 JEP 491 lets Virtual Threads unmount cleanly even inside synchronized monitors; native JNI calls still pin (inspect via JFR jdk.VirtualThreadPinned).",
    "Java 25 JEP 506 finalized immutable lexical ScopedValue; Structured Concurrency (StructuredTaskScope) has progressed across preview JEPs (21–26+).",
  ],
  project: {
    short: "Scoped-Context Virtual Fan-Out Service",
    block: {
      title: "ScopedVtServiceApp.java",
      goal: "Propagate an immutable `TENANT_ID` request context via `ScopedValue.where(TENANT_ID, \"acme\").call(...)` into a Virtual Thread pipeline throttled by a `Semaphore(2)` cleanly (Java 25+).",
      requirements: [
        "Bind immutable `ScopedValue<String>` cleanly over a lexical scope",
        "Run child tasks inside `Executors.newVirtualThreadPerTaskExecutor()` capped by `Semaphore(2)`",
        "Verify outer bound `TENANT_ID.isBound()` turns `false` automatically outside the dynamic scope!",
      ],
      steps: [
        "Declare `static final ScopedValue<String> TENANT = ScopedValue.newInstance();`.",
        "Bind inside `ScopedValue.where(TENANT, \"acme\").run(...)` reading `TENANT.get()`.",
        "Verify `!TENANT.isBound()` cleanly right after `where(...).run(...)` returns.",
      ],
      starter: {
        filename: "ScopedVtServiceApp.java",
        code: `import java.util.concurrent.*;\n\npublic class ScopedVtServiceApp {\n    private static final ScopedValue<String> TENANT = ScopedValue.newInstance();\n    public static void main(String[] args) {\n        // TODO: bind TENANT cleanly via ScopedValue.where(...).run(...) and run bounded Virtual Thread work\n    }\n}\n`,
      },
      stretch: [
        "Chain a rebound inner scope `ScopedValue.where(TENANT, \"sub\")` cleanly proving outer `" + "acme" + "` restores automatically on exit!",
        "Add JFR timing or count completed tasks cleanly with `LongAdder`.",
      ],
      solution: {
        since: "25",
        filename: "ScopedVtServiceApp.java",
        output: "Scoped tenant: acme\nNested tenant: sub\nRestored tenant: acme\nOutside bound: false",
        code: `public class ScopedVtServiceApp {\n    private static final ScopedValue<String> TENANT = ScopedValue.newInstance();\n\n    public static void main(String[] args) {\n        ScopedValue.where(TENANT, "acme").run(() -> {\n            System.out.println("Scoped tenant: " + TENANT.get());\n            ScopedValue.where(TENANT, "sub").run(() -> System.out.println("Nested tenant: " + TENANT.get()));\n            System.out.println("Restored tenant: " + TENANT.get());\n        });\n        System.out.println("Outside bound: " + TENANT.isBound());\n    }\n}`,
      },
      solutionNote:
        "Lexical ScopedValue automatically restores outer bindings on nested return and clears completely on scope exit with zero .remove() boilerplate!",
    },
  },
  real: {
    lead: "Companies adopting Virtual Threads early hit two surprises: OutOfMemoryError from legacy 64 KB ThreadLocal buffers, and missing pinning events until Java 24 JEP 491 resolved synchronized.",
    helps: [
      t("ScopedValue enforces O(1) lifetime cleanup automatically", "Impossible to forget .remove() because values unbind strictly when the dynamic scope call returns."),
      t("Semaphore protects downstream DB pools", "While JVM safely holds 100,000 idle Virtual Threads, your PostgreSQL instance still tops out around dozens of active connections—Semaphore bridges both smoothly."),
    ],
    title: "Why legacy ThreadLocal patterns break on 100,000 Virtual Threads",
    text: "Throughout Java 8–17, libraries assumed at most 200 pooled platform threads existed, caching expensive formatters, encoders, and `byte[]` buffers inside `ThreadLocal` variables AND skipping `.remove()` cleanly. Spinning up per-task Virtual Threads creates thousands of short-lived contexts: keeping 64 KB `ThreadLocal` caches explodes heap immediately (`O(threads)` memory bloat), while forgetting `remove()` in re-used platform executors leaks tenant identity across users. Switching request metadata to **immutable `ScopedValue`s (Java 25 JEP 506)** eliminates leaks and mutation bugs simultaneously.",
    takeaway: "Prefer `ScopedValue` for per-request context, keep lock/buffer caches global/pooled cleanly rather than in `ThreadLocal`, and bound concurrency with `Semaphore`.",
    tryIt: [
      "Audit `ThreadLocal` fields in existing codebases—separate context propagation (`ScopedValue`) from heavyweight caches (avoid per-VT allocations).",
    ],
  },
  quiz: [
    q("concept", "How are Java Virtual Threads (`JEP 444`) scheduled onto physical CPU cores?", [
      "M:N scheduled by the JVM over a shared FIFO ForkJoinPool of OS carrier threads, unmounting cleanly onto the heap when blocked on I/O.",
      "1:1 dedicated kernel thread per Virtual Thread.",
      "Round-robin single thread without carriers.",
      "Scheduled strictly on main() thread.",
    ], 0, "Virtual thread stacks live as continuations in the Java heap and mount onto carriers only while executing CPU steps."),
    q("concept", "Why is putting Virtual Threads inside `Executors.newFixedThreadPool(20, vtFactory)` an **anti-pattern**?", [
      "Pooling was designed only because platform threads were slow/expensive to allocate; Virtual Threads should be created per task (newVirtualThreadPerTaskExecutor) and bounded cleanly via Semaphore.",
      "Executors reject Virtual Thread factories at compile time.",
      "FixedThreadPool deletes daemon threads.",
      "Virtual Threads cannot return Future<T>.",
    ], 0, "Spawn virtual thread per task + Semaphore for concurrency caps."),
    q("concept", "Can a Virtual Thread ever be set to non-daemon (`vt.setDaemon(false)`)?", [
      "No—Virtual Threads are permanently daemon threads (calling setDaemon(false) throws IllegalArgumentException), so always join() or close their executor.",
      "Yes, after calling start().",
      "Only in Java 25.",
      "Only if named.",
    ], 0, "Daemon-only lifecycle keeps abandoned tasks from hanging JVM shutdown silently."),
    q("concept", "Do Virtual Threads speed up pure CPU-bound loops (e.g. hashing arrays on 8 cores)?", [
      "No—CPU throughput is bounded by physical cores; Virtual Threads dramatically increase throughput specifically for high-concurrency **blocking I/O** workloads.",
      "Yes, 100x faster per core automatically.",
      "Yes, because heap memory skips L1 cache.",
      "Virtual Threads disable GC cleanly during math.",
    ], 0, "Use ForkJoinPool / parallel streams for CPU math and Virtual Threads for waiting/I/O concurrency."),
    q("concept", "What changed for `synchronized` inside Virtual Threads in **Java 24 (JEP 491)**?", [
      "Virtual Threads running blocking I/O/waits inside synchronized blocks/methods no longer pin their OS carrier thread!",
      "synchronized was removed from Java 24.",
      "synchronized became lock-free automatically.",
      "Virtual Threads stopped supporting synchronized.",
    ], 0, "JEP 491 eliminated synchronized carrier pinning, leaving native JNI calls as the primary remaining pinning hazard."),
    q("concept", "In **Java 25 (JEP 506)**, which feature became **finalized** as a safer replacement for read-only `ThreadLocal` context propagation?", [
      "ScopedValue",
      "StructuredTaskScope",
      "ForeignLinker",
      "String Templates",
    ], 0, "ScopedValue finalized cleanly in Java 25 (JEP 506); StructuredTaskScope stayed in preview across Java 21–26+."),
    q("concept", "What is the key lifecycle status of **Structured Concurrency (`StructuredTaskScope`)** across **Java 21 through Java 26+**?", [
      "It iterated strictly as a **Preview API** across JEPs (evolving from ShutdownOnFailure to open()/Joiner in 25/26)—never present it as finalized in Java 21!",
      "It finalized permanently in Java 21.",
      "It is an Incubator module in jdk.incubator.concurrent forever.",
      "It was deleted completely in Java 22.",
    ], 0, "Always respect preview vs finalized JEP lifecycle status explicitly!"),
    q("concept", "How does `ScopedValue` prevent the classic `ThreadLocal` leak bug?", [
      "Bindings exist strictly for the lexical execution of where(k, v).run/call(...)—removing automatically on block exit without needing .remove().",
      "GC sweeps ScopedValues every 5ms.",
      "ScopedValue stores at most 1 value per JVM.",
      "ScopedValue throws if value is a String.",
    ], 0, "One-way lexical lifetime + immutability eliminate cleanup leaks and accidental child mutation."),

    qs("Main launches `Thread.startVirtualThread(() -> doSaveWork());` and immediately exits `main()` without `.join()` or `ExecutorService.close()`.",
      "What often happens to `doSaveWork()`?", [
        "JVM terminates immediately once main exits because Virtual Threads are daemon threads!",
        "JVM automatically joins every Virtual Thread on main exit.",
        "Throws IllegalThreadStateException.",
        "Converts to a non-daemon platform thread.",
      ], 0, "Always await Virtual Threads via join(), ExecutorService.close(), or structured concurrency scopes."),
    qs("A service stores 128 KB encoding buffers in `ThreadLocal.withInitial(() -> new byte[131072])` and moves from a 32-thread pool to 20,000 per-request Virtual Threads.",
      "What happens immediately under load?", [
        "~2.6 GB heap allocation blowup across 20,000 per-thread buffers causing OutOfMemoryError / severe GC pause!",
        "Zero memory change because Virtual Threads share one ThreadLocal map.",
        "JIT automatically deletes ThreadLocal objects.",
        "Carrier threads compress byte[] cleanly.",
      ], 0, "Never keep heavy per-thread caches inside ThreadLocal when using Virtual Threads."),
    qs("Code attempts to spawn `StructuredTaskScope.open()` using plain `javac App.java` on JDK 25 without `--enable-preview`.",
      "Why does compilation fail without preview flags?", [
        "StructuredTaskScope remained a Preview API (JEP 505/525) in Java 25/26 requiring --enable-preview until a finalizing JEP ships.",
        "StructuredTaskScope is only in java.sql.",
        "StructuredTaskScope requires Maven.",
        "StructuredTaskScope only runs inside JShell.",
      ], 0, "Always pass --enable-preview --release N when trying preview JEPs."),
    qs("Inside an outer `ScopedValue.where(ROLE, \"user\")`, inner code runs `ScopedValue.where(ROLE, \"admin\").run(...)` and checks `ROLE.get()` right after.",
      "What does `ROLE.get()` return after the nested scope exits cleanly?", [
        "\"user\"—nested rebinding applies strictly inside the nested scope and restores automatically on exit without touching sibling scopes!",
        "\"admin\" (mutated permanently).",
        "null.",
        "Throws NoSuchElementException.",
      ], 0, "Lexical nesting restores outer bindings cleanly."),

    q("advanced", "When running heavy JDBC/blocking workloads across 10,000 Virtual Threads, how should you protect downstream resources AND still observe residual carrier pinning?", [
      "Cap downstream concurrency with Semaphore/connection-pool bounds and monitor JFR event jdk.VirtualThreadPinned (e.g. if native JNI frames block inside calls).",
      "Disable Virtual Threads and go back to ThreadLocal pools.",
      "Call Thread.yield() in every loop.",
      "Increase heap to 1 TB only.",
    ], 0, "Virtual Threads simplify request concurrency cleanly when paired with Semaphore limits and JFR pinning visibility."),
    q("advanced", "Compare how parent-to-child sharing works between `InheritableThreadLocal` (mutable copy per child!) vs `ScopedValue` cleanly inside structured subtasks.", [
      "InheritableThreadLocal copies maps onto every spawned child thread; ScopedValue shares immutable parent bindings at O(1) cost automatically with structured child subtasks.",
      "ScopedValue copies mutably cleanly on new Thread() too.",
      "InheritableThreadLocal forbids GC forever.",
      "Both require calling .remove() manually inside child threads.",
    ], 0, "O(1) immutable sharing makes ScopedValue orders of magnitude cheaper than InheritableThreadLocal."),
    q("advanced", "Suppose you compute `ScopedValue.where(K, \"x\").call(...)`—what checked exception signature distinguishes `.call(CallableOp)` from `.run(Runnable)` cleanly in Java 25?", [
      "Carrier.call accepts generics CallableOp<R, X extends Throwable> allowing callers to propagate checked exceptions strongly typed without wrapping!",
      "Carrier.call always catches Exception and returns null.",
      "Carrier.call returns Future<R> asynchronously.",
      "Carrier.run propagates checked exceptions directly.",
    ], 0, "ScopedValue.CallableOp<R, X> preserves checked exception types seamlessly cleanly."),
  ],
  takeaways: [
    "Virtual Threads (`Java 21+`) + `Semaphore` caps + Java 24 `synchronized` unpinning + `ScopedValue` (`Java 25 JEP 506`) make synchronous Core Java servers simple, clean, and massively scalable.",
  ],
  next: {
    id: "m26-interview",
    label: "Next: Module 26 interview questions",
    connection: "Review Loom scheduling, pinning JEP 491, ScopedValue vs ThreadLocal and Structured Concurrency interview answers.",
  },
  references: [
    { title: "JEPs 444, 491, 506 & 505/525 — Project Loom Specifications", author: "OpenJDK", year: 2025, note: "Virtual Threads, synchronized unpinning, ScopedValue and Structured Concurrency." },
  ],
});

