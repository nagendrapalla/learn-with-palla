// Java course, Module 9 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m09-review",
  module: 9,
  title: "Module 9 review: exception handling and safe config parser",
  intro:
    "Check that you can classify Error vs checked Exception vs RuntimeException, order catch blocks properly, avoid finally return traps, use try-with-resources with AutoCloseable, and design custom chained exceptions.",
  objectives: [
    "Summarise all four lessons of Module 9 from memory",
    "Build SafeConfigApp.java validating key=value lines with custom exceptions and try-with-resources",
    "Explain why swallowing exceptions or hiding close failures causes silent failures",
    "Score at least 12 out of 15 on the Module 9 assessment",
  ],
  ids: [
    "m09-throwable-and-checked",
    "m09-try-catch-finally",
    "m09-throw-and-resources",
    "m09-custom-exceptions",
  ],
  notes: [
    "Error & RuntimeException are unchecked; all other Exception subclasses are checked at compile time.",
    "Order catches specific-before-general, combine disjoint types with |, and never return inside finally.",
    "throw raises an exception; throws declares checked propagation; try-with-resources auto-closes LIFO and saves suppressed errors.",
    "Custom exceptions preserve getCause() via (msg, cause) and cannot broaden parent checked throws on @Override.",
  ],
  project: {
    short: "Safe Config Parser",
    block: {
      title: "SafeConfigApp.java",
      goal: "Build a key=value config line parser throwing a custom `InvalidConfigException` (extending `RuntimeException`) on bad syntax or non-numeric port, while keeping `AutoCloseable` reader cleanup inside `try-with-resources`.",
      requirements: [
        "Define `class InvalidConfigException extends RuntimeException` with `(String message)` and `(String message, Throwable cause)`",
        "Parse `port=<1..65535>` entries read via `Scanner` inside `try (Scanner in = new Scanner(System.in))`",
        "Catch `InvalidConfigException` per line so invalid lines report a clean error and valid lines succeed",
        "Chain `NumberFormatException` as cause when the port text is non-numeric",
      ],
      steps: [
        "Declare `InvalidConfigException` with both constructors calling `super(...)`.",
        "Write `static int parsePortEntry(String line)` checking `line.startsWith(\"port=\")`, splitting on `=`, parsing integer, chaining cause on `NumberFormatException`, and validating `1..65535`.",
        "Loop inside `try (Scanner in = new Scanner(System.in))` until `done`, reporting valid port or error message cleanly.",
      ],
      starter: {
        filename: "SafeConfigApp.java",
        code: `import java.util.Scanner;\n\nclass InvalidConfigException extends RuntimeException {\n    // TODO: constructors\n}\n\npublic class SafeConfigApp {\n    public static void main(String[] args) {\n        try (Scanner in = new Scanner(System.in)) {\n            // TODO: read lines until "done" and validate port=<num>\n        }\n    }\n}\n`,
      },
      stretch: [
        "Inspect `e.getCause()` in the catch block and print `(cause: NumberFormatException)` when present.",
        "Support `host=<non-blank>` entries in addition to `port=<1..65535>`.",
      ],
      solution: {
        filename: "SafeConfigApp.java",
        stdin: "port=8080\nport=abc\nport=90000\ndone\n",
        output: "OK port=8080\nERR: non-numeric port (NumberFormatException)\nERR: port out of range 1..65535",
        code: `import java.util.Scanner;\n\nclass InvalidConfigException extends RuntimeException {\n    InvalidConfigException(String msg) { super(msg); }\n    InvalidConfigException(String msg, Throwable cause) { super(msg, cause); }\n}\n\npublic class SafeConfigApp {\n    static int parsePort(String line) {\n        String[] parts = line.split("=", 2);\n        if (parts.length != 2 || !parts[0].trim().equals("port")) {\n            throw new InvalidConfigException("expected port=<number>");\n        }\n        try {\n            int port = Integer.parseInt(parts[1].trim());\n            if (port < 1 || port > 65535) {\n                throw new InvalidConfigException("port out of range 1..65535");\n            }\n            return port;\n        } catch (NumberFormatException cause) {\n            throw new InvalidConfigException("non-numeric port", cause);\n        }\n    }\n\n    public static void main(String[] args) {\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("done")) break;\n                try {\n                    int port = parsePort(line);\n                    System.out.println("OK port=" + port);\n                } catch (InvalidConfigException e) {\n                    String causeTag = e.getCause() != null ? " (" + e.getCause().getClass().getSimpleName() + ")" : "";\n                    System.out.println("ERR: " + e.getMessage() + causeTag);\n                }\n            }\n        }\n    }\n}`,
      },
      solutionNote:
        "Putting Scanner inside try (...) guarantees cleanup automatically, and wrapping NumberFormatException inside InvalidConfigException keeps domain errors clean while preserving the root cause.",
    },
  },
  real: {
    lead: "In real systems, most outages around exceptions come not from throwing them, but from catching and ignoring them silently.",
    helps: [
      t("Preserve failure signals and root causes", "Never write empty catch (Exception e) {} blocks or overwrite try errors inside finally."),
      t("Close resources deterministically", "try-with-resources eliminates unclosed file handles and socket leaks under failure paths."),
    ],
    title: "Why Effective Java treats empty catch blocks and try/finally close masks as top hazards",
    text: "Joshua Bloch's *Effective Java* (Item 77: 'Don't ignore exceptions') highlights how an empty `catch` block turns Java's safety net into silent data corruption or mysterious downstream crashes far from the real fault. Combined with Item 9 ('Prefer try-with-resources to try-finally'), replacing nested `finally { stream.close(); }` blocks stops close exceptions from erasing primary failures and ensures deterministic cleanup via `AutoCloseable`.",
    takeaway: "Every `catch` block should either meaningfully recover, wrap and chain (`throw new DomainException(..., e)`), or log loudly—never erase an error silently.",
    tryIt: [
      "Test `try (var sc = new java.util.Scanner(\"a b\"))` in JShell to see standard library classes already implementing `AutoCloseable`.",
    ],
  },
  quiz: [
    q("concept", "Which classes are **unchecked** exceptions in Java?", [
      "RuntimeException, Error, and all of their subclasses",
      "IOException and SQLException",
      "Every subclass of Exception directly",
      "Only NullPointerException",
    ], 0, "Only Error, RuntimeException, and their subclasses are unchecked; other Exception subclasses are checked."),
    q("concept", "In a `try { } catch (...) { }` chain, in what order must multiple `catch` clauses appear?", [
      "More specific subclasses first, more general superclasses later",
      "General Exception first, specific subclasses below",
      "Alphabetical order",
      "Order does not matter",
    ], 0, "Catch blocks match top to bottom; placing Exception first makes later specific catches unreachable compile errors."),
    q("concept", "What is the resource closing order in `try (A a = ...; B b = ...) { }`?", [
      "Reverse (LIFO): b.close() runs first, then a.close().",
      "Creation order: a.close() first, then b.close().",
      "Only b closes automatically.",
      "Neither closes if an exception occurs.",
    ], 0, "Resources always close in reverse declaration order so outer wrappers flush and close before underlying streams."),
    q("concept", "Where does a secondary exception thrown inside `AutoCloseable.close()` go when the `try` body already threw?", [
      "It is attached as a suppressed exception on the primary exception via primary.getSuppressed().",
      "It silently overwrites the primary exception.",
      "It is discarded completely.",
      "javac forbids close() from throwing.",
    ], 0, "try-with-resources keeps the primary exception and attaches close() exceptions onto getSuppressed()."),
    q("concept", "What is true of variable `e` inside multi-catch `catch (IOException | SQLException e)`?", [
      "The types must be disjoint (neither extends the other), and e is implicitly final.",
      "You can reassign e inside the block.",
      "One type can extend the other.",
      "It only catches both when thrown simultaneously.",
    ], 0, "Multi-catch requires unrelated exception types and makes parameter e effectively final."),
    q("concept", "If a parent method declares `void run() throws IOException`, what checked `throws` may an `@Override` in a subclass declare?", [
      "IOException, a narrower subclass like FileNotFoundException, or nothing at all (never broader like Exception).",
      "Any broader checked Exception like Throwable.",
      "Unrelated SQLException.",
      "Only identical IOException; dropping throws is illegal.",
    ], 0, "Subclass overrides may throw fewer or narrower checked exceptions, never broader or unrelated ones."),
    q("concept", "Which keyword raises an exception instance from inside a method body?", [
      "throw",
      "throws",
      "catch",
      "yield",
    ], 0, "throw raises an exception object; throws declares checked types on the method header."),

    qs("A method writes:\n`try { return 1; } finally { return 2; }`",
      "What does the method return?", [
        "2, because return inside finally overrides the pending return 1 from try (and even swallows exceptions!).",
        "1, because return 1 ran first.",
        "Throws IllegalStateException.",
        "Compile error.",
      ], 0, "A return in finally hijacks normal and exceptional completion—never return inside finally."),
    qs("You write `try (FileReader r = ...) { ... }` using a custom class `MyBuffer` instead of `FileReader`, and `javac` complains `incompatible types: MyBuffer cannot be converted to AutoCloseable`.",
      "What is missing on `MyBuffer`?", [
        "MyBuffer does not implement java.lang.AutoCloseable (or Closeable).",
        "MyBuffer needs a final modifier.",
        "MyBuffer needs a static close() method.",
        "try-with-resources only supports java.io classes.",
      ], 0, "Any class with `implements AutoCloseable` and `public void close()` works with try-with-resources."),
    qs("A helper catches `NumberFormatException cause` and writes `throw new ConfigException(\"bad port\");` without passing `cause`.",
      "What is lost when debugging later?", [
        "e.getCause() is null, hiding the original exception type, line number, and stack trace.",
        "e.getMessage() becomes empty.",
        "javac refuses to compile 1-arg exception constructors.",
        "ConfigException becomes checked automatically.",
      ], 0, "Pass `(message, cause)` when wrapping exceptions so root cause traces remain intact."),
    qs("You read a stack trace whose top frame says `NullPointerException at App.step2(App.java:20)` and bottom frame says `at App.main(App.java:5)`.",
      "Where did the NullPointerException actually happen?", [
        "Line 20 inside step2, which was originally called from line 5 of main.",
        "Line 5 inside main.",
        "Between line 5 and line 20 inside finally.",
        "After main returned.",
      ], 0, "JVM stack traces print the deepest failing call at the top and entry point main at the bottom."),
    qs("A subclass overrides a method `void save()` (no `throws` clause on parent) and tries to add `throws IOException`.",
      "What does `javac` do?", [
        "Refuses to compile because overriding methods cannot add new checked exceptions.",
        "Compiles cleanly and propagates IOException silently.",
        "Converts IOException into RuntimeException automatically.",
        "Warns only at runtime.",
      ], 0, "Callers holding the parent type would not expect checked IOException—wrap in RuntimeException instead if needed."),

    q("advanced", "When does a `finally` block NOT run after its `try` block starts?", [
      "If System.exit(...) terminates the JVM, a fatal JVM crash occurs, or the thread is killed externally (e.g. daemon thread on shutdown).",
      "Whenever try executes return.",
      "Whenever catch throws a new exception.",
      "Whenever break exits an enclosing loop inside try.",
    ], 0, "Normal returns, breaks, and thrown exceptions all execute finally first; only JVM exit/halt skips it."),
    q("advanced", "Since Java 9, how can an already-opened resource `var conn = open();` be managed cleanly without redeclaring `var c = conn` inside `try (...)`?", [
      "Write try (conn) { ... } directly, provided conn is final or effectively final.",
      "Wrap it in try-catch without parentheses.",
      "Pass conn into System.gc().",
      "It is impossible without redeclaring a local variable.",
    ], 0, "Java 9 enhanced try-with-resources to accept final or effectively final AutoCloseable variables directly."),
    q("advanced", "Why should domain code usually prefer custom `RuntimeException`s over checked exceptions when errors represent programming/contract bugs?", [
      "Callers cannot meaningfully recover at every intermediate layer from bugs/invalid arguments, so checked throws clutter intermediate signatures or force empty catch blocks.",
      "RuntimeExceptions allocate zero memory.",
      "Checked exceptions cannot hold messages or causes.",
      "javac optimizes away try blocks around RuntimeExceptions.",
    ], 0, "Use checked exceptions only when the caller can realistically recover at the call site."),
  ],
  takeaways: [
    "Keep `Error` uncaught, handle recoverable checked `Exception`s, and fail fast with `RuntimeException`s on bad contracts.",
    "Always prefer `try-with-resources` over manual `finally` close logic, preserve causes (`(msg, cause)`), and never return inside `finally`.",
  ],
  next: {
    id: "m09-interview",
    label: "Next: Module 9 interview questions",
    connection: "Practise explaining checked vs unchecked, finally traps, try-with-resources and exception chaining out loud.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Items 9 & 69–77", author: "Joshua Bloch", year: 2018, note: "try-with-resources and exception best practices." },
    { title: "The Java Language Specification — Exceptions (§11)", author: "Oracle", year: 2023, note: "Throwable hierarchy, propagation and try-with-resources semantics." },
  ],
});

