// Java course, Module 9 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m09-overview",
  module: 9,
  title: "Module 9: Exception Handling Fundamentals",
  subtitle: "Throwable hierarchy, checked vs unchecked, try/catch/finally, try-with-resources and custom exceptions",
  intro:
    "Bad user input, missing files and division by zero happen in real programs. Java separates normal business flow from failure recovery with structured exceptions—checked at compile time when recovery makes sense, or unchecked for programming bugs.",
  objectives: [
    "Navigate Throwable -> Error, checked Exception and unchecked RuntimeException",
    "Handle failures cleanly with try, multi-catch, ordered catch blocks and finally",
    "Propagate exceptions with throw/throws and close resources automatically via try-with-resources",
    "Design custom exceptions, chain causes, preserve suppressed exceptions and follow override rules",
  ],
  fits:
    "Module 9 is the final Core concept module of Level 1—giving you safe error handling and resource cleanup right before building eight complete programs in Module 10.",
  before: ["m08-review"],
  beforeNotes: ["Parsing numbers and reading Scanner input from Modules 6–8 will now handle invalid user text cleanly without crashing."],
  ids: [
    "m09-throwable-and-checked",
    "m09-try-catch-finally",
    "m09-throw-and-resources",
    "m09-custom-exceptions",
    "m09-review",
    "m09-interview",
  ],
  notes: [
    "Throwable hierarchy: Error vs checked Exception vs unchecked RuntimeException, and stack traces.",
    "try/catch ordering, Java 7+ multi-catch (A | B e), finally and return-in-finally trap.",
    "throw vs throws, stack propagation, AutoCloseable try-with-resources and suppressed exceptions.",
    "Custom checked/unchecked exceptions, chaining causes, @Override rules and best practices.",
    "A recap, SafeConfigReader mini project, swallowed-exception failure case and a 15-question quiz.",
    "Interview questions on checked vs unchecked, finally traps, try-with-resources and custom exceptions.",
  ],
  aside: [
    "Do NOT catch Error or Throwable lightly",
    "`OutOfMemoryError` and `StackOverflowError` extend `Error`, indicating JVM-level failures your code should almost never catch and ignore.",
  ],
  takeaways: [
    "Module 9 has four lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 9 practice pack.",
  ],
  next: {
    id: "m09-throwable-and-checked",
    connection: "Start with Java's Throwable family tree and why some exceptions must be declared while RuntimeExceptions do not.",
  },
});

