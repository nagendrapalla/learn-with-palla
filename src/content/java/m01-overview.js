// Java course, Module 1 overview: what the module covers, in what order, and how to work through it.
import { makeJavaPage } from "./_kit.js";

export default makeJavaPage({
  id: "m01-overview",
  number: 0,
  module: 1,
  kind: "overview",
  eyebrow: "Module 1 · Overview",
  title: "Module 1: Introduction to Java and JVM Architecture",
  subtitle: "What you will learn, in what order, and how to practise",
  introduction:
    "Module 1 answers the first questions about Java: what it is, how the JDK, JRE and JVM fit together, how your source file becomes bytecode and runs, and how to write your first clean Java programs.",
  minutes: 5,
  objectives: [
    "Explain what Java is, where it came from and why bytecode makes it portable",
    "Distinguish the JVM specification, JRE and JDK",
    "Run Java both interactively in JShell and as compiled .java files with arguments",
    "Trace what happens between javac, .class bytecode, the JVM and your output",
    "Follow Java syntax rules and standard naming conventions in your first complete program",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        { type: "p", lead: true, text: "This is the first module of the Beginner level, and it assumes no prior Java experience. If you have not yet installed JDK 21 LTS and compiled your first file, start with the setup page and come back." },
        { type: "pages", ids: ["setup"], notes: ["Install JDK 21 LTS with SDKMAN! and run Hello.java. About 15 minutes."] },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        { type: "p", text: "Work through the pages in this order. Each lesson takes about ten minutes to read and about as long again to practise, and ends with six exercises." },
        { type: "pages", ids: [
          "m01-what-is-java",
          "m01-jdk-jre-jvm",
          "m01-jshell-and-running",
          "m01-how-java-runs",
          "m01-syntax-and-structure",
          "m01-style-and-first-program",
          "m01-review",
          "m01-interview",
        ], notes: [
          "Java’s story, core design goals, portability and where it is used.",
          "The JVM, JRE and JDK, OpenJDK builds, and editors vs IDEs.",
          "JShell interactive prompt, javac + java, single-file launch and args.",
          "Compiling to .class bytecode, class loading, verification, JIT and javap.",
          "Class-file rules, main method, blocks, comments, Javadoc and identifiers.",
          "Java naming and style conventions, println/printf, Scanner input and first program.",
          "A recap, a mini project, a real-world case and a 15-question quiz.",
          "Interview questions about Java and JVM basics, with answers.",
        ] },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through it",
      minutes: 2,
      blocks: [
        { type: "list", style: "numbered", items: [
          { title: "Read a little, then compile and run it", text: "Copy each example into a .java file or JShell, run it, and change one line to see what happens." },
          { title: "Predict before you run", text: "In Java, the compiler catches many mistakes before the program ever starts. Decide whether code compiles and what it prints first." },
          { title: "Use hints, then solutions", text: "Open hints one at a time when stuck. Read the solution only after a genuine attempt." },
          { title: "Finish with the review and interview page", text: "The review page has a mini project and a 15-question quiz; the interview page helps you explain these ideas aloud." },
        ] },
        { type: "aside", title: "What you will not find here yet", text: "Primitive types and type casting are Module 2, operators are Module 3, and designing your own classes and objects is Module 6. Where a Module 1 program uses `public class` and `public static void main`, treat them as the minimal frame around your statements until Module 6." },
      ],
    },
  ],
  takeaways: [
    "Module 1 has six lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Each lesson includes runnable Java examples and six exercises with hints and solutions.",
    "You need JDK 21+ installed and a practice folder. The setup page covers both.",
  ],
  next: { id: "m01-what-is-java", connection: "Start with the big picture: what Java is, why it was built around bytecode, and where engineers use it." },
});

