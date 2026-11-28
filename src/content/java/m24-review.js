// Java course, Module 24 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m24-review",
  module: 24,
  title: "Module 24 review: The Java Memory Model (JMM)",
  intro:
    "Check that you can diagnose JIT hoisting and store-buffer visibility bugs, trace all JMM happens-before rules, distinguish volatile vs atomic operations, prevent constructor 'this' escape, and choose clean safe-publication idioms.",
  objectives: [
    "Summarise all three lessons of Module 24 from memory",
    "Build SafePublisherApp.java demonstrating Holder laziness, immutable record volatile swaps and zero-'this'-escape factories",
    "Explain why Double-Checked Locking without volatile once broke Java 1.4/1.5 JVMs cleanly",
    "Score at least 12 out of 15 on the Module 24 assessment",
  ],
  ids: [
    "m24-caches-reordering-hb",
    "m24-volatile-and-visibility",
    "m24-final-and-safe-publication",
  ],
  notes: [
    "Without a happens-before edge, JIT register hoisting and CPU store buffers reorder writes/reads arbitrarily across threads.",
    "volatile prevents register caching and establishes write->read memory fences cleanly, yet NEVER makes compound count++ or array slots atomic.",
    "final freeze guarantees safe visibility once constructors return without escaping 'this'; prefer Holder classes or AtomicReference over hand-rolled DCL.",
  ],
  project: {
    short: "Safe Publication & Lock-Free Snapshot Configurator",
    block: {
      title: "SafePublisherApp.java",
      goal: "Combine a lazy Initialization-on-Demand `Registry` holder, an immutable `record Snapshot` swapped via `volatile` (captured once into locals cleanly), and a zero-escape static factory launching an isolated virtual-thread reader.",
      requirements: [
        "Verify `Holder` initializes lazily on first access without `synchronized` overhead on reads",
        "Capture `Snapshot cur = active;` into a single local variable before asserting multi-field invariants",
        "Start worker threads strictly inside static factory methods after construction completes",
      ],
      steps: [
        "Define `record Snapshot(int version, int min, int max)` enforcing `min <= max` in compact constructor.",
        "Build `static class Holder` holding singleton `SafePublisherApp` instance.",
        "Swap snapshot safely via `volatile` across threads and verify `min <= max` consistently.",
      ],
      starter: {
        filename: "SafePublisherApp.java",
        code: `public class SafePublisherApp {\n    public static void main(String[] args) throws InterruptedException {\n        // TODO: build Holder singleton, immutable Snapshot volatile swap, and static factory reader\n    }\n}\n`,
      },
      stretch: [
        "Replace `volatile` write with `AtomicReference.compareAndSet` optimistic snapshot version checks (`cur.version() < next.version()`).",
        "Stress test with 8 virtual reader threads checking `snap.min() <= snap.max()`.",
      ],
      solution: {
        filename: "SafePublisherApp.java",
        output: "Holder same: true\nPublished invariant min<=max: true\nFactory label: worker-1",
        code: `public class SafePublisherApp {\n    record Snapshot(int min, int max) {\n        Snapshot { if (min > max) throw new IllegalArgumentException("min > max"); }\n    }\n    private static volatile Snapshot active = new Snapshot(1, 10);\n\n    private SafePublisherApp() {}\n    private static class Holder { static final SafePublisherApp INSTANCE = new SafePublisherApp(); }\n    static SafePublisherApp instance() { return Holder.INSTANCE; }\n\n    static class Worker {\n        final String label;\n        private Worker(String label) { this.label = label; }\n        static Worker launch(String label) throws InterruptedException {\n            Worker w = new Worker(label);\n            Thread t = Thread.ofVirtual().start(() -> System.out.println("Factory label: " + w.label));\n            t.join();\n            return w;\n        }\n    }\n\n    public static void main(String[] args) throws InterruptedException {\n        System.out.println("Holder same: " + (instance() == instance()));\n        Thread writer = Thread.ofVirtual().start(() -> active = new Snapshot(50, 60));\n        writer.join();\n        Snapshot snap = active;\n        System.out.println("Published invariant min<=max: " + (snap.min() <= snap.max()));\n        Worker.launch("worker-1");\n    }\n}`,
      },
      solutionNote:
        "Combining immutable records, volatile swap captured into a local reference, and static factories avoids locks cleanly on read-heavy state.",
    },
  },
  real: {
    lead: "In real pre-JSR-133 Java servers, Double-Checked Locking without volatile famously caused rare production NullPointerExceptions on already non-null singletons!",
    helps: [
      t("Object allocation and constructor execution can reorder", "Without volatile, CPU/JIT can publish instance != null before Helper's constructor stores initial field values."),
      t("Holder pattern eliminates both traps and synchronization", "JVM class initialization (<clinit>) already acquires an internal lock once cleanly and eliminates DCL complexity completely."),
    ],
    title: "Why Double-Checked Locking broke without volatile—and why Holder won",
    text: "Classic pre-Java-5 textbooks showed `if (inst == null) synchronized (X.class) { if (inst == null) inst = new X(); }`. Under CPU/JIT reordering, `inst = new X()` compiles to: 1) allocate memory; 2) **publish pointer to `inst`**; 3) execute constructor body! Another thread calling `getInstance()` saw `inst != null` outside `synchronized` and dereferenced uninitialized fields (`null`/`0`) before step 3 ran! JSR-133 fixed `volatile` DCL cleanly, yet the **Bill Pugh static Holder idiom** stays cleaner with zero volatile fences on reads.",
    takeaway: "Prefer Initialization-on-Demand Holder or `enum` singletons cleanly; never write non-`volatile` DCL.",
    tryIt: [
      "Remember the four safe publication idioms: static initializer / Holder, `final` field (without `this` escape), `volatile` / `Atomic*`, or proper shared lock.",
    ],
  },
  quiz: [
    q("concept", "Why can a worker loop `while (!stop) work();` hang forever when `stop` is a plain non-`volatile` boolean updated by another thread?", [
      "Without a happens-before edge, JIT compilers can hoist reading `stop` into a CPU register once outside the loop (infinite spin).",
      "Java booleans default to true across threads.",
      "Worker threads ignore boolean fields completely.",
      "Garbage collection freezes booleans.",
    ], 0, "Mark stop volatile or use AtomicBoolean so every loop iteration reads current visibility."),
    q("concept", "Suppose Thread A unlocks `lockA`, while Thread B locks a DIFFERENT monitor `lockB`. Does any JMM happens-before edge exist between Thread A and Thread B?", [
      "No! Happens-before monitor edges exist strictly between unlock and subsequent lock on the SAME monitor object.",
      "Yes—every synchronized block flushes global RAM across every thread.",
      "Yes—if both classes live in the same package.",
      "Only on multi-core CPUs.",
    ], 0, "Matching lock/volatile target identity is required for JMM visibility."),
    q("concept", "Which JMM edge guarantees writes made by `main` BEFORE calling `worker.start()` are visible inside `worker.run()`?", [
      "The Thread start() rule (actions before t.start() happen-before any action in started thread t)",
      "Finalizer rule",
      "Only if all fields are volatile",
      "Thread.sleep rule",
    ], 0, "start() and join() both act as natural synchronization visibility barriers."),
    q("concept", "What does `volatile` NOT provide that `AtomicInteger` or `synchronized` provides?", [
      "Compound atomicity for read-modify-write sequences like count++ or check-then-act",
      "Memory visibility across threads",
      "Protection against JIT loop hoisting",
      "64-bit long/double write atomicity",
    ], 0, "volatile handles single reads/writes, never compound multi-step updates."),
    q("concept", "What does declaring `private volatile int[] arr = new int[4];` actually make volatile?", [
      "Only reads/writes of the `arr` reference itself—arr[0] slot accesses remain non-volatile!",
      "Every element arr[0..3] automatically becomes atomic too.",
      "Compilation error—arrays cannot be volatile.",
      "Turns int[] into AtomicIntegerArray automatically.",
    ], 0, "Use AtomicIntegerArray or MethodHandles.arrayElementVarHandle for element-level volatility."),
    q("concept", "Under JSR-133, when is another thread guaranteed to observe initialized **`final`** fields without explicit synchronization?", [
      "Once the constructor finishes cleanly without allowing the 'this' reference to escape before construction completes.",
      "Only inside synchronized blocks.",
      "Never—final fields also require volatile.",
      "Only for static fields.",
    ], 0, "final freeze barrier guarantees immutable fields never appear uninitialized once safely constructed."),
    q("concept", "How does spawning `new Thread(() -> read(this.name)).start()` inside a constructor defeat JMM `final` freeze guarantees?", [
      "Escaping 'this' exposes the half-constructed object before the end-of-constructor freeze barrier completes.",
      "Constructors cannot construct Thread objects.",
      "Thread.start() throws IllegalStateException inside constructors.",
      "Final fields reset to null when passed to lambdas.",
    ], 0, "Construct first, then pass 'this' or launch threads inside a static factory method!"),
    q("concept", "Why MUST the singleton reference field in Double-Checked Locking (`if (inst == null) synchronized...`) be declared **`volatile`**?", [
      "To prevent threads outside synchronized from observing a non-null pointer to partially constructed object memory before constructor execution finishes.",
      "So Garbage Collection skips the singleton.",
      "Because synchronized refuses non-volatile static fields.",
      "To allow two instances temporarily.",
    ], 0, "Without volatile, pointer assignment and constructor writes can reorder."),

    qs("Code writes `payload = 42; ready = true;` (`ready` is `volatile`, `payload` is plain `int`), and another thread waits `while (!ready);` then prints `payload`.",
      "Is `payload == 42` guaranteed by JMM?", [
        "Yes! Program Order (payload=42 hb ready=true) + Volatile Edge (ready=true hb ready==true) + Transitivity guarantees payload == 42 ('volatile piggybacking').",
        "No—payload must also be volatile.",
        "Only if Thread.sleep runs first.",
        "No—it prints 0 randomly.",
      ], 0, "Transitivity over a single volatile publish barrier is heavily used inside JDK internals."),
    qs("Code tracks concurrent web requests with `private volatile int hits = 0;` and runs `hits++;` across 4 threads `1000` times each.",
      "Why does the final count frequently finish under `4000`?", [
        "hits++ expands into read + add + store, so two threads reading the same value overwrite each other despite volatile visibility.",
        "volatile drops writes every 100 calls.",
        "JIT removes volatile increments.",
        "4000 overflows 32-bit int.",
      ], 0, "Use AtomicInteger / LongAdder for concurrent increments."),
    qs("Reader code checks `if (active.min() <= active.max())` on `private static volatile Range active = ...;` while another thread swaps `active` between `(1, 5)` and `(10, 20)`.",
      "How can `active.min() <= active.max()` ever fail (`10 <= 5` -> `false`!)?", [
        "Calling active.min() reads the new (10,20) reference, wait: reading active.max() first could read old 5 while active.min() reads new 10! Snapshot Range s = active; once into a local variable.",
        "volatile prevents calling record accessors.",
        "Java evaluates parameters backward only in tests.",
        "It cannot fail.",
      ], 0, "Capture volatile snapshots once into a local reference before reading multiple components!"),
    qs("Code stores mutable `List<String>` in `private volatile List<String> log = new ArrayList<>();` and multiple threads call `log.add(msg)`.",
      "Why does this still throw `ArrayIndexOutOfBoundsException` / corrupt internal elements?", [
        "volatile protects only reassigning `log = ...`, NOT concurrent internal mutations to the backing ArrayList array.",
        "ArrayList forbids volatile references.",
        "volatile slows ArrayList.add into deadlock.",
        "CopyOnWriteArrayList cannot add Strings.",
      ], 0, "Use immutable List snapshots (`List.copyOf`) on replace, or a thread-safe collection (`ConcurrentLinkedQueue` / `CopyOnWriteArrayList`)."),

    q("advanced", "Why does Bill Pugh's static nested `Holder` class guarantee thread-safe lazy initialization without explicit `synchronized`?", [
      "The JVM defers initializing Holder until first active use (`Holder.INSTANCE`), and executes `<clinit>` under an internal JVM class-initialization lock.",
      "Nested static classes run on daemon threads automatically.",
      "static final bypasses heap allocation completely.",
      "javac inserts ReentrantLock inside Holder.",
    ], 0, "Class-initialization guarantees clean one-time initialization visibility everywhere."),
    q("advanced", "How many **Safe Publication** ways exist in standard JMM to share a newly created mutable-state-free or effectively-immutable object across threads?", [
      "Four: static initializer (<clinit>), storing ref in volatile/AtomicReference, storing ref in final field of safely constructed object, or guarding access via a shared lock.",
      "Only synchronized methods.",
      "Only Thread.sleep delays.",
      "Only Serialization.",
    ], 0, "Pick static init/Holder, volatile/AtomicReference, final field, or lock protection."),
    q("advanced", "Why does mutating a `private final` field via deep reflection (which JEP 500 restricts in modern Java) violate JMM safety?", [
      "It breaks the end-of-constructor final freeze guarantee, allowing JIT constant-folding and unsynchronized readers across cores to see stale values indefinitely.",
      "final fields live in native C memory.",
      "It resets ThreadLocal maps.",
      "JVM crashes immediately on every OS.",
    ], 0, "Keeping final fields truly immutable preserves both JIT optimizations and JMM freeze guarantees."),
  ],
  takeaways: [
    "Think in **happens-before** edges, never CPU guesswork or `Thread.sleep` timing.",
    "Distinguish `volatile` visibility/ordering from compound atomicity, avoid `this` escape, and publish safely via `Holder`, `final`, `AtomicReference` or locks.",
  ],
  next: {
    id: "m24-interview",
    label: "Next: Module 24 interview questions",
    connection: "Practise explaining happens-before, volatile piggybacking, DCL and safe publication before Module 25 Executors.",
  },
  references: [
    { title: "JSR-133 & Java Concurrency in Practice Ch. 3 & 16", author: "Goetz / Pugh", year: 2006, note: "Safe publication, final freeze and happens-before." },
  ],
});

