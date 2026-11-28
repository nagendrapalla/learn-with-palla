// Java course, Module 1, Lesson 3: Two ways to run Java: JShell and compiled files.
import { makeJavaPage } from "./_kit.js";

export default makeJavaPage({
  id: "m01-jshell-and-running",
  number: 3,
  module: 1,
  eyebrow: "Lesson 3 · Module 1",
  packSlug: "m01",
  title: "Two ways to run Java: JShell and compiled files",
  subtitle: "Interactive mode, javac + java, single-file launch and command-line arguments",
  introduction:
    "Java lets you test one expression at a time at the JShell prompt, or compile whole source files with javac and run them with java. This lesson shows both workflows and how arguments reach main.",
  minutes: 11,
  objectives: [
    "Use JShell to test expressions quickly and exit with /exit",
    "Compile with javac and run with java, and know when single-file java File.java fits",
    "Explain why JShell prints expression values automatically while compiled programs only print System.out calls",
    "Pass and read command-line arguments through String[] args",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Prompt vs program",
      blocks: [
        { type: "p", lead: true, text: "Writing a full `public class` and `main` just to check what `\"hello\".substring(1, 4)` returns feels heavy. Java 9 solved that with `jshell`, an official Read-Eval-Print Loop (REPL), while real programs still compile to `.class` files." },
      ],
    },
    {
      id: "jshell",
      short: "JShell",
      title: "Interactive mode with JShell",
      minutes: 3,
      blocks: [
        { type: "p", text: "Run `jshell` in a terminal and it waits at the `jshell>` prompt. You type snippets directly—no class wrapper, and often no semicolon needed for single expressions. JShell evaluates each line, stores unnamed results in `$1`, `$2`, and prints them immediately." },
        { type: "code", lang: "jshell", code: `jshell> 6 * 7
$1 ==> 42
jshell> "Java".toLowerCase()
$2 ==> "java"
jshell> $1 + 8
$3 ==> 50`, note: "Do not type jshell>. Notice how $1 holds 42 from the first line." },
        { type: "h3", text: "Useful JShell commands" },
        { type: "table", columns: ["Command", "What it does"], rows: [
          { label: "/vars", cells: ["/vars", "Lists all variables currently defined in the session."] },
          { label: "/methods", cells: ["/methods", "Lists methods you defined in the session."] },
          { label: "/list", cells: ["/list", "Shows all numbered snippets entered so far."] },
          { label: "/exit", cells: ["/exit", "Leaves JShell and returns to your terminal."] },
        ] },
        { type: "aside", title: "Good for experiments, not for keeping code", text: "JShell resets when you run `/exit`. Anything you want to keep, reuse or share belongs in a `.java` file." },
      ],
    },
    {
      id: "files",
      short: "Compiling files",
      title: "Running .java files and passing arguments",
      minutes: 3,
      blocks: [
        { type: "p", text: "In a file, expressions like `2 + 3;` alone print nothing—only `System.out.print` / `println` produces console output." },
        { type: "code", filename: "SilentVsShown.java", code: `public class SilentVsShown {
    public static void main(String[] args) {
        int sum = 2 + 3; // calculated, not printed
        System.out.println("done");
    }
}`, output: "done" },
        { type: "table", columns: ["Command", "What it does"], rows: [
          { label: "javac Greet.java", cells: ["javac Greet.java", "Compiles Greet.java to Greet.class (creates bytecode on disk)."] },
          { label: "java Greet Asha", cells: ["java Greet Asha", "Runs Greet.class and passes \"Asha\" into args[0]."] },
          { label: "java Greet.java Asha", cells: ["java Greet.java Asha", "Single-file launch (Java 11+): compiles in memory and runs without leaving a .class file."] },
          { label: "java Main.java", cells: ["java Main.java", "Multi-file source launch (Java 22+): compiles referenced .java files in memory."] },
        ] },
        { type: "h3", text: "Reading command-line arguments: String[] args" },
        { type: "p", text: "Every word typed after the class name arrives in `args`, an array of Strings. Unlike C or Python, `args[0]` is your **first argument**—not the program name." },
        { type: "code", filename: "GreetArg.java", code: `public class GreetArg {
    public static void main(String[] args) {
        System.out.println("Hello, " + args[0]);
    }
}`, args: ["Asha"], output: "Hello, Asha", note: "Run as: javac GreetArg.java && java GreetArg Asha" },
        { type: "internals", title: "Why args[0] is the first user argument in Java", blocks: [
          { type: "p", text: "Because the JVM launcher (`java GreetArg Asha`) already consumes the class name `GreetArg` to know which class's `main` to invoke, it forwards only the remaining user tokens (`\"Asha\"`) into `String[] args`." },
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
          { title: "Passing .class to java", text: "Run `java Greet`, never `java Greet.class` (the dot makes Java look for a package named Greet)." },
          { title: "Forgetting to recompile after editing", text: "If you run `javac` + `java` separately and edit `Greet.java`, `java Greet` runs the old `.class` until you re-run `javac Greet.java`." },
          { title: "Accessing args[0] without passing an argument", text: "Running `java GreetArg` with no arguments makes `args.length == 0`, so `args[0]` throws `ArrayIndexOutOfBoundsException`." },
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
          type: "exercise", id: "predict-args-len", kind: "predict", title: "How many arguments?",
          prompt: "You run `java CountArgs` with NO arguments after its name. What does it print?",
          code: `public class CountArgs {
    public static void main(String[] args) {
        System.out.println(args.length);
    }
}`, filename: "CountArgs.java", expected: "0",
          hints: ["Unlike C or Python, Java does NOT place the program or class name inside args."],
          solution: { code: `public class CountArgs {
    public static void main(String[] args) {
        System.out.println(args.length);
    }
}`, output: "0", explanation: "With no arguments passed after CountArgs, args is an empty array of length 0." },
        },
        {
          type: "exercise", id: "predict-silent", kind: "predict", title: "Computed but quiet",
          prompt: "What does this compiled program print?",
          code: `public class QuietCalc {
    public static void main(String[] args) {
        int a = 5 * 5;
        System.out.println("squared");
        int b = 10 + 1;
    }
}`, filename: "QuietCalc.java", expected: "squared",
          hints: ["Only System.out.println produces output in a compiled Java program."],
          solution: { code: `public class QuietCalc {
    public static void main(String[] args) {
        int a = 5 * 5;
        System.out.println("squared");
        int b = 10 + 1;
    }
}`, output: "squared", explanation: "a and b are computed in memory, but only \"squared\" is sent to System.out." },
        },
        {
          type: "exercise", id: "fix-print-calc", kind: "fix", title: "The silent script",
          prompt: "You expected this program to print 12, but it fails to compile because `3 * 4;` is not a statement in Java. Fix it so it prints 12.",
          code: `public class FixTwelve {
    public static void main(String[] args) {
        3 * 4;
    }
}`, filename: "FixTwelve.java", verify: false, reason: "Starter code fails to compile on purpose.", expected: "12",
          hints: ["In Java, a bare math expression cannot stand alone as a statement; pass it to System.out.println."],
          solution: { code: `public class FixTwelve {
    public static void main(String[] args) {
        System.out.println(3 * 4);
    }
}`, output: "12", explanation: "System.out.println(3 * 4) is a valid method-call statement that evaluates and prints 12." },
        },
        {
          type: "exercise", id: "complete-arg", kind: "complete", title: "Print the first argument",
          prompt: "Replace the underscores so the program prints the first argument passed to it (`Java`).",
          code: `public class EchoFirst {
    public static void main(String[] args) {
        System.out.println(args[___]);
    }
}`, filename: "EchoFirst.java", args: ["Java"], verify: false, reason: "Placeholder ___ does not compile on purpose.", expected: "Java",
          hints: ["Array indexing starts at 0, and args[0] is the first argument."],
          solution: { code: `public class EchoFirst {
    public static void main(String[] args) {
        System.out.println(args[0]);
    }
}`, output: "Java", explanation: "args[0] holds the first argument passed after the class name." },
        },
        {
          type: "exercise", id: "build-shout-arg", kind: "build", title: "A program that shouts its argument",
          prompt: "Write `ShoutArg.java` to print its first command-line argument (`hello`) in uppercase (`HELLO`).",
          code: `public class ShoutArg {
    public static void main(String[] args) {
        // print args[0] in uppercase
    }
}`, filename: "ShoutArg.java", args: ["hello"], expected: "HELLO",
          hints: ["String has a .toUpperCase() method."],
          solution: { code: `public class ShoutArg {
    public static void main(String[] args) {
        System.out.println(args[0].toUpperCase());
    }
}`, output: "HELLO", explanation: "args[0] is a String, and .toUpperCase() returns an uppercase copy." },
        },
        {
          type: "exercise", id: "challenge-two-args", kind: "challenge", title: "Join two arguments",
          prompt: "Write `JoinArgs.java` so running it with arguments `Core` and `Java` prints `Core + Java`.",
          code: `public class JoinArgs {
    public static void main(String[] args) {
        // print args[0] + " + " + args[1]
    }
}`, filename: "JoinArgs.java", args: ["Core", "Java"], expected: "Core + Java",
          hints: ["The first argument is args[0] and the second is args[1]."],
          solution: { code: `public class JoinArgs {
    public static void main(String[] args) {
        System.out.println(args[0] + " + " + args[1]);
    }
}`, output: "Core + Java", explanation: "Command-line arguments arrive in order in args[0], args[1], and so on." },
        },
      ],
    },
  ],
  takeaways: [
    "JShell (Java 9+) evaluates expressions interactively and saves results in $1, $2; /exit leaves it.",
    "javac compiles .java into .class bytecode; java runs the compiled class name (without .class).",
    "java File.java (Java 11+) runs a single source file directly without leaving a .class file on disk.",
    "Command-line arguments arrive in String[] args starting at index 0.",
  ],
  next: { id: "m01-how-java-runs", connection: "Next you look inside what javac and the JVM actually do between your .java file and the output." },
  references: [
    { title: "JEP 222: jshell: The Java Shell", author: "OpenJDK", url: "https://openjdk.org/jeps/222", note: "Interactive REPL in the JDK." },
    { title: "JEP 330: Launch Single-File Source-Code Programs", author: "OpenJDK", url: "https://openjdk.org/jeps/330", note: "Single-file launcher." },
    { title: "JEP 458: Launch Multi-File Source-Code Programs", author: "OpenJDK", url: "https://openjdk.org/jeps/458", note: "Multi-file source launching in Java 22+." },
  ],
});

