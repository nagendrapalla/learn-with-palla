// Java course, Module 24, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m24-interview",
  module: 24,
  title: "Module 24 interview questions",
  about: "CPU reordering, happens-before edges, volatile vs synchronized/atomics, this-escape, DCL & Safe Publication",
  basic: [
    a("What problem does the Java Memory Model (JMM) solve?", "basic", [
      "Compilers, JIT optimizers and multi-core CPUs reorder instructions and buffer writes in per-core caches/store buffers. The JMM defines formal **happens-before** rules specifying exactly when a write performed by one thread is guaranteed visible (and ordered) to another thread.",
    ]),
    a("Does marking `count` as `volatile` make `count++` thread-safe?", "basic", [
      "**No.** `volatile` guarantees cross-thread visibility and prevents instruction reordering/register caching, but `count++` is still three separate operations (read, add 1, write). Two concurrent threads reading `5` both write `6`. Use `AtomicInteger` or `LongAdder`.",
    ]),
    a("Why shouldn't you use `Thread.sleep(50)` to wait for another thread's shared variable writes?", "basic", [
      "`Thread.sleep` creates **zero** formal JMM happens-before edge, fails spuriously whenever OS load or GC stalls threads, and adds brittle artificial latency. Always coordinate with `join()`, `CountDownLatch`, `CompletableFuture` or locks.",
    ]),
  ],
  intermediate: [
    a("Name four core **happens-before** edges in Java.", "intermediate", [
      "1) **Program Order** within a thread. 2) **Monitor unlock -> lock** on the *same* monitor. 3) **`volatile` write -> read** of the *same* variable (including `Atomic*`). 4) **Thread `start()`** before `run()` starts, and `run()` completion before **`join()`** returns—plus **transitivity** across them.",
    ]),
    a("What is 'volatile piggybacking'?", "intermediate", [
      "Because happens-before is transitive (`A hb B` and `B hb C` => `A hb C`), if Thread 1 writes normal non-volatile fields first and *then* writes `volatile ready = true`, any Thread 2 reading `ready == true` is guaranteed by transitivity to see all those earlier normal writes too.",
    ]),
    a("Why does `volatile int[] nums = new int[4];` still allow stale element reads across threads?", "intermediate", [
      "Applying `volatile` to an array declares only the **array reference** variable `nums` volatile—not `nums[0]..nums[3]`. For element-level volatile/CAS semantics, use `AtomicIntegerArray` or `MethodHandles.arrayElementVarHandle(int[].class)`.",
    ]),
    a("Why must the instance field in Double-Checked Locking (`DCL`) be `volatile`?", "intermediate", [
      "Executing `instance = new Singleton();` involves allocating memory, assigning the reference, and running the constructor—which compilers/CPUs may reorder! Without `volatile`, another thread seeing `instance != null` outside `synchronized` can observe uninitialized zero/null fields. Even simpler, use the **Initialization-on-Demand Holder** pattern or an `enum` singleton.",
    ], code(`public class BestLazySingleton {\n    private BestLazySingleton() {}\n    private static class Holder { static final BestLazySingleton INST = new BestLazySingleton(); }\n    public static BestLazySingleton get() { return Holder.INST; }\n    public static void main(String[] args) { System.out.println(get() == get()); }\n}`, "true", { filename: "BestLazySingleton.java" })),
  ],
  advanced: [
    a("What happens if a constructor leaks `this` (e.g., registers an event listener or starts a thread passing `this`) before returning?", "advanced", [
      "Another thread can dereference the escaped `this` *before* the end-of-constructor **`final` freeze barrier** runs! That breaks JSR-133 final-field visibility guarantees, allowing another core to see `null` or `0` even in `final` fields. Always construct first, then register/start inside a static factory method.",
    ]),
    a("State the four classic ways to **safely publish** an object reference across Java threads.", "advanced", [
      "1) Initialize inside a `static` initializer (`Holder` / `static final`). 2) Store the reference inside a `volatile` field or `AtomicReference`. 3) Store it inside a `final` field of another properly constructed (non-escaped) object. 4) Guard reads and writes with the *same* monitor or `Lock`.",
    ]),
  ],
  takeaways: [
    "Every cross-thread data handoff needs a clear happens-before edge, safe publication without constructor escape, and atomic ops for multi-step mutations.",
  ],
  next: {
    id: "m25-overview",
    label: "Next: Module 25 — Modern Concurrency (Executors, ForkJoin & CompletableFuture)",
    connection: "Move from raw threads and memory visibility into ExecutorService pools, ForkJoinPool, CompletableFuture and synchronizers.",
  },
  references: [
    { title: "JSR-133 Java Memory Model FAQ", author: "Jeremy Manson & Brian Goetz", year: 2004, note: "Happens-before, volatile, final freeze and DCL." },
  ],
});

