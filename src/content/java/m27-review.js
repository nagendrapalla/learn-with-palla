// Java course, Module 27 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m27-review",
  module: 27,
  title: "Module 27 review: JVM Architecture, Class Loading & Bytecode",
  intro:
    "Check that you understand .class layout and the Java 24 Class-File API, Loading/Linking/Initialization phases and Parent Delegation, Heap vs Metaspace vs Stack Frames, and C1/C2 JIT + Escape Analysis + AOT linking.",
  objectives: [
    "Summarise all four lessons of Module 27 from memory",
    "Build ClassModelInspectorApp.java using Java 24+ java.lang.classfile.ClassFile to inspect JDK classes",
    "Explain why circular static{} initialization causes silent deadlocks/nulls across threads cleanly",
    "Score at least 12 out of 15 on the Module 27 assessment",
  ],
  ids: [
    "m27-jvm-and-classfile",
    "m27-classloading-delegation",
    "m27-runtime-areas-bytecode",
    "m27-jit-tiered-and-aot",
  ],
  notes: [
    ".class contains 0xCAFEBABE, major version (44 + release), Constant Pool, fields, methods and attributes; Java 24 JEP 484 provides java.lang.classfile.ClassFile.",
    "Loading -> Verify -> Prepare (zeros!) -> Resolve -> Initialization (<clinit>); compile-time constants & array allocations don't trigger <clinit>; App -> Platform -> Bootstrap delegation.",
    "Heap & Metaspace (native RAM) are shared; Stack frames hold Local Arrays (long/double = 2 slots) and Operand Stacks; zero-overhead Exception tables.",
    "Tiered JIT moves Level 0 -> C1 -> C2 cleanly; Escape Analysis drives scalar replacement & lock elision; deoptimization falls back safely; JEP 483 adds AOT linking cache.",
  ],
  project: {
    short: "Java 24+ ClassFile Bytecode Inspector",
    block: {
      title: "ClassModelInspectorApp.java",
      goal: "Load `java/util/Optional.class` using Java 24 `java.lang.classfile.ClassFile.of().parse(...)`, summarize its supertype, method count and public `isPresent` / `orElseThrow` methods cleanly.",
      requirements: [
        "Use `ClassLoader.getSystemResourceAsStream(\"java/util/Optional.class\")`",
        "Parse into `ClassModel` via `ClassFile.of().parse(bytes)` (Java 24 JEP 484)",
        "Inspect `thisClass().asInternalName()`, `superclass().map(...)` and filter method names",
      ],
      steps: [
        "Read `Optional.class` bytes safely inside `try-with-resources`.",
        "Parse `ClassModel` and inspect `isFinal` flag + `" + "of" + "`/`" + "orElse" + "` presence.",
        "Print clean bytecode summary without printing JDK-version-dependent `majorVersion`.",
      ],
      starter: {
        filename: "ClassModelInspectorApp.java",
        code: `import java.io.InputStream;\nimport java.lang.classfile.*;\n\npublic class ClassModelInspectorApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: parse java/util/Optional.class via ClassFile.of().parse(...) cleanly\n    }\n}\n`,
      },
      stretch: [
        "Walk each method's `CodeAttribute` counting `Instruction` items via `codeModel.elementList()`.",
        "Generate a tiny valid `HelloGenerated.class` in memory using `ClassFile.of().build(...)` cleanly.",
      ],
      solution: {
        since: "24",
        filename: "ClassModelInspectorApp.java",
        output: "Class: java/util/Optional\nSuper: java/lang/Object\nHas orElse: true",
        code: `import java.io.InputStream;\nimport java.lang.classfile.*;\n\npublic class ClassModelInspectorApp {\n    public static void main(String[] args) throws Exception {\n        try (InputStream in = ClassLoader.getSystemResourceAsStream("java/util/Optional.class")) {\n            ClassModel cm = ClassFile.of().parse(in.readAllBytes());\n            System.out.println("Class: " + cm.thisClass().asInternalName());\n            System.out.println("Super: " + cm.superclass().map(s -> s.asInternalName()).orElse("none"));\n            boolean hasOrElse = cm.methods().stream().anyMatch(m -> m.methodName().equalsString("orElse"));\n            System.out.println("Has orElse: " + hasOrElse);\n        }\n    }\n}`,
      },
      solutionNote:
        "java.lang.classfile.ClassFile ships directly in java.base cleanly since Java 24 (JEP 484)—zero ASM dependency needed.",
    },
  },
  real: {
    lead: "Two classes whose static{} initializers reference each other concurrently can deadlock the entire JVM forever on Class Initialization locks!",
    helps: [
      t("<clinit> executes under an exclusive JVM initialization lock", "Only one thread runs Foo.<clinit>() while competing threads calling Foo wait cleanly until it completes."),
      t("Thread A initing Foo -> Bar while Thread B inits Bar -> Foo cycles!", "A holds Foo's class-init lock waiting for Bar's; B holds Bar's waiting for Foo's—both stall permanently!"),
    ],
    title: "Why static{} circular dependencies deadlock JVM startup threads silently",
    text: "By JVM specification (JVMS §5.5), each class initialization `<clinit>` acquires a hidden internal initialization lock per class so static initializers never run twice concurrently. If `ConfigA`'s `static {}` reads `ConfigB.VAL` while another thread concurrently starts initializing `ConfigB` whose `static {}` touches `ConfigA.VAL`, both threads hold one class's initialization lock while waiting for the other cleanly forever—producing a stack dump (`WAITING` on class initialization rather than `synchronized`!). Keep `static {}` blocks completely acyclic and free of thread waits.",
    takeaway: "Keep `static {}` blocks simple, fast, acyclic and strictly single-threaded.",
    tryIt: [
      "Inspect any multi-class `static {}` chain carefully during code reviews—move complex wiring cleanly into explicit startup/factory methods.",
    ],
  },
  quiz: [
    q("concept", "Which JDK release finalized the standard **`java.lang.classfile.ClassFile`** API (`JEP 484`) inside `java.base`?", [
      "Java 24",
      "Java 17",
      "Java 21",
      "Java 8",
    ], 0, "Class-File API debuted in preview 22–23 and finalized cleanly in Java 24 (JEP 484)."),
    q("concept", "What `.class` major version number corresponds to **Java 21** (and **Java 17**)?", [
      "Java 21 = 65; Java 17 = 61 (formula 44 + feature)",
      "Java 21 = 21; Java 17 = 17",
      "Java 21 = 55; Java 17 = 51",
      "Java 21 = 70; Java 17 = 64",
    ], 0, "Add 44 to the Java release version: 44 + 8 = 52, 44 + 17 = 61, 44 + 21 = 65."),
    q("concept", "During JVM **Preparation** (inside Linking), what value is assigned to `static int count = 42;`?", [
      "0 (its type zero-default—the assignment `= 42` waits until Initialization <clinit>!)",
      "42 immediately",
      "null",
      "-1",
    ], 0, "Only compile-time static final constants bind in Preparation/constant pool directly; ordinary static = 42 executes inside <clinit>."),
    q("concept", "Why does Parent Delegation (`App -> Platform -> Bootstrap`) prevent user code from replacing `java.lang.String` with a rogue version on `--class-path`?", [
      "AppClassLoader delegates upward first, so Bootstrap loads the genuine JDK String from java.base before the application classpath is ever consulted.",
      "javac forbids naming a class String anywhere.",
      "String.class is encrypted with RSA.",
      "ClassLoader throws SecurityException if classpath has more than 2 JARs.",
    ], 0, "Core JDK integrity relies cleanly on Bootstrap-first parent delegation."),
    q("concept", "Compare `ClassNotFoundException` vs `NoClassDefFoundError`.", [
      "ClassNotFoundException is thrown cleanly on explicit dynamic load (Class.forName) when missing; NoClassDefFoundError is a LinkageError when a compile-time dependency is missing at runtime OR previously failed <clinit>!",
      "NoClassDefFoundError happens only during javac compilation.",
      "ClassNotFoundException crashes the entire OS.",
      "They are aliases.",
    ], 0, "If a class threw ExceptionInInitializerError earlier, every later touch throws NoClassDefFoundError!"),
    q("concept", "Where did class metadata move in **Java 8** when **PermGen** was removed?", [
      "Metaspace (allocated in native OS memory outside the Java heap)",
      "Code Cache",
      "Thread Operand Stack",
      "Young Generation Eden",
    ], 0, "Metaspace freed developers from fixed PermGen heap sizes cleanly, though OS native memory limits still require -XX:MaxMetaspaceSize when dynamically loading classes."),
    q("concept", "How many local-variable slots does a single `long` or `double` parameter occupy inside a JVM Stack Frame?", [
      "2 consecutive 32-bit slots (reference/int/float/boolean occupy 1 slot)",
      "1 slot always",
      "4 slots",
      "8 slots",
    ], 0, "long/double occupy pairs of slots inside bytecode local arrays & operand stacks."),
    q("concept", "Which bytecode invocation opcode backs **Java 8+ lambdas** and **Java 9+ compact String concatenation** cleanly?", [
      "invokedynamic",
      "invokestatic",
      "invokevirtual",
      "invokespecial",
    ], 0, "invokedynamic decouples call-site bootstrap linkage cleanly from fixed compile-time class names."),

    qs("Code defines `class Holder { static final int N = 100; static { System.out.print(\"GO\"); } }` and `main` prints `Holder.N`.",
      "Does `\"GO\"` print?", [
        "No! static final primitive/String literals are compile-time constants folded into caller bytecode by javac without initializing Holder.",
        "Yes—every static reference initializes Holder.",
        "Throws IllegalAccessError.",
        "Only prints on Java 8.",
      ], 0, "Compare static final int N = 100 (constant!) vs static final int N = Math.abs(-100) (runtime -> triggers <clinit>!)."),
    qs("Two concurrent threads load `Foo` (whose `static {}` touches `Bar`) and `Bar` (whose `static {}` touches `Foo`).",
      "What can happen cleanly in HotSpot?", [
        "JVM hangs silently in deadlock because each thread holds one hidden class-initialization lock waiting for the other!",
        "JVM silently skips Bar.<clinit> cleanly.",
        "javac detects circular static blocks at compile time always.",
        "JVM kills Thread 2 automatically.",
      ], 0, "Eliminate circular static initializer dependencies completely."),
    qs("A hot method loops 1,000,000 times allocating a small local `record Vec(int x, int y)` strictly used inside the loop to compute a scalar `long` total.",
      "Why does heap allocation profiling often show near-zero `Vec` allocations after C2 warms up?", [
        "C2 Escape Analysis proves Vec never escapes the thread/method and applies Scalar Replacement—storing x and y directly in CPU registers!",
        "Java stores records in Metaspace cleanly.",
        "javac deletes record classes automatically.",
        "Vec lives on stack frames inside bytecode literally.",
      ], 0, "Note JVM Escape Analysis does the scalar replacement in JIT C2 machine code—bytecode itself always emits 'new'."),
    qs("A monomorphic virtual call site `processor.handle(x)` was aggressively inlined by C2. Minutes later, a new plugin subclass of `Processor` hits that same call site.",
      "How does HotSpot recover correctness cleanly without crashing?", [
        "The speculative guard fails via an Uncommon Trap, deoptimizing safely back to interpreter state before re-compiling cleanly as bimorphic/vtable!",
        "Corrupts memory cleanly unless -Xint is enabled.",
        "Throws AbstractMethodError.",
        "Blocks the plugin thread permanently.",
      ], 0, "Safe deoptimization lets HotSpot speculate aggressively without compromising Java safety."),

    q("advanced", "What makes Java 24's **JEP 483 (Ahead-of-Time Class Loading & Linking)** faster than classic Class Data Sharing alone?", [
      "AOT cache stores classes already loaded AND **linked** (verified/resolved) from a training run immediately ready on startup cleanly, slashing cold JVM boot/warmup.",
      "It compiles bytecode permanently with zero JIT.",
      "It removes all Java threads.",
      "It compresses .jar files via LZ4 only.",
    ], 0, "Project Leyden shifts repetitive startup class loading/linking work ahead-of-time into cached images."),
    q("advanced", "Why does calling `System.out.println` inside an empty `try { int x = a / b; } catch (ArithmeticException e) {}` NOT slow down the non-throwing path in bytecode?", [
      "Bytecode emits ZERO jump/check instructions for entering try blocks; exception handlers sit in a static metadata table consulted only when athrow actually fires.",
      "JVM compiles catch blocks into background threads.",
      "try blocks disable GC barriers.",
      "ArithmeticException is checked at compile time.",
    ], 0, "Unthrown try blocks are essentially free; throwing & stack-trace capture is the expensive path."),
    q("advanced", "Where is local variable `0` ALWAYS assigned inside bytecode for an **instance** method vs a **`static`** method?", [
      "Instance methods always place 'this' in local slot 0 (params start at 1); static methods place param 1 in local slot 0.",
      "Both always put param 1 at slot 0.",
      "Slot 0 holds return address everywhere.",
      "Static methods put Class<?> in slot 0.",
    ], 0, "Inspect aload_0 at the top of any instance method in javap -c to see 'this' immediately!"),
  ],
  takeaways: [
    "Think inside the full pipeline: `.class` binary -> Parent-Delegated Loading -> Linking -> `<clinit>` -> Stack Frames -> Tiered C1/C2 JIT + Escape Analysis -> AOT.",
  ],
  next: {
    id: "m27-interview",
    label: "Next: Module 27 interview questions",
    connection: "Practise JVM internals & bytecode interviews before studying Memory, References & Garbage Collectors (Module 28).",
  },
  references: [
    { title: "JVM Specification & JEPs 483 / 484", author: "Oracle & OpenJDK", year: 2025, note: "ClassFile API, class initialization, runtime areas and JIT." },
  ],
});
