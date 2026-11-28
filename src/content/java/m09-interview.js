// Java course, Module 9, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m09-interview",
  module: 9,
  title: "Module 9 interview questions",
  about: "Throwable hierarchy, checked vs unchecked, finally traps and try-with-resources",
  basic: [
    a("What is the difference between `Error`, `Exception` and `RuntimeException`?", "basic", [
      "All three inherit from `java.lang.Throwable`. `Error` represents serious JVM/environment failures (`OutOfMemoryError`, `StackOverflowError`) that applications generally cannot recover from. `RuntimeException` (and its subclasses) are **unchecked** exceptions typically caused by logic bugs or bad inputs (`NullPointerException`, `IllegalArgumentException`). All other `Exception` subclasses (`IOException`, `SQLException`) are **checked** at compile time.",
    ]),
    a("What is the difference between `throw` and `throws`?", "basic", [
      "`throw` is used *inside* a method body to actively throw one exception object (`throw new IllegalArgumentException(\"bad\");`). `throws` goes in a method signature (`void load() throws IOException`) to warn callers of checked exceptions the method may propagate.",
    ]),
    a("What is a checked exception vs an unchecked exception?", "basic", [
      "A **checked** exception must either be caught in a `try/catch` or declared in the method's `throws` clause, enforced by `javac`. An **unchecked** exception (`RuntimeException` or `Error`) needs no compiler declaration.",
    ]),
    a("Why does the order of `catch` blocks matter?", "basic", [
      "Java checks `catch` blocks top to bottom and stops at the first matching type. Putting `catch (Exception e)` before `catch (IOException e)` makes the `IOException` handler unreachable and fails compilation.",
    ]),
    a("When does a `finally` block run?", "basic", [
      "It always executes after `try` (and any matching `catch`), even if an exception occurred or a `return` statement ran—unless `System.exit(...)` stops the JVM or a fatal VM crash occurs.",
    ]),
  ],
  intermediate: [
    a("Why is `try-with-resources` safer than manual `try / finally` for closing resources?", "intermediate", [
      "`try (Resource r = ...)` guarantees `AutoCloseable.close()` runs automatically in reverse (LIFO) declaration order with far less boilerplate—and if both the `try` body and `close()` throw, the primary exception from `try` is preserved while `close()`'s exception is attached via `getSuppressed()` instead of overwriting it.",
    ], code(`class Res implements AutoCloseable {\n    @Override public void close() { System.out.println("closed"); }\n}\npublic class ResDemo {\n    public static void main(String[] args) {\n        try (Res r = new Res()) {\n            System.out.println("running");\n        }\n    }\n}`, "running\nclosed", { filename: "ResDemo.java" })),
    a("What happens if you put a `return` statement inside a `finally` block?", "intermediate", [
      "Returning inside `finally` discards any `return` value from `try` or `catch` AND silently swallows any uncaught exception currently unwinding out of `try`—masking real bugs completely.",
    ]),
    a("What are the rules for multi-catch (`catch (A | B e)`)?", "intermediate", [
      "Added in Java 7, multi-catch lets unrelated exception types share one handler. The listed types must be disjoint (no inheritance relationship between them), and the exception parameter `e` is implicitly `final`.",
    ]),
    a("What is exception chaining, and how do you preserve the root cause?", "intermediate", [
      "Wrapping a low-level exception in a domain exception while passing the original `Throwable cause` into `super(message, cause)` (or `initCause`). Callers and logs can then inspect `e.getCause()` without losing the original stack trace.",
    ]),
    a("When creating a custom exception, should it extend `Exception` or `RuntimeException`?", "intermediate", [
      "Extend `Exception` only if callers are expected to realistically recover right at the call site. Extend `RuntimeException` for validation errors, domain rule violations, or unrecoverable state failures.",
    ]),
  ],
  advanced: [
    a("What is Java's overriding rule for checked exceptions?", "advanced", [
      "An overriding method in a subclass may declare the exact same checked exceptions, narrower subclasses, fewer of them, or none at all—it may **never** throw new or broader checked exceptions than the overridden method. Unchecked `RuntimeException`s are unrestricted.",
    ]),
    a("Can you explain the subtle order inside `try { return x; } finally { x = 99; }` when `x` is a primitive `int`?", "advanced", [
      "The return expression `x` (say `10`) is evaluated and saved before `finally` runs. Mutating local `x = 99` inside `finally` (without a `return` in `finally`) does not alter the already-saved return value `10`.",
    ]),
    a("How did Java 9 simplify `try-with-resources` for existing resource variables?", "advanced", [
      "Prior to Java 9, you had to declare a fresh local variable inside `try (Resource r2 = existing)`. Java 9 allows passing an existing `final` or effectively-final variable directly (`try (existing)`).",
    ]),
    a("Why is throwing `Throwable` or catching `Exception` indiscriminately discouraged?", "advanced", [
      "Catching `Throwable` accidentally catches fatal `Error`s (`OutOfMemoryError`), and broad `catch (Exception e)` catches unintended `RuntimeException`s like `NullPointerException`—hiding real bugs behind generic recovery paths.",
    ]),
  ],
  takeaways: [
    "Know checked vs unchecked, catch ordering, `finally` return traps, `AutoCloseable` LIFO + `getSuppressed()`, and `@Override` checked `throws` rules.",
  ],
  next: {
    id: "m10-overview",
    label: "Next: Module 10 — Beginner Java Projects",
    connection: "Put everything from Level 1 together across eight complete standalone Core Java console applications.",
  },
  references: [
    { title: "The Java Language Specification — Exceptions (§11) & try-with-resources (§14.20.3)", author: "Oracle", year: 2023, note: "Authoritative semantics." },
  ],
});

