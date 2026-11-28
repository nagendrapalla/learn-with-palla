// Java course, Module 1, Interview questions: Beginner, Intermediate and Advanced Q&A.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m01-interview",
  module: 1,
  title: "Module 1 interview questions",
  about: "Java architecture, JDK vs JRE vs JVM, bytecode and entry points",
  basic: [
    a("What is the difference between the JVM, JRE and JDK?", "basic", [
      "The **JVM** (Java Virtual Machine) is the runtime engine that loads, verifies and executes `.class` bytecode. The **JRE** adds the standard Java class libraries on top of the JVM so programs have everything they need to run.",
      "The **JDK** (Java Development Kit) includes the JRE plus developer tools such as `javac`, `jshell`, `jar`, `javadoc` and `javap`. Developers install the JDK to build Java software.",
    ]),
    a("Why is Java called 'Write Once, Run Anywhere'?", "basic", [
      "`javac` compiles `.java` source code into platform-neutral `.class` bytecode rather than Windows or macOS machine code.",
      "Each operating system runs its own native JVM that interprets or JIT-compiles that same bytecode for the local CPU, so compiled `.class` or `.jar` files run across platforms without recompiling.",
    ]),
    a("What is the difference between `javac` and `java`?", "basic", [
      "`javac` is the compiler: it reads `.java` files, verifies syntax and types, and outputs `.class` bytecode files. `java` is the launcher: it starts the JVM and calls `main` on a compiled class name (without `.class`).",
    ]),
    a("Why must a `public class` match its filename exactly?", "basic", [
      "The Java compiler relies on matching file and `public class` names so it can locate the source or `.class` file for a type directly by name without scanning every file in a directory. Case matters too: `public class App` belongs in `App.java`.",
    ]),
    a("What does each keyword in `public static void main(String[] args)` mean?", "basic", [
      "`public` allows the JVM launcher outside your class to access it. `static` lets the JVM invoke `main` directly on the class before any object is instantiated.",
      "`void` means `main` returns no value to Java code, and `String[] args` carries command-line arguments passed after the class name.",
    ], code(`public class ArgsEcho {\n    public static void main(String[] args) {\n        System.out.println("Count: " + args.length);\n    }\n}`, "Count: 0", { filename: "ArgsEcho.java" })),
    a("What is JShell and when should you use it?", "basic", [
      "Introduced in Java 9, `jshell` is Java's official interactive Read-Eval-Print Loop (REPL). You can type expressions, snippets or methods without wrapping them in a `public class` and see results immediately.",
      "It is great for quick experiments and exploring APIs, while permanent code belongs in `.java` source files.",
    ]),
  ],
  intermediate: [
    a("If Java uses bytecode and an interpreter, why can long-running Java services match C or C++ throughput?", "intermediate", [
      "Modern JVMs use a hybrid execution engine (HotSpot): bytecode starts running immediately in the interpreter, and the **JIT (Just-In-Time) compiler** profiles execution to find hot methods and loops.",
      "Those hot paths are compiled directly into optimized native machine code tailored to the exact CPU running the process.",
    ]),
    a("What happens inside the JVM between running `java App` and executing line 1 of `main`?", "intermediate", [
      "First, the **Class Loader** locates `App.class` (plus required standard library classes like `java.lang.System`). Second, the **Bytecode Verifier** checks stack discipline, operand types and memory safety so malformed bytecode cannot break JVM guarantees.",
      "Only after loading, verification and class initialization completes does the execution engine start running `main`.",
    ]),
    a("How do compile-time errors differ from runtime exceptions?", "intermediate", [
      "**Compile-time errors** happen in `javac` before a `.class` file is even produced—for example missing semicolons, misspelled keywords, or assigning a `String` to an `int`. **Runtime exceptions** occur inside the JVM while valid bytecode executes—for example dividing an `int` by zero (`ArithmeticException`).",
    ], code(`public class SafeDiv {\n    public static void main(String[] args) {\n        System.out.println(20 / 4);\n    }\n}`, "5", { filename: "SafeDiv.java" })),
    a("What is the difference between `java App` and `java App.java`?", "intermediate", [
      "`java App` expects `App.class` already compiled on the classpath and runs it directly. `java App.java` (single-file source-code launch, introduced in Java 11) compiles `App.java` in memory and executes it in one command without writing `.class` files to your working directory.",
    ]),
    a("Why does a class compile cleanly without `static` on `main`, yet fail when launched?", "intermediate", [
      "`public void main(String[] args)` is a completely valid instance method in Java's grammar, so `javac` compiles it without complaint.",
      "When you launch `java App`, the classic JVM entry contract looks specifically for `public static void main(String[] args)` (prior to Java 25 compact instance `main`) and reports an error if it does not exist.",
    ]),
    a("What naming conventions does Java expect for classes, variables and constants?", "intermediate", [
      "Classes and interfaces use `PascalCase` (`CustomerAccount`). Methods and variables use `camelCase` (`totalPrice`, `printReceipt`). Constants marked `static final` use `UPPER_SNAKE_CASE` (`MAX_RETRIES`).",
    ]),
  ],
  advanced: [
    a("What are contextual keywords, and why did Java introduce them instead of making `var` or `record` reserved keywords?", "advanced", [
      "Contextual keywords (`var`, `yield`, `record`, `sealed`, `permits`, `module`) act as keywords only in their specific grammatical constructs. Elsewhere—such as existing local variable names like `int record = 1;`—they remain valid identifiers.",
      "Using contextual keywords preserves **source backward compatibility** across decades of existing Java codebases when adding modern language features.",
    ]),
    a("Why is a standalone underscore `_` forbidden as a variable name in Java 9+, and how does Java 22 use it?", "advanced", [
      "Java 9 reserved the single underscore `_` so it could later serve as an unnamed pattern/variable placeholder rather than a normal variable name.",
      "Java 22 (JEP 456) uses `_` for unnamed variables and patterns when a developer intentionally ignores a value (for example in unused exception or lambda parameters).",
    ]),
    a("Does running `java Foo.java` skip static type checking or run Java like a dynamic scripting language?", "advanced", [
      "No. Single-file source launch still runs the standard `javac` front-end compiler in memory, checking every declaration, import and type before executing any bytecode in the JVM.",
    ]),
    a("What does the Bytecode Verifier protect against, and why does that matter if `javac` already checked your code?", "advanced", [
      "Not every `.class` file comes from a trusted `javac` build—bytecode could arrive over a network, from a third-party compiler, or from a tampered binary.",
      "The Bytecode Verifier checks independently at load time that stack frames never overflow, types match instructions, and pointers cannot be forged, preserving JVM memory safety.",
    ]),
    a("How did JEP 512 (Java 25) change entry points for beginners, and when should you still write `public class` + `String[] args`?", "advanced", [
      "JEP 512 finalized Compact Source Files and Instance Main Methods in JDK 25, allowing a small single-file script to omit the enclosing class declaration and simply write `void main() { IO.println(\"Hello\"); }`.",
      "For multi-file projects, libraries and any code targeting Java 21 LTS or earlier, standard `public class` and `public static void main(String[] args)` remain essential.",
    ]),
    a("Why do benchmarks often include a 'warm-up' phase before measuring Java code speed?", "advanced", [
      "During the first iterations, the JVM runs bytecode through the interpreter while collecting branch and call profiling data. Only after a method crosses invocation thresholds does the JIT compiler emit optimized native machine code (and sometimes re-optimize as types stabilize).",
      "Measuring before warm-up captures startup and compilation overhead rather than steady-state throughput.",
    ]),
  ],
  takeaways: [
    "Keep JDK vs JRE vs JVM crisp: execute (JVM), runtime + libs (JRE), build tools + runtime (JDK).",
    "Connect `.java` -> `javac` -> `.class` bytecode -> Class Loader & Verifier -> Interpreter + JIT.",
    "Distinguish compile-time type safety from runtime exceptions, and explain contextual keywords via backward compatibility.",
  ],
  next: {
    id: "m01-overview",
    label: "Back to Module 1 overview",
    connection: "Review any lesson you want to revisit, or move on once Module 2 is published.",
  },
  references: [
    { title: "The Java Virtual Machine Specification (Java SE 21)", author: "Lindholm et al.", year: 2023, note: "Authoritative reference for class loading, verification and bytecode." },
    { title: "JEP 456: Unnamed Variables & Patterns", author: "OpenJDK", year: 2024, note: "Finalized in JDK 22." },
    { title: "JEP 512: Compact Source Files and Instance Main Methods", author: "OpenJDK", year: 2025, note: "Finalized in JDK 25." },
  ],
});

