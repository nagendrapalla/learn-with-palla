// Java course, Module 27 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m27-overview",
  module: 27,
  title: "Module 27: JVM Architecture, Class Loading and Bytecode Execution",
  subtitle: "HotSpot .class constant pool & Java 24 Class-File API, ClassLoader delegation, runtime data areas, opcodes & C1/C2 JIT + AOT",
  intro:
    "Write Java for a while and sooner or later you hit NoClassDefFoundError, wonder why identical microbenchmarks run 100x faster after warm-up, or need to inspect bytecode with javap. This module walks cleanly through class loading, stack frames, HotSpot JIT tiers and Java 24's standard Class-File API.",
  objectives: [
    "Trace Loading, Linking (Verify, Prepare, Resolve) and Initialization (<clinit>) phases plus Java 24 Class-File API (JEP 484)",
    "Apply Parent Delegation across Bootstrap, Platform and Application ClassLoaders and distinguish ClassNotFoundException vs NoClassDefFoundError",
    "Read HotSpot Runtime Data Areas, JVM operand-stack frames, javap -c/-v bytecode opcodes and try/catch exception tables",
    "Explain Interpreter -> C1 -> C2 Tiered JIT compilation (inlining, escape analysis, deoptimization) and Java 24 AOT loading/linking (JEP 483)",
  ],
  fits:
    "Level 3 turns from high-level concurrency back to JVM mechanics: Module 27 covers class loading & execution before Module 28 tackles Heap/GC and Module 29 covers jcmd/JFR diagnostics.",
  before: ["m26-review"],
  beforeNotes: ["Remember javac -> .class bytecode -> java execution flow from Module 1 as we zoom straight inside the JVM."],
  ids: [
    "m27-bytecode-and-classfile-api",
    "m27-classloading-delegation",
    "m27-runtime-areas-and-opcodes",
    "m27-jit-tiered-and-aot",
    "m27-review",
    "m27-interview",
  ],
  notes: [
    ".class file magic 0xCAFEBABE, Constant Pool, minor/major versions and Java 24 JEP 484 ClassFile API.",
    "Loading, Verification, Preparation, Resolution, <clinit> Initialization and Bootstrap/Platform/App ClassLoader parent delegation.",
    "Thread-private PC/JVM Stacks/Native Stacks vs shared Heap & Metaspace, operand stack vs local variable slots and javap opcodes.",
    "Tiered JIT (0 Interpreter, 1-3 C1, 4 C2), inlining, scalar replacement escape analysis, deoptimization and Java 24 JEP 483 AOT cache.",
    "A recap, MiniClassInspectorApp project using java.lang.classfile (Java 24+), static-init failure case and a 15-question quiz.",
    "Interview questions on ClassNotFoundException vs NoClassDefFoundError, delegation, Preparation vs Init and C2 Escape Analysis.",
  ],
  aside: [
    "ClassNotFoundException vs NoClassDefFoundError",
    "`ClassNotFoundException` is a **checked** exception thrown dynamically (`Class.forName`) when no class definition was found. `NoClassDefFoundError` is a JVM **LinkageError** thrown either when a compile-time dependency disappeared at runtime OR a class previously failed `<clinit>` once!",
  ],
  takeaways: [
    "Module 27 has four deep lessons, a review with mini project and quiz, and an interview page.",
    "Tested ClassFile inspection and ClassLoader helpers compile into the Module 27 practice pack.",
  ],
  next: {
    id: "m27-bytecode-and-classfile-api",
    connection: "Start inside .class files with 0xCAFEBABE headers, Constant Pools and Java 24's Class-File API (JEP 484).",
  },
});
