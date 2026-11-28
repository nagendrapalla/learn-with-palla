// Java course, Module 1, Review: Recap, mini project, real-world case and 15-question quiz.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m01-review",
  module: 1,
  title: "Module 1 review",
  intro:
    "Check that you can trace a Java program from source text to JVM bytecode, tell JDK, JRE and JVM apart, run code in both JShell and javac/java, and read user input cleanly with Scanner.",
  objectives: [
    "Summarise all six lessons of Module 1 from memory before checking back",
    "Build NameCard.java end to end using Scanner and System.out formatting",
    "Explain why Java bytecode portability and compile-time checks matter in production systems",
    "Score at least 12 out of 15 on the Module 1 assessment",
  ],
  ids: [
    "m01-what-is-java",
    "m01-jdk-jre-jvm",
    "m01-jshell-and-running",
    "m01-how-java-runs",
    "m01-syntax-and-structure",
    "m01-style-and-first-program",
  ],
  notes: {
    "m01-what-is-java": "Statically typed, compiled to bytecode, garbage-collected, and designed to write once, run anywhere.",
    "m01-jdk-jre-jvm": "JVM executes bytecode; JRE = JVM + standard library; JDK = JRE + developer tools (javac, jshell, jar, javadoc).",
    "m01-jshell-and-running": "JShell tests expressions interactively; real files use javac + java, or single-file java App.java with String[] args.",
    "m01-how-java-runs": "javac checks syntax/types into .class bytecode; the JVM loads, verifies, interprets and JIT-compiles hot paths.",
    "m01-syntax-and-structure": "public class Foo lives in Foo.java; statements end in ;, blocks use {}, and reserved keywords cannot be identifiers.",
    "m01-style-and-first-program": "PascalCase classes, camelCase variables/methods, UPPER_SNAKE_CASE constants, printf formatting, and Scanner input.",
  },
  project: {
    short: "Interactive Name Card",
    block: {
      title: "Build an interactive developer name card",
      prompt:
        "Create NameCard.java using java.util.Scanner. Ask the user for their name, city and target JDK version, then print a neatly aligned 4-line card box using System.out.printf and System.out.println.",
      filename: "NameCard.java",
      requirements: [
        "Import java.util.Scanner at the top of the file and create Scanner(System.in).",
        "Prompt with System.out.print for Name, City and Target JDK, reading each with nextLine().",
        "Format the card with a 28-character border (+--------------------------+) and left-aligned fields using printf.",
        "Close the Scanner cleanly at the end of main.",
      ],
      hints: [
        "Use `System.out.printf(\"| %-24s |%n\", name);` so text stays left-aligned inside a 24-character column.",
        "Place a blank line before the top border with `System.out.println(\"\\n+--------------------------+\");`.",
      ],
      solution: {
        filename: "NameCard.java",
        code: `import java.util.Scanner;\n\npublic class NameCard {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n\n        System.out.print("Name: ");\n        String name = in.nextLine();\n\n        System.out.print("City: ");\n        String city = in.nextLine();\n\n        System.out.print("Target JDK: ");\n        String jdk = in.nextLine();\n\n        System.out.println("\\n+--------------------------+");\n        System.out.printf("| %-24s |%n", name);\n        System.out.printf("| %-24s |%n", city);\n        System.out.printf("| JDK %-20s |%n", jdk);\n        System.out.println("+--------------------------+");\n\n        in.close();\n    }\n}`,
        stdin: "Ananya\nBengaluru\n21 LTS\n",
        output: `Name: City: Target JDK: \n+--------------------------+\n| Ananya                   |\n| Bengaluru                |\n| JDK 21 LTS               |\n+--------------------------+`,
        explanation:
          "Prompting with print keeps input on the prompt line in an interactive terminal, nextLine() reads full strings (even with spaces like \"21 LTS\"), and printf pads columns to fixed widths cleanly.",
      },
    },
  },
  real: {
    lead: "In production backends, Java's strict separation between .java source, .class bytecode and the JVM runtime is what lets teams upgrade servers safely over many years.",
    helps: [
      t("Early failure before deployment", "Because javac enforces types and syntax ahead of time, broken method names or mismatched types stop the build on a developer's laptop rather than crashing live traffic."),
      t("Upgrading the engine without rewriting apps", "Moving a service from JDK 17 LTS to JDK 21 LTS brings faster JIT compilation and garbage collectors to the very same class files and jars."),
      t("Predictable Long-Term Support (LTS) planning", "Since JEP 322 introduced time-based six-month releases in 2018, production teams standardize on LTS releases (8, 11, 17, 21, 25) while testing upcoming features early."),
    ],
    title: "Six-month feature releases alongside stable LTS baselines",
    text: "Starting with JDK 10 in 2018 (JEP 322), OpenJDK moved from multi-year release delays to a predictable six-month release train every March and September. Every few years a release is designated LTS—most recently JDK 21 (2023) and JDK 25 (2025). Meanwhile, bytecode backward compatibility means libraries compiled years earlier continue running smoothly on newer JVMs.",
    takeaway: "Learn the fundamentals once on Java 21 LTS, and you immediately gain access to older codebases and newer versions alike.",
    tryIt: [
      "Run `java -version` and `javac -version` on your machine to verify both match the exact same JDK installation.",
      "Compile a small class with `javac -d out Hello.java` and run it with `java -cp out Hello` so `.class` files stay separate from source files.",
      "Inspect your `.class` file with `javap -c -cp out Hello` to see the JVM instructions generated by `javac`.",
    ],
  },
  quiz: [
    q("concept", "Which JDK tool compiles .java source files into .class bytecode?", [
      "javac",
      "java",
      "jshell",
      "javadoc",
    ], 0, "javac is the Java compiler; java launches the JVM, jshell runs an interactive REPL, and javadoc generates HTML documentation."),
    q("concept", "Which component is strictly required to *run* an already compiled .class program, without needing to compile new source files?", [
      "JVM (with core libraries / JRE)",
      "javac",
      "jshell",
      "jdb",
    ], 0, "Only the JVM and standard runtime libraries are needed to execute compiled .class files; javac and jshell are developer tools in the JDK."),
    q("concept", "What is true about a Java source file that declares `public class Invoice`?", [
      "The file must be named Invoice.java with matching capitalization.",
      "The file can be named anything as long as it ends with .java.",
      "The file must be named invoice.class.",
      "Every method inside Invoice must be named main.",
    ], 0, "Java requires a top-level public class to live in a .java file with the exact same name and letter case."),
    q("concept", "Why can the exact same Hello.class file run on Windows, macOS and Linux?", [
      "Because .class contains platform-neutral JVM bytecode, and each OS runs its own native JVM.",
      "Because javac embeds Windows, macOS and Linux executables inside one file.",
      "Because modern CPUs execute Java source text directly without compilation.",
      "Because Scanner translates .class files during startup.",
    ], 0, "javac targets the virtual JVM instruction set; each operating system's JVM translates or JIT-compiles that bytecode into local CPU instructions."),
    q("concept", "In `public static void main(String[] args)`, what holds command-line arguments passed after the class name?", [
      "args",
      "void",
      "static",
      "System.in",
    ], 0, "Arguments typed after `java App` are passed as strings inside the String[] args array."),
    q("concept", "How do you exit an interactive `jshell` session cleanly?", [
      "/exit",
      "exit()",
      "System.out.quit()",
      "/compile",
    ], 0, "JShell meta-commands begin with a slash; /exit leaves the REPL cleanly."),
    q("concept", "Which identifier name is both legal in Java and follows standard class naming conventions?", [
      "CustomerOrder",
      "customer_order",
      "2ndOrder",
      "class",
    ], 0, "Class names use PascalCase (`CustomerOrder`). Starting with a digit or using a reserved keyword fails compilation."),

    qs("You edit Greeter.java to print a new message, save the file, and immediately run `java Greeter`, but the old output still appears.",
      "What happened?", [
        "You ran java on the stale Greeter.class from an earlier javac run without recompiling.",
        "The JVM cached the console output permanently on disk.",
        "System.out.println only updates on LTS JDK versions.",
        "You forgot to close jshell first.",
      ], 0, "When Greeter.class already exists in the folder, `java Greeter` loads that existing .class file. Always run `javac Greeter.java` again (or run single-file `java Greeter.java`)."),
    qs("You run `java App.class` from your terminal and see `Error: Could not find or load main class App.class`.",
      "How should you run the compiled class instead?", [
        "Run `java App` without the `.class` extension.",
        "Run `javac App.class` first.",
        "Rename `App.java` to `App.class.java`.",
        "Move `App.class` into the `javac` bin directory.",
      ], 0, "The `java` launcher expects a fully qualified class name (`App`), not a filename ending in `.class`."),
    qs("A beginner writes `public void main(String[] args)` without the `static` keyword. `javac App.java` succeeds with zero errors, yet `java App` refuses to run.",
      "Why did javac allow it while java failed?", [
        "A non-static method named main is valid Java syntax, so javac compiles it, but the JVM specifically searches for a static main method to start.",
        "javac ignores methods named main.",
        "String[] args is only allowed in JShell.",
        "The Bytecode Verifier strips out non-static methods.",
      ], 0, "Compiling checks language rules (where having an instance method named main is legal); launching via the JVM requires `static` on classic `main`."),
    qs("A console program asks `System.out.print(\"City: \");`, then calls `String city = in.nextLine();` using `Scanner`. On the first line of the file, `import java.util.Scanner;` was forgotten.",
      "When does Java report this mistake?", [
        "At compile time when javac tries to resolve Scanner.",
        "At runtime only when the user presses Enter.",
        "Only inside the JIT compiler after 10,000 runs.",
        "Never; java.util is imported automatically like java.lang.",
      ], 0, "Only java.lang is imported automatically. Missing `import java.util.Scanner;` causes a compile-time `cannot find symbol` error in `javac`."),
    qs("A team has a busy service method called millions of times per hour inside a Java backend.",
      "Which JVM feature makes that hot method run near native C/C++ speed?", [
        "The HotSpot JIT compiler compiles frequently executed bytecode into native CPU instructions.",
        "javac compiles the whole program directly to x86 machine code before shipping.",
        "javadoc pre-runs loops during build time.",
        "Scanner caches every loop iteration in RAM.",
      ], 0, "The JVM starts interpreting bytecode immediately and uses the JIT compiler to optimize hot methods into native machine code at runtime."),

    q("advanced", "Which statement accurately describes `var`, `record` and `sealed` in modern Java?", [
      "They are contextual keywords—reserved only in specific syntax positions so older code using them as variable names still compiles.",
      "They are permanent reserved keywords introduced in Java 1.0.",
      "They are JShell-only meta-commands.",
      "They can only be used after calling System.gc().",
    ], 0, "Contextual keywords preserve backward compatibility with code written before those keywords were added."),
    q("advanced", "Suppose line 3 executes `System.out.println(\"Ready\");` and line 4 executes `int x = 10 / 0;`. What happens when you run `javac` followed by `java`?", [
      "javac compiles cleanly; at runtime \"Ready\" prints, and then line 4 throws ArithmeticException.",
      "javac refuses to compile because division by zero is always a compile error.",
      "Neither line executes because the Bytecode Verifier catches / 0 before line 3.",
      "Both lines print and x becomes 0.",
    ], 0, "Arithmetic division by zero is a runtime condition, not a static type error. Line 3 runs and prints before line 4 throws ArithmeticException."),
    q("advanced", "Which description best matches `java Hello.java` (single-file source-code launch, available since JDK 11 and enhanced in JDK 22/25)?", [
      "The `java` launcher invokes the compiler in memory on source files without writing `.class` files to your working directory.",
      "The JVM skips syntax and type checking completely to behave like Python.",
      "It disassembles `.class` files like `javap -c`.",
      "It launches an interactive REPL prompt like `jshell`.",
    ], 0, "Single-file source launch still runs full Java compilation in memory before launching the JVM—no type checks are skipped."),
  ],
  takeaways: [
    "Java separates compile-time checking (`javac` -> `.class`) from JVM runtime execution (load, verify, interpret + JIT).",
    "`public class Name` always lives in `Name.java`, and standard programs enter at `public static void main(String[] args)`.",
    "Java style pairs `PascalCase` classes, `camelCase` members, `UPPER_SNAKE_CASE` constants, `printf`, and `Scanner`.",
  ],
  next: {
    id: "m01-interview",
    label: "Next: Module 1 interview questions",
    connection: "Practise explaining JDK vs JRE vs JVM, bytecode and compile-vs-runtime behavior concisely out loud.",
  },
  references: [
    { title: "JEP 322: Time-Based Release Versioning", author: "OpenJDK", year: 2018, note: "Establishes Java's predictable six-month release cycle and version schema." },
    { title: "JEP 330: Launch Single-File Source-Code Programs", author: "OpenJDK", year: 2018, note: "Documents in-memory compilation and launch via java File.java." },
  ],
});

