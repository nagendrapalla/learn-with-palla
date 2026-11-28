// Java course, Module 1, Lesson 1: What Java is, and why it was built around bytecode.
import { makeJavaPage } from "./_kit.js";

export default makeJavaPage({
  id: "m01-what-is-java",
  number: 1,
  module: 1,
  eyebrow: "Lesson 1 · Module 1",
  packSlug: "m01",
  title: "What Java is, and why so many systems run on it",
  subtitle: "Java’s history, core features, portability and real-world uses",
  introduction:
    "Java is a statically typed, object-oriented programming language built so the same compiled program can run on any computer with a Java Virtual Machine. This lesson introduces its story, its design choices and where it shines.",
  minutes: 10,
  objectives: [
    "Explain what Java is and what “Write Once, Run Anywhere” means",
    "Place key milestones in Java’s history from 1995 to the six-month release cadence",
    "Name the core features that make Java reliable for large systems",
    "Describe where Core Java is widely used, and where other tools fit better",
    "Compile and run small Java programs and predict their output",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Why start with the story",
      blocks: [
        { type: "p", lead: true, text: "Before Java appeared in 1995, compiling a C or C++ program produced machine instructions tied to one processor and one operating system. Moving that program to a different machine meant recompiling and often rewriting parts of it. Java was designed specifically to break that link." },
        { type: "p", text: "If you have not installed JDK 21 yet, finish [the setup page](/java/set-up-java-on-your-computer) first so you can compile and run every example below." },
      ],
    },
    {
      id: "what",
      short: "What it is",
      title: "What Java is",
      minutes: 2,
      blocks: [
        { type: "p", text: "The Java Language Specification defines Java as a general-purpose, concurrent, strongly and statically typed, object-oriented language. Four ideas explain how it behaves:" },
        { type: "list", items: [
          { title: "Statically typed", text: "Every variable and expression has a known type checked by the compiler (`javac`) before the program ever runs." },
          { title: "Compiled to bytecode", text: "Instead of compiling straight to Windows or Linux CPU instructions, `javac` produces platform-neutral `.class` bytecode." },
          { title: "Managed memory", text: "You create objects, and the JVM’s garbage collector reclaims unused memory automatically—eliminating manual `free()` and dangling pointers." },
          { title: "Object-oriented (with modern functional tools)", text: "Programs are structured around classes, interfaces and records, alongside lambdas and streams." },
        ] },
        { type: "code", filename: "FirstLook.java", code: `public class FirstLook {
    public static void main(String[] args) {
        System.out.println("Java checks types early");
        System.out.println(2 + 3);
        System.out.println("ja".repeat(3));
    }
}`, output: `Java checks types early
5
jajaja`, note: "String.repeat (added in Java 11) repeats text. Every statement ends with a semicolon." },
      ],
    },
    {
      id: "history",
      short: "History",
      title: "Where Java came from",
      minutes: 2,
      blocks: [
        { type: "p", text: "Java began in 1991 as the “Oak” project led by James Gosling and his team at Sun Microsystems, originally targeting consumer electronics. Renamed Java, it launched publicly in 1995 with the promise **Write Once, Run Anywhere (WORA)**: compile your code once into bytecode, and run it on any OS that provides a Java Virtual Machine." },
        { type: "h3", text: "Key milestones" },
        { type: "list", items: [
          { title: "1995 — Java 1.0", text: "Public release by Sun Microsystems with built-in networking, threads and automatic memory management." },
          { title: "2006–2007 — OpenJDK", text: "Sun open-sourced Java under the GPLv2+CPE license as OpenJDK, which Oracle acquired in 2010 and continues to steward." },
          { title: "2014 — Java 8 (LTS)", text: "Introduced lambdas, Streams, Optional and `java.time`, transforming how Java code is written." },
          { title: "2018 onward — Six-month cadence", text: "Under JEP 322, a new Java release ships every March and September, with Long-Term Support (LTS) releases such as Java 11 (2018), 17 (2021), 21 (2023) and 25 (2025)." },
        ] },
        { type: "aside", title: "Compatibility is Java’s superpower", text: "Java values backward compatibility deeply: `.class` files compiled years ago almost always run unchanged on newer JVMs, which is why banks, insurers and cloud platforms trust Java for long-lived systems." },
      ],
    },
    {
      id: "features-uses",
      short: "Features & uses",
      title: "Where Java is used (and where it is not)",
      minutes: 2,
      blocks: [
        { type: "p", text: "Java dominates workloads where reliability, multi-core performance, static safety and long-term maintainability matter:" },
        { type: "list", items: [
          "High-throughput backend APIs, payment gateways and financial trading systems",
          "Distributed data processing, search engines and messaging infrastructure",
          "Android application development (Kotlin/Java targeting Android runtimes)",
          "Command-line developer tools, build systems and scientific/enterprise utilities",
        ] },
        { type: "h3", text: "Where Java is not the first choice" },
        { type: "p", text: "A traditional JVM takes some memory and warmup time before JIT optimizations reach peak speed. For tiny one-off shell scripts, OS kernel drivers, or client-side browser code, lighter or lower-level languages fit better—though modern Java features like single-file launch and AOT caching have narrowed the startup gap." },
        { type: "internals", title: "Why “compiled once, run anywhere” actually works", blocks: [
          { type: "p", text: "Your `.java` source compiles into `.class` bytecode instructions for an imaginary CPU—the Java Virtual Machine. Each OS (Windows, macOS, Linux) has its own native JVM binary that translates those bytecode instructions into real CPU instructions at runtime. You write one codebase; the JVM vendors absorb the OS differences." },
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
          { title: "Confusing Java with JavaScript", text: "Despite the 1995 marketing name, Java and JavaScript are completely different languages with different type systems and runtimes." },
          { title: "Forgetting the semicolon or class wrapper", text: "In standard Java files (baseline Java 21), statements live inside methods inside a class and end with `;`." },
          { title: "Saving the file with the wrong name", text: "A `public class Greet` must be saved in `Greet.java` with exact matching capitalization." },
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
          type: "exercise", id: "predict-order", kind: "predict", title: "Top to bottom",
          prompt: "Decide what this prints before compiling and running it.",
          code: `public class OrderCheck {
    public static void main(String[] args) {
        System.out.println("First");
        System.out.print("Second ");
        System.out.println("Third");
    }
}`, filename: "OrderCheck.java", expected: `First
Second Third`,
          hints: ["println adds a newline after printing; print does not."],
          solution: { code: `public class OrderCheck {
    public static void main(String[] args) {
        System.out.println("First");
        System.out.print("Second ");
        System.out.println("Third");
    }
}`, output: `First
Second Third`, explanation: "print(\"Second \") leaves the cursor on the same line, so \"Third\" follows immediately after the space." },
        },
        {
          type: "exercise", id: "predict-div", kind: "predict", title: "Integer division surprise",
          prompt: "What do these two lines print?",
          code: `public class DivisionCheck {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(7.0 / 2);
    }
}`, filename: "DivisionCheck.java", expected: `3
3.5`,
          hints: ["When both numbers have no decimal point, Java performs whole-number division."],
          solution: { code: `public class DivisionCheck {
    public static void main(String[] args) {
        System.out.println(7 / 2);
        System.out.println(7.0 / 2);
    }
}`, output: `3
3.5`, explanation: "7 / 2 divides two int values and drops the remainder (3). Making one operand 7.0 promotes the division to double (3.5)." },
        },
        {
          type: "exercise", id: "fix-filename-class", kind: "fix", title: "Wrong quotes and missing semicolon",
          prompt: "This program fails to compile because of single quotes and a missing semicolon. Fix it so it prints Java 21 LTS.",
          code: `public class VersionLabel {
    public static void main(String[] args) {
        System.out.println('Java 21 LTS')
    }
}`, filename: "VersionLabel.java", verify: false, reason: "Starter code fails to compile on purpose.", expected: "Java 21 LTS",
          hints: ["Multi-character text in Java always uses double quotes (\"), never single quotes (').", "Add a semicolon at the end of the println statement."],
          solution: { code: `public class VersionLabel {
    public static void main(String[] args) {
        System.out.println("Java 21 LTS");
    }
}`, output: "Java 21 LTS", explanation: "Single quotes are only for a single char. Text strings require double quotes and the statement needs a trailing semicolon." },
        },
        {
          type: "exercise", id: "complete-math", kind: "complete", title: "Use the Math class",
          prompt: "Replace the underscores so the program prints 9.0, the square root of 81.",
          code: `public class RootCheck {
    public static void main(String[] args) {
        System.out.println(___.sqrt(81));
    }
}`, filename: "RootCheck.java", verify: false, reason: "Placeholder ___ does not compile on purpose.", expected: "9.0",
          hints: ["Java's built-in math class in java.lang is called Math (capital M)."],
          solution: { code: `public class RootCheck {
    public static void main(String[] args) {
        System.out.println(Math.sqrt(81));
    }
}`, output: "9.0", explanation: "Math lives in java.lang, which Java imports automatically in every file." },
        },
        {
          type: "exercise", id: "build-profile", kind: "build", title: "Print a three-line introduction",
          prompt: "Write a class Intro that prints three lines: your name, Java 21, and why you are learning Java.",
          code: `public class Intro {
    public static void main(String[] args) {
        // your three println statements
    }
}`, filename: "Intro.java", expected: `Asha
Java 21
I want to build reliable backend services`,
          hints: ["Use three System.out.println(...) calls, one per line."],
          solution: { code: `public class Intro {
    public static void main(String[] args) {
        System.out.println("Asha");
        System.out.println("Java 21");
        System.out.println("I want to build reliable backend services");
    }
}`, output: `Asha
Java 21
I want to build reliable backend services`, explanation: "Each println prints one line of text." },
        },
        {
          type: "exercise", id: "challenge-repeat", kind: "challenge", title: "Build a banner line",
          prompt: "Use String.repeat to print a 10-character line of dashes followed by READY and another 10-character line of dashes, using a single class Banner.",
          code: `public class Banner {
    public static void main(String[] args) {
        // print ----------, READY, ----------
    }
}`, filename: "Banner.java", expected: `----------
READY
----------`,
          hints: ["\"-\".repeat(10) produces ten dashes without writing a loop."],
          solution: { code: `public class Banner {
    public static void main(String[] args) {
        String bar = "-".repeat(10);
        System.out.println(bar);
        System.out.println("READY");
        System.out.println(bar);
    }
}`, output: `----------
READY
----------`, explanation: "Building bar once keeps both border lines identical and avoids repeating \"-\".repeat(10)." },
        },
      ],
    },
  ],
  takeaways: [
    "Java is statically typed, object-oriented and memory-managed, launched by Sun Microsystems in 1995.",
    "Write Once, Run Anywhere works because javac compiles .java source to portable .class bytecode executed by a platform-specific JVM.",
    "Since 2018, Java releases every six months (March and September), with LTS releases including Java 8, 11, 17, 21 and 25.",
    "Statically checked types catch many bugs at compile time before the program runs.",
  ],
  next: { id: "m01-jdk-jre-jvm", connection: "Next you separate the three acronyms every Java developer must know cold: JVM, JRE and JDK." },
  references: [
    { title: "The Java Language Specification", author: "Oracle", url: "https://docs.oracle.com/javase/specs/", note: "Official specification of the Java language." },
    { title: "OpenJDK", author: "OpenJDK Community", url: "https://openjdk.org/", note: "The open-source reference implementation of Java SE." },
    { title: "JEP 322: Time-Based Release Versioning", author: "OpenJDK", url: "https://openjdk.org/jeps/322", note: "The six-month release schedule." },
  ],
});

