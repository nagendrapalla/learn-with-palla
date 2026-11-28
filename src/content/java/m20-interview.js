// Java course, Module 20, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m20-interview",
  module: 20,
  title: "Module 20 interview questions",
  about: "Stack trace forensics, assert vs validation, System.Logger lazy logging and testable architecture",
  basic: [
    a("Why should you never validate public method arguments using Java's `assert` keyword?", "basic", [
      "`assert` checks are disabled completely by default in the JVM unless `-ea` (`-enableassertions`) is passed. Always enforce public contracts with explicit checks (`Objects.requireNonNull`, `if (...) throw new IllegalArgumentException(...)`) and reserve `assert` strictly for `-ea` internal invariants.",
    ]),
    a("When reading a multi-section Java stack trace with several `Caused by:` blocks, where do you look first?", "basic", [
      "Scroll to the **bottommost `Caused by:`** block first—wrapper exceptions at the top describe higher-level context, whereas the deepest `Caused by:` shows the actual original failure and line number.",
    ]),
    a("Why does `System.Logger` (Java 9 JEP 264) exist alongside `java.util.logging`?", "basic", [
      "`System.Logger` lives directly inside `java.base`, allowing libraries and Core Java modules to log using clean levels (`DEBUG`, `INFO`, `ERROR`) without hard-depending on `java.logging` or any external framework—routing automatically via `System.LoggerFinder`.",
    ]),
  ],
  intermediate: [
    a("How do you avoid wasting CPU allocating strings for disabled debug/fine log statements?", "intermediate", [
      "Pass a **lazy `Supplier<String>` lambda** (`log.fine(() -> \"User: \" + expensiveFormat(u))`) or structured placeholder templates (`System.Logger.log(Level.DEBUG, \"User {0}\", id)`). The string is never built unless that log level is active.",
    ], code(`import java.util.logging.*;\npublic class LazyLog {\n    public static void main(String[] args) {\n        Logger l = Logger.getLogger("demo"); l.setUseParentHandlers(false); l.setLevel(Level.WARNING);\n        l.fine(() -> "never evaluated");\n        System.out.println("ok");\n    }\n}`, "ok", { filename: "LazyLog.java" })),
    a("Why is preserving `cause` when wrapping exceptions (`throw new ServiceException(\"msg\", e)`) crucial?", "intermediate", [
      "Swallowing `e` in `new ServiceException(\"msg\")` destroys root stack frames, OS error codes and `SQLState` values. Passing `e` retains the complete `getCause()` chain for `Caused by:` diagnostics.",
    ]),
    a("How do you make time-dependent or external-service code unit testable in Pure Core Java without mocking frameworks?", "intermediate", [
      "Keep business logic separated from static globals (`Instant.now()`, files, HTTP, DB) by accepting `Clock` and small Java interfaces through constructors. Tests pass `Clock.fixed(...)`, lambdas (stubs/spies) or `HashMap`-backed in-memory fakes.",
    ]),
  ],
  advanced: [
    a("Explain the difference between `Caused by:` and `Suppressed:` exceptions in Java stack traces.", "advanced", [
      "`Caused by:` (`getCause()`) links an exception wrapped and rethrown across layers. `Suppressed:` (`getSuppressed()`) captures secondary exceptions thrown during resource cleanup—such as `close()` inside `try-with-resources` or `rollback()` inside `catch`—so cleanup failures do not hide the original exception.",
    ]),
    a("Why should JUL `Logger` references be stored in `private static final` constants?", "advanced", [
      "`LogManager` holds weak references to registered loggers; if you configure level/handlers on a local `Logger` variable with no strong reference, GC can collect it and silently revert its settings.",
    ]),
  ],
  takeaways: [
    "Preserve exception causes, skip eager string building in disabled logs, validate APIs explicitly instead of `assert`, and keep domain logic behind clean testable interfaces.",
  ],
  next: {
    id: "m21-overview",
    label: "Next: Module 21 — Intermediate Java Projects",
    connection: "Apply all of Level 2 across eight multi-feature Pure Core Java applications.",
  },
  references: [
    { title: "Java API Documentation — System.Logger, java.util.logging & JDB", author: "Oracle", year: 2024, note: "Platform logging SPI, diagnostics and assertion flags." },
  ],
});

