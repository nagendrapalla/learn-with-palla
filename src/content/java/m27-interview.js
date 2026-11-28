// Java course, Module 27, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m27-interview",
  module: 27,
  title: "Module 27 interview questions",
  about: "JVM Runtime Areas, PermGen->Metaspace, ClassLoader delegation, ClassNotFound vs NoClassDefFound, Escape Analysis & JIT",
  basic: [
    a("Trace the three main phases of Java Class Loading.", "basic", [
      "1) **Loading** (reads `.class` bytes via ClassLoader into Metaspace + `Class<?>` mirror). 2) **Linking** (**Verification** of bytecode safety -> **Preparation** allocating static variables to type zero defaults -> **Resolution** binding symbolic Constant Pool links). 3) **Initialization** (executing static variable initializers and `static {}` blocks in `<clinit>`).",
    ]),
    a("What is the difference between `ClassNotFoundException` and `NoClassDefFoundError`?", "basic", [
      "`ClassNotFoundException` is a checked `Exception` thrown when code explicitly asks to load a class by String name (`Class.forName(...)`, `loadClass(...)`) and fails. `NoClassDefFoundError` is a serious runtime `LinkageError` (`Error`) thrown when the JVM tries directly linking a class present at compile time that vanished at runtime—OR whose `<clinit>` already threw `ExceptionInInitializerError` earlier!",
    ]),
    a("Where did PermGen go in Java 8, and why?", "basic", [
      "Java 8 removed fixed heap PermGen completely, moving class metadata into dynamically growing native OS **Metaspace** (`-XX:MaxMetaspaceSize`) while moving interned Strings and static variables directly into the main Java Heap.",
    ]),
  ],
  intermediate: [
    a("Explain Parent Delegation (`Bootstrap -> Platform -> Application`) and why Java enforces it.", "intermediate", [
      "When asked for a class, a child ClassLoader asks its parent first all the way up to the native **Bootstrap ClassLoader** (`java.base`, `String.class.getClassLoader() == null`). The child searches its classpath *only if* every ancestor failed. This stops untrusted libraries from spoofing core classes like `java.lang.String` or `java.lang.Object`.",
    ]),
    a("What sits inside a single JVM Stack Frame, and why are local variables indexed slightly differently in static vs instance methods?", "intermediate", [
      "A Stack Frame holds the **Local Variable Array**, **Operand Stack**, and **Frame Data / Constant Pool reference**. Instance methods automatically reserve slot `0` for `this` (`aload_0`) so arguments start at `1`; `static` methods have no `this` so parameter 1 sits at `0`. `long` and `double` span two slots cleanly.",
    ]),
    a("How do Tiered Compilation (`Interpreter`, `C1`, `C2`) and **Deoptimization** work together?", "intermediate", [
      "HotSpot boots rapidly via the bytecode Interpreter (Tier 0), profiles counts into fast-compiling C1 (Tiers 1–3), and compiles hottest loops/methods cleanly with speculative C2 (Tier 4). If runtime assumptions break (e.g. a second subclass appears at a monomorphic site), an **Uncommon Trap** cleanly reconstructs interpreter stack frames from C2 registers and falls back safely!",
    ]),
  ],
  advanced: [
    a("What is **Escape Analysis** (`Scalar Replacement` & `Lock Elision`) in C2 JIT?", "advanced", [
      "If C2 proves a newly allocated object never escapes its thread or method (`NoEscape`), **Scalar Replacement** omits heap allocation entirely and decomposes fields into CPU registers (`zero GC cost!`). If an object is strictly thread-local, **Lock Elision** strips redundant `synchronized` lock acquisitions cleanly.",
    ], code(`public class EscapeSample {\n    record Pt(int x, int y) {}\n    static int calc(int n) {\n        Pt p = new Pt(n, n + 1); // candidate for scalar replacement in hot loops\n        return p.x() + p.y();\n    }\n    public static void main(String[] args) { System.out.println(calc(5)); }\n}`, "11", { filename: "EscapeSample.java" })),
    a("What problems do Java 24's **Class-File API (`JEP 484`)** and **Ahead-of-Time Class Loading & Linking (`JEP 483`)** solve?", "advanced", [
      "`java.lang.classfile.ClassFile` (`JEP 484`) removes reliance on external bytecode libraries like ASM that lag behind every 6-month JDK `.class` major version bump. **JEP 483** (`Project Leyden`) shifts class loading and linking cleanly ahead-of-time into cached images from training runs to cut startup and warmup latency.",
    ]),
  ],
  takeaways: [
    "Connect `.class` bytecode, Parent Delegation, Stack Frames, C1/C2 JIT speculation + Escape Analysis, and modern Leyden/ClassFile enhancements coherently.",
  ],
  next: {
    id: "m28-overview",
    label: "Next: Module 28 — Memory Management, Garbage Collection & Tuning",
    connection: "Explore object memory headers, TLABs, Strong/Weak/Phantom references, G1/ZGC/Shenandoah collectors and heap diagnostics.",
  },
  references: [
    { title: "JVM Specification & OpenJDK HotSpot Internals", author: "Oracle & OpenJDK", year: 2025, note: "Class loading, Stack frames, JIT Escape Analysis and JEPs 483/484." },
  ],
});
