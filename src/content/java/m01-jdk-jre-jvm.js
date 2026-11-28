// Java course, Module 1, Lesson 2: JDK, JRE and JVM.
import { makeJavaPage } from "./_kit.js";

export default makeJavaPage({
  id: "m01-jdk-jre-jvm",
  number: 2,
  module: 1,
  eyebrow: "Lesson 2 · Module 1",
  packSlug: "m01",
  title: "JDK, JRE and JVM: what runs your Java code",
  subtitle: "Specification vs HotSpot, OpenJDK vendors, versions and developer tools",
  introduction:
    "Every Java interview asks the difference between JVM, JRE and JDK. This lesson separates the specification from the runtime, explains why modern Java ships only a JDK, and shows how to inspect your environment from code.",
  minutes: 10,
  objectives: [
    "Distinguish the JVM, JRE and JDK and explain what each contains",
    "Separate the JVM specification from concrete implementations such as HotSpot",
    "Explain why a separate public JRE is no longer shipped after Java 8",
    "Inspect your Java version and VM details programmatically",
    "Choose between a code editor and a Java IDE",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Three acronyms, three layers",
      blocks: [
        { type: "p", lead: true, text: "When you run `javac` and `java`, you are using two different parts of your Java installation. Confusing the JVM, JRE and JDK leads to classic setup mistakes—like trying to compile code on a machine that only has a runtime." },
      ],
    },
    {
      id: "layers",
      short: "JVM, JRE, JDK",
      title: "JVM vs JRE vs JDK",
      minutes: 3,
      blocks: [
        { type: "table", columns: ["What it contains", "Who needs it"], rows: [
          { label: "JVM (Java Virtual Machine)", cells: ["Loads, verifies and executes .class bytecode; manages heap memory and Garbage Collection.", "Inside every JRE/JDK. Never installed by itself."] },
          { label: "JRE (Java Runtime Environment)", cells: ["JVM + standard class libraries (java.base, java.sql, etc.) needed to RUN compiled Java.", "End users running existing Java apps (traditionally)."] },
          { label: "JDK (Java Development Kit)", cells: ["JRE + compiler (javac), JShell, jar, javadoc, jdb and diagnostic tools (jcmd, jstat, jlink).", "Developers writing and compiling Java code."] },
        ] },
        { type: "aside", title: "An analogy, and where it breaks", text: "Think of the JVM as an engine, the JRE as a complete car you can drive, and the JDK as the car plus a full garage of tools to build and repair cars. It breaks because since Java 9’s module system and Java 11, vendors stopped shipping a separate public JRE download—instead, developers ship a JDK or build a stripped-down custom runtime with `jlink`." },
        { type: "h3", text: "Specification vs HotSpot implementation" },
        { type: "p", text: "The **JVM specification** is a written contract defining `.class` file format, bytecode instructions and memory rules. **HotSpot** (inside OpenJDK) is the most widely used implementation of that contract. Other implementations include Eclipse OpenJ9 and GraalVM." },
      ],
    },
    {
      id: "distributions",
      short: "Vendors & versions",
      title: "OpenJDK builds and checking your version",
      minutes: 2,
      blocks: [
        { type: "p", text: "Because OpenJDK is open source, several organizations build, test and distribute certified JDK binaries from the same OpenJDK codebase: Eclipse Temurin (Adoptium), Oracle OpenJDK, Amazon Corretto, Azul Zulu and Microsoft Build of OpenJDK. All pass the Java Technology Compatibility Kit (TCK) for standard Core Java." },
        { type: "p", text: "Your Java program can ask the running JVM about its version and vendor at runtime:" },
        { type: "code", filename: "CheckEnv.java", code: `public class CheckEnv {
    public static void main(String[] args) {
        System.out.println(Runtime.version().feature());
        System.out.println(Runtime.version().feature() >= 21);
        System.out.println(System.getProperty("java.vm.name").contains("64-Bit"));
    }
}`, output: `26
true
true`, verify: false, reason: "Runtime.version().feature() prints the exact JDK version installed on the machine." },
        { type: "p", text: "Note that the example output above reflects JDK 26, while on JDK 21 LTS `Runtime.version().feature()` prints `21`." },
      ],
    },
    {
      id: "tools",
      short: "Editors & IDEs",
      title: "Editors vs IDEs for learning Java",
      minutes: 2,
      blocks: [
        { type: "pair", columns: [
          { title: "Code editor + terminal", style: "check", items: ["Shows exact javac and java commands", "Light, fast startup", "Great for Modules 1-9", "Example: VS Code + Extension Pack for Java"] },
          { title: "Full Java IDE", style: "check", items: ["Deep refactoring and debugger UI", "Multi-file navigation and autocomplete", "Great once projects grow (Module 10+)", "Example: IntelliJ IDEA Community Edition"] },
        ] },
        { type: "internals", title: "Standard tools inside JDK/bin", blocks: [
          { type: "p", text: "Open your JDK's `bin` folder (or inspect `sdk home java current` on SDKMAN!) and you will find `javac` (compiler), `java` (launcher), `jshell` (REPL), `javap` (bytecode disassembler), `jar` (packager), `javadoc` (doc generator), `jdb` (debugger) and `jcmd`/`jfr` (diagnostics)." },
        ] },
      ],
    },
    {
      id: "mistakes",
      short: "Common mistakes",
      title: "Common mistakes at this stage",
      minutes: 1,
      blocks: [
        { type: "list", items: [
          { title: "Having java without javac", text: "If `java -version` works but `javac -version` fails, you only have an older JRE on PATH instead of a JDK." },
          { title: "Having multiple JDKs out of sync", text: "JAVA_HOME pointing to JDK 17 while PATH points to JDK 21 causes mysterious compiler/runtime mismatches. Check both `java --version` and `javac --version`." },
          { title: "Assuming OpenJDK and Oracle JDK are different languages", text: "They implement the exact same Java SE specification and run identical Core Java code." },
        ] },
      ],
    },
    {
      id: "practice",
      short: "Practice",
      title: "Practice",
      minutes: 4,
      blocks: [
        {
          type: "exercise", id: "predict-vm", kind: "predict", title: "Checking runtime properties",
          prompt: "Decide what this prints when run on any modern JDK.",
          code: `public classVmCheck {
    public static void main(String[] args) {
        System.out.println(Runtime.version().feature() >= 17);
    }
}`.replace("classVmCheck", "class VmCheck"), filename: "VmCheck.java", expected: "true",
          hints: ["Java 21 LTS and newer all have a feature version >= 17."],
          solution: { code: `public class VmCheck {
    public static void main(String[] args) {
        System.out.println(Runtime.version().feature() >= 17);
    }
}`, output: "true", explanation: "Runtime.version().feature() returns the major release number (such as 21), which is >= 17." },
        },
        {
          type: "exercise", id: "predict-os", kind: "predict", title: "Platform-independent check",
          prompt: "What does `System.getProperty(\"os.name\") != null` print on Windows, macOS, or Linux?",
          code: `public class OsCheck {
    public static void main(String[] args) {
        System.out.println(System.getProperty("os.name") != null);
    }
}`, filename: "OsCheck.java", expected: "true",
          hints: ["The JVM always populates the os.name system property."],
          solution: { code: `public class OsCheck {
    public static void main(String[] args) {
        System.out.println(System.getProperty("os.name") != null);
    }
}`, output: "true", explanation: "The JVM exposes host OS metadata via System.getProperty(\"os.name\"), so it is never null." },
        },
        {
          type: "exercise", id: "fix-property", kind: "fix", title: "Misspelled method name",
          prompt: "This program tries to read a system property, but fails to compile. Fix the method name so it prints true.",
          code: `public class FixProp {
    public static void main(String[] args) {
        System.out.println(System.getProperties("java.version") != null);
    }
}`, filename: "FixProp.java", verify: false, reason: "Starter code fails to compile on purpose.", expected: "true",
          hints: ["Reading a single property by key uses singular getProperty, not getProperties."],
          solution: { code: `public class FixProp {
    public static void main(String[] args) {
        System.out.println(System.getProperty("java.version") != null);
    }
}`, output: "true", explanation: "System.getProperty(String key) looks up one property; System.getProperties() takes no arguments and returns all properties." },
        },
        {
          type: "exercise", id: "complete-runtime", kind: "complete", title: "Ask Runtime for CPU cores",
          prompt: "Replace the underscores so the program prints true (confirming at least 1 CPU processor is visible to the JVM).",
          code: `public class CpuCheck {
    public static void main(String[] args) {
        int cores = Runtime.getRuntime().___();
        System.out.println(cores >= 1);
    }
}`, filename: "CpuCheck.java", verify: false, reason: "Placeholder ___ does not compile on purpose.", expected: "true",
          hints: ["The Runtime method is availableProcessors()."],
          solution: { code: `public class CpuCheck {
    public static void main(String[] args) {
        int cores = Runtime.getRuntime().availableProcessors();
        System.out.println(cores >= 1);
    }
}`, output: "true", explanation: "Runtime.getRuntime().availableProcessors() returns the number of processors available to the JVM." },
        },
        {
          type: "exercise", id: "build-is-lts", kind: "build", title: "Check if a version number is an LTS release",
          prompt: "Write `Exercises.isLts(int version)` so it returns `true` for 8, 11, 17, 21, and 25, and `false` otherwise. Test it with the Module 1 practice pack.",
          starter: `public static boolean isLts(int version) {
    // Return true if version is 8, 11, 17, 21, or 25
    return false;
}`,
          code: `public class LtsCheck {
    public static boolean isLts(int version) {
        return false;
    }

    public static void main(String[] args) {
        System.out.println(isLts(21));
        System.out.println(isLts(22));
    }
}`, filename: "LtsCheck.java", expected: `true
false`,
          hints: ["Combine equality checks with ||: version == 8 || version == 11 || ..."],
          solution: {
            packCode: `public static boolean isLts(int version) {
    return version == 8 || version == 11 || version == 17 || version == 21 || version == 25;
}`,
            code: `public class LtsCheck {
    public static boolean isLts(int version) {
        return version == 8 || version == 11 || version == 17 || version == 21 || version == 25;
    }

    public static void main(String[] args) {
        System.out.println(isLts(21));
        System.out.println(isLts(22));
    }
}`, output: `true
false`, explanation: "Checking against the five LTS major numbers returns true for LTS releases and false for non-LTS releases." },
          tests: `check(Exercises.isLts(8), "8 is LTS");
check(Exercises.isLts(11), "11 is LTS");
check(Exercises.isLts(17), "17 is LTS");
check(Exercises.isLts(21), "21 is LTS");
check(Exercises.isLts(25), "25 is LTS");
check(!Exercises.isLts(14), "14 is not LTS");
check(!Exercises.isLts(22), "22 is not LTS");`,
        },
        {
          type: "exercise", id: "challenge-mem", kind: "challenge", title: "Ask the JVM for max memory",
          prompt: "Print `true` if `Runtime.getRuntime().maxMemory()` reports more than 0 bytes of maximum heap memory.",
          code: `public class MaxMemCheck {
    public static void main(String[] args) {
        // check maxMemory() > 0
    }
}`, filename: "MaxMemCheck.java", expected: "true",
          hints: ["Runtime.getRuntime().maxMemory() returns a long representing bytes."],
          solution: { code: `public class MaxMemCheck {
    public static void main(String[] args) {
        System.out.println(Runtime.getRuntime().maxMemory() > 0);
    }
}`, output: "true", explanation: "The JVM always configures a positive maximum heap size, which you will learn to tune in Module 28." },
        },
      ],
    },
  ],
  takeaways: [
    "The JVM executes bytecode; the JRE adds standard libraries to run Java; the JDK adds javac and developer tools to build Java.",
    "The JVM is a specification; HotSpot is its main OpenJDK implementation.",
    "Since Java 11, vendors ship a JDK instead of a separate public JRE (and jlink builds custom runtimes).",
    "Runtime.version().feature() and System.getProperty(...) let code inspect its own JVM.",
  ],
  next: { id: "m01-jshell-and-running", connection: "Now that you know what is inside the JDK, look at the ways you run Java: JShell, javac + java, single-file launch and command-line arguments." },
  references: [
    { title: "The Java Virtual Machine Specification", author: "Oracle", url: "https://docs.oracle.com/javase/specs/jvms/se21/html/", note: "Formal specification of the JVM." },
    { title: "Runtime.Version API Documentation", author: "Oracle", url: "https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Runtime.Version.html", note: "Inspecting version numbers programmatically." },
  ],
});

