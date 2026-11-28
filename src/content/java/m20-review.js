// Java course, Module 20 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m20-review",
  module: 20,
  title: "Module 20 review: Debugging, Logging and Plain-Java Testing",
  intro:
    "Check that you can trace chained exceptions down to the root cause, use assert (-ea) and jdb appropriately, log lazily via JUL / System.Logger without leaking newlines or secrets, and write clean dependency-free tests.",
  objectives: [
    "Summarise all three lessons of Module 20 from memory",
    "Build PlainSuiteApp.java combining a tiny pure test runner, Clock seam, and JUL StreamHandler",
    "Explain why assertions skipped in production silently break validation when used instead of if-throw",
    "Score at least 12 out of 15 on the Module 20 assessment",
  ],
  ids: [
    "m20-debugging-assertions-jdb",
    "m20-jul-and-system-logger",
    "m20-plain-java-testing",
  ],
  notes: [
    "Trace 'Caused by:' downward to root Throwable; preserve cause on rethrow; never use assert for public input checks.",
    "JUL Logger belongs in static final fields; use Supplier<String> lambdas with System.Logger / JUL and sanitize log newlines.",
    "Inject Clock and plain interfaces via constructors so tests use fast in-memory fakes and explicit AssertionError checks.",
  ],
  project: {
    short: "Plain-Java Test & Diagnostic Harness",
    block: {
      title: "PlainSuiteApp.java",
      goal: "Write a standalone pure Core Java service `DiscountClockService` taking `Clock`, unit-test two edge cases with a tiny `TestCase` runner throwing `AssertionError`, and capture warnings cleanly via an in-memory JUL `StreamHandler`.",
      requirements: [
        "Inject `Clock` cleanly into `isPromoActive(LocalDate end, Clock clock)`",
        "Run named test cases and print `PASS`/`FAIL` per case without third-party jars",
        "Log an invalid input warning into a `StreamHandler` (`ByteArrayOutputStream`) and verify it was recorded",
      ],
      steps: [
        "Write `isPromoActive` checking `!LocalDate.now(clock).isAfter(end)`.",
        "Capture a warning log in a JUL `StreamHandler` with `setUseParentHandlers(false)`.",
        "Run assertions throwing `AssertionError` and print summary `3 passed, 0 failed`.",
      ],
      starter: {
        filename: "PlainSuiteApp.java",
        code: `import java.time.*;\n\npublic class PlainSuiteApp {\n    public static void main(String[] args) {\n        // TODO: test Clock-based promo check + in-memory JUL log capture + summary\n    }\n}\n`,
      },
      stretch: [
        "Add nanosecond duration timing per test case cleanly.",
        "Print chained root-cause names whenever a test throws.",
      ],
      solution: {
        filename: "PlainSuiteApp.java",
        output: "PASS: before end\nPASS: after end\nPASS: log captured\nSummary: 3 passed, 0 failed",
        code: `import java.io.*;\nimport java.time.*;\nimport java.util.List;\nimport java.util.logging.*;\n\npublic class PlainSuiteApp {\n    record Case(String name, Runnable fn) {}\n\n    static boolean isPromoActive(LocalDate end, Clock clock) {\n        return !LocalDate.now(clock).isAfter(end);\n    }\n\n    public static void main(String[] args) {\n        Clock cBefore = Clock.fixed(Instant.parse("2026-05-01T10:00:00Z"), ZoneOffset.UTC);\n        Clock cAfter = Clock.fixed(Instant.parse("2026-05-03T10:00:00Z"), ZoneOffset.UTC);\n        LocalDate end = LocalDate.of(2026, 5, 2);\n\n        List<Case> cases = List.of(\n            new Case("before end", () -> { if (!isPromoActive(end, cBefore)) throw new AssertionError(); }),\n            new Case("after end", () -> { if (isPromoActive(end, cAfter)) throw new AssertionError(); }),\n            new Case("log captured", () -> {\n                var out = new ByteArrayOutputStream();\n                Logger log = Logger.getLogger("suite.mem");\n                log.setUseParentHandlers(false);\n                StreamHandler sh = new StreamHandler(out, new Formatter() {\n                    public String format(LogRecord r) { return r.getMessage() + "\\n"; }\n                });\n                log.addHandler(sh);\n                log.warning("expired");\n                sh.flush();\n                log.removeHandler(sh);\n                if (!out.toString().contains("expired")) throw new AssertionError();\n            })\n        );\n        int passed = 0, failed = 0;\n        for (Case c : cases) {\n            try { c.fn().run(); System.out.println("PASS: " + c.name()); passed++; }\n            catch (Throwable t) { System.out.println("FAIL: " + c.name()); failed++; }\n        }\n        System.out.println("Summary: " + passed + " passed, " + failed + " failed");\n    }\n}`,
      },
      solutionNote:
        "Throwing AssertionError directly + isolating JUL StreamHandler output in memory runs reliably with zero build dependencies.",
    },
  },
  real: {
    lead: "In real incident reviews, two small mistakes hurt teams repeatedly: assert checks silently off in prod, and eager log string building exhausting CPU under load.",
    helps: [
      t("Explicit validation never disappears", "Replacing assert input != null with Objects.requireNonNull fails immediately at the API edge."),
      t("Lazy Supplier logging protects hot paths", "Passing () -> heavyFormat(obj) skips work entirely when log levels ignore DEBUG/FINE."),
    ],
    title: "Why assert inputChecks and eager log.fine(\"data=\" + toJson(x)) fail under load",
    text: "Because JVM binaries run with `-ea` **disabled** by default in production, developers who guard public parameters with `assert amount > 0;` inadvertently ship completely unvalidated code—letting negative transfers trigger corrupt records deep inside storage! Meanwhile, putting `log.fine(\"dump=\" + hugeObj)` inside high-traffic loops serializes huge JSON/String dumps for *every* request even when logging is set to `INFO`, triggering high CPU and young-gen GC thrashing. Passing `Supplier<String>` lambdas avoids building strings unless `isLoggable(...)` returns `true`.",
    takeaway: "Use `if/throw` for API preconditions, `() -> ...` lambdas for conditional logs, and constructor interfaces for tests.",
    tryIt: [
      "Search a project for `assert ` in public methods—replace any validation check with `Objects.requireNonNull` or `IllegalArgumentException`.",
    ],
  },
  quiz: [
    q("concept", "When inspecting a long exception printout containing three nested `Caused by:` sections, where is the original root bug usually located?", [
      "At the bottommost 'Caused by:' section (and top lines inside that stack frame)",
      "Only on line 1 of the outermost exception",
      "Inside Suppressed exclusively",
      "Inside java.lang.Object",
    ], 0, "Each wrapper exception adds an outer frame; walk to the deepest Caused by first."),
    q("concept", "Are Java `assert` statements enabled by default when launching `java MyApp`?", [
      "No—assertions are skipped completely at runtime unless -ea (or -enableassertions) is passed!",
      "Yes, always enabled.",
      "Enabled only on records.",
      "Enabled only when debugging with jdb.",
    ], 0, "Never use assert for public input validation or operations with required side effects."),
    q("concept", "Why must `javac -g` be used when debugging classes with JDK `jdb`?", [
      "-g embeds local variable names and source line tables into .class files so jdb 'locals' and 'print var' can inspect them.",
      "-g injects breakpoints automatically.",
      "-g disables JIT forever.",
      "-g compiles to native EXE.",
    ], 0, "Without debug info, jdb cannot resolve local variable names."),
    q("concept", "Why did Java 9 (JEP 264) add `System.getLogger(...)` directly into `java.base`?", [
      "So standard libraries and zero-dependency modules can emit logs cleanly without hard-depending on java.logging or third-party JARs, delegating via LoggerFinder.",
      "To replace PrintStream completely.",
      "To delete java.util.logging.",
      "To print logs only to XML files.",
    ], 0, "System.Logger decouples log callers cleanly from logging backends."),
    q("concept", "Why is `log.fine(() -> \"Payload: \" + serialize(obj))` faster than `log.fine(\"Payload: \" + serialize(obj))` when `Level.INFO` is active?", [
      "The Supplier lambda is NOT invoked when FINE is disabled, avoiding serialize(obj) and string concatenation completely.",
      "Lambdas run in parallel threads.",
      "JUL caches lambda outputs forever.",
      "Strings concatenate only inside catch blocks.",
    ], 0, "Supplier deferment keeps disabled debug logs nearly free."),
    q("concept", "Why should `java.util.logging.Logger` instances be stored in `private static final` fields?", [
      "LogManager holds WeakReferences internally; unreferenced local Loggers can be garbage-collected, losing dynamically configured levels/handlers.",
      "Because non-static Loggers fail to compile.",
      "Static Loggers encrypt messages automatically.",
      "Local Loggers ignore SEVERE level.",
    ], 0, "Keep a strong static final reference to every configured Logger."),
    q("concept", "How should an untrusted `String` username be sanitized before writing it to plaintext logs?", [
      "Strip or replace control characters like \\r and \\n (and \\t) so callers cannot forge bogus multi-line log entries.",
      "Put quotes only.",
      "Convert to Base64 for every ID.",
      "Nothing needed—JUL escapes newlines automatically.",
    ], 0, "Log-newline sanitization blocks CRLF log injection."),
    q("concept", "Why is throwing `AssertionError` explicitly in a plain-Java test check better than using the `assert` keyword?", [
      "Explicit checks execute reliably even when someone runs tests via `java TestSuite.java` without `-ea`.",
      "AssertionError skips printing stack traces.",
      "assert keyword cannot compare ints.",
      "javac forbids assert inside main().",
    ], 0, "Explicit helper assertions never silently report false-green runs."),

    qs("A catch block does `catch (IOException e) { throw new IllegalStateException(\"read error\"); }` (without passing `e`).",
      "What troubleshooting information is lost?", [
        "The original IOException type, message, OS error details and exact root stack frames disappear completely.",
        "Nothing—Java attaches e implicitly.",
        "Compiler error occurs.",
        "finally blocks stop running.",
      ], 0, "Always pass the cause: new IllegalStateException(\"read error\", e)."),
    qs("A method writes `assert cache.remove(key) != null;` assuming cleanup always executes.",
      "What happens when deployed in production with default JVM flags (`-ea` absent)?", [
        "cache.remove(key) NEVER runs at all—silently leaking keys in the cache!",
        "cache.remove runs as normal without checking null.",
        "JVM refuses to launch.",
        "assert logs a warning and removes key.",
      ], 0, "Keep assert expressions 100% pure and side-effect-free."),
    qs("Service method calls `LocalDate.now()` internally inside a discount check, causing unit tests to fail after midnight or on promo end dates.",
      "What Core Java design change makes those tests permanently deterministic?", [
        "Accept java.time.Clock in the method/constructor and call LocalDate.now(clock), passing Clock.fixed(...) in tests.",
        "Wait with Thread.sleep in tests.",
        "Hardcode System.setProperty(\"date\", ...).",
        "Disable date tests on weekends.",
      ], 0, "Constructor/parameter Clock injection makes time behavior deterministic."),
    qs("Two tests share a single `static List<String> RESULTS = new ArrayList<>();` and `test2` passes alone but fails after `test1`.",
      "Why did order dependence happen?", [
        "Mutable static test state leaked items inserted by test1 into test2.",
        "ArrayList hashes randomly across runs.",
        "Java runs main methods backwards on Tuesdays.",
        "Stream.of mutates lists.",
      ], 0, "Create fresh instances/fakes per test case for full isolation."),

    q("advanced", "Compare a **Stub**, **Fake** and **Spy** implemented in Pure Core Java without mocking frameworks.", [
      "A Stub returns fixed/canned answers; a Fake provides a lightweight working implementation (e.g. HashMap store); a Spy records calls/arguments in a List for later verification.",
      "All three require ByteBuddy bytecode agents.",
      "Stubs only work with JDBC.",
      "Spies cannot use lambdas or ArrayLists.",
    ], 0, "Plain interfaces + records + lambdas cover Stubs, Fakes and Spies cleanly in Core Java."),
    q("advanced", "When walking an unknown `Throwable` cause chain programmatically, why guard against cycles (`seen.add(cur)` via `IdentityHashMap`)?", [
      "Custom or buggy exception libraries can accidentally construct circular cause references (`a -> b -> a`) that otherwise spin infinitely.",
      "Throwable.getCause() always returns a random object.",
      "HashSet compares exception messages instead of object identity.",
      "getCause throws StackOverflowError automatically.",
    ], 0, "Identity-based cycle detection makes root-cause traversal completely safe."),
    q("advanced", "What happens when a `try-with-resources` body throws `IOException` AND the automatic `close()` call ALSO throws `SQLException`?", [
      "IOException propagates as the primary exception, while SQLException attaches to `ioEx.getSuppressed()` instead of overwriting IOException.",
      "SQLException overwrites IOException silently.",
      "Both exceptions are silently swallowed.",
      "The JVM crashes immediately.",
    ], 0, "try-with-resources guarantees primary failure preservation via addSuppressed."),
  ],
  takeaways: [
    "Preserve exception causes, avoid `assert` side effects, defer expensive logs with lambdas, and design with clean constructor seams.",
  ],
  next: {
    id: "m20-interview",
    label: "Next: Module 20 interview questions",
    connection: "Review debugging, logging and plain-Java testing interview answers before starting Module 21's eight projects.",
  },
  references: [
    { title: "Java API Documentation — System.Logger, java.util.logging & Throwable", author: "Oracle", year: 2024, note: "Standard logging SPI and exception chaining." },
  ],
});

