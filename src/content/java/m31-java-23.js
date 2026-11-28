// Java course, Module 31, Lesson 16 (n: 155): Java 23 (2024).
import { lesson, part, p, t, note, code, table, ex } from "./_kit.js";

export default lesson({
  id: "m31-java-23",
  n: 155,
  module: 31,
  packSlug: "m31",
  title: "Java 23 (2024) — Markdown JavaDoc, Default Generational ZGC & Unsafe Deprecation",
  subtitle: "Release 2024: JEP 467 /// Markdown Javadoc, JEP 474 Generational ZGC default, JEP 471 Unsafe deprecation & withdrawn Templates",
  intro:
    "Java 23 (September 2024) made API documentation pleasant cleanly with Markdown /// comments (JEP 467), promoted Generational ZGC to the default ZGC mode (JEP 474), marked sun.misc.Unsafe memory-access methods deprecated for removal (JEP 471)—and notably withdrew String Templates cleanly to redesign them properly!",
  minutes: 9,
  objectives: [
    "Write finalized Java 23 Markdown JavaDoc comments (/// ... [Class#method()]) via JEP 467",
    "Understand JVM/migration steps: Generational ZGC Default (JEP 474), Deprecate Memory-Access Methods in sun.misc.Unsafe for Removal (JEP 471) & Console encoding/Instant updates",
    "Track Java 23 Previews/Incubators & withdrawals: Primitive Types in Patterns Prev 1 (455), Module Import Prev 1 (476), Flexible Constructor Bodies Prev 2 (482), Stream Gatherers Prev 2 (473), Class-File API Prev 2 (466), Scoped Values Prev 3 (481), Structured Concurrency Prev 3 (480), Implicitly Declared Classes Prev 3 (477), Vector Incubator 8 (469) — and String Templates withdrawn!",
  ],
  parts: [
    part("java23-table", "Java 23 (2024) Lifecycle & Feature Summary", 5,
      table(["Category", "Java 23 Highlights (Released September 2024)"],
        ["**Finalized Stdlib & Docs**", "**Markdown Documentation Comments `///`** (`JEP 467` — write `[List]` & backticks cleanly instead of `<p><code>...</code></p>`!); `Instant.until(Temporal, ...)` & `Console` locale improvements"],
        ["**JVM & Collectors**", "**ZGC: Generational Mode by Default (`JEP 474`)** (`-XX:+UseZGC` activates generational automatically without extra flag; non-generational mode deprecated cleanly!)"],
        ["**Deprecated / Withdrawn**", "**`sun.misc.Unsafe` Memory-Access Methods Deprecated for Removal (`JEP 471`)** (migrate to `VarHandle` + `FFM`!); **String Templates (`JEP 430`/`459`) WITHDRAWN** cleanly ahead of Java 23 redesign!"],
        ["**Preview / Incubator**", "**Primitive Types in Patterns Prev 1** (`455`); **Module Import Declarations Prev 1** (`476`); Flexible Constructor Bodies Prev 2 (`482`); Stream Gatherers Prev 2 (`473`); Class-File API Prev 2 (`466`); Implicit Classes Prev 3 (`477`); Scoped Values Prev 3 (`481`); Structured Concurrency Prev 3 (`480`); Vector **Incubator 8** (`469`)"],
      ),
    ),
    part("java23-before-after", "Before & After + Markdown JavaDoc Example", 3,
      p("**Migration catch (`Unsafe` + `ZGC`):** Libraries calling `Unsafe.getLong(addr)` or `objectFieldOffset` must migrate to standard **Java 9 `VarHandle`** (on-heap) or **Java 22 `FFM Arena`** (off-heap) ahead of runtime warnings (`Java 24 JEP 498`) and removal! Meanwhile switching HTML JavaDoc tags to clean `///` Markdown makes doc comments dramatically easier to read."),
      code(`/// Calculates scaled throughput cleanly in Java 23+.
///
/// Link directly via [Math#max(int, int)] without HTML \`<p>\` or \`{@code ...}\` tags!
public class MarkdownDoc23 {\n    /// Doubles input \`n\`.
    public static int twice(int n) { return n * 2; }\n    public static void main(String[] args) {\n        System.out.println(twice(12));\n    }\n}`, "24", { filename: "MarkdownDoc23.java", since: "23" }),
    ),
  ],
  mistakes: [
    t("Expecting `-XX:+UseZGC -XX:+ZGenerational` flag combination to remain mandatory on Java 23/24+", "Java 23 switched Generational ZGC to the **default** cleanly (`JEP 474`), and Java 24 removed `-XX:-ZGenerational` altogether (`JEP 490`)."),
    t("Teaching `Primitive Types in Patterns` (`instanceof int i`) as finalized in Java 23 or 25", "**Primitive Types in Patterns (`JEP 455 -> 488 -> 507 ...`)** remained in **Preview** across Java 23, 24, 25 and 26—never mark preview patterns as finalized!"),
  ],
  exercises: [
    ex("predict-markdown-javadoc", "predict", "Compile Java 23 /// Markdown Javadoc cleanly without flags",
      "Verify `///` doc comments compile cleanly as standard Java 23+ syntax.",
      `/// Computes greeting tag.
public class DocDemo23 {\n    /// Formats \`who\` tag cleanly.
    public static String tag(String who) { return "@" + who; }\n    public static void main(String[] args) {\n        System.out.println(tag("java23"));\n    }\n}`,
      "@java23",
      ["JEP 467 finalized Markdown documentation comments directly in javac & javadoc in Java 23."],
      `/// Computes greeting tag.
public class DocDemo23 {\n    /// Formats \`who\` tag cleanly.
    public static String tag(String who) { return "@" + who; }\n    public static void main(String[] args) {\n        System.out.println(tag("java23"));\n    }\n}`,
      "Leading three slashes /// trigger CommonMark Markdown parsing inside javadoc tool.",
      { filename: "DocDemo23.java", since: "23" }),
    ex("predict-unsafe-replacement", "predict", "Compare sun.misc.Unsafe memory offset lookup vs safe Java 9+ VarHandle",
      "Use standard `MethodHandles.lookup().findVarHandle(...)` instead of deprecated `Unsafe.objectFieldOffset`.",
      `import java.lang.invoke.*;\n\npublic class SafeVh23 {\n    static class Counter { int hits = 10; }\n    public static void main(String[] args) throws Exception {\n        VarHandle vh = MethodHandles.lookup().findVarHandle(Counter.class, "hits", int.class);\n        Counter c = new Counter();\n        int prev = (int) vh.getAndAdd(c, 5);\n        System.out.println(prev + " -> " + c.hits);\n    }\n}`,
      "10 -> 15",
      ["VarHandle replaces Unsafe.getAndAddInt safely without bypassing access or type checks cleanly."],
      `import java.lang.invoke.*;\n\npublic class SafeVh23 {\n    static class Counter { int hits = 10; }\n    public static void main(String[] args) throws Exception {\n        VarHandle vh = MethodHandles.lookup().findVarHandle(Counter.class, "hits", int.class);\n        Counter c = new Counter();\n        int prev = (int) vh.getAndAdd(c, 5);\n        System.out.println(prev + " -> " + c.hits);\n    }\n}`,
      "Replacing Unsafe memory ops protects codebases against JEP 471 deprecation & JEP 498 warnings cleanly.",
      { filename: "SafeVh23.java" }),
    ex("fix-zgc-flags-23", "fix", "Clean up Java 23+ ZGC launch options",
      "Simplify `normalizeZgcFlag(\"-XX:+ZGenerational\")` or check standard `-XX:+UseZGC` flag (`-XX:+UseZGC`).",
      `public class ZgcFlagFix23 {\n    public static String cleanZgcArgs(boolean preferZgc) {\n        return preferZgc ? "-XX:+UseZGC" : "-XX:+UseG1GC";\n    }\n    public static void main(String[] args) {\n        System.out.println(cleanZgcArgs(true));\n    }\n}`,
      "-XX:+UseZGC",
      ["Since Java 23 (JEP 474), plain -XX:+UseZGC activates Generational ZGC automatically cleanly."],
      `public class ZgcFlagFix23 {\n    public static String cleanZgcArgs(boolean preferZgc) {\n        return preferZgc ? "-XX:+UseZGC" : "-XX:+UseG1GC";\n    }\n    public static void main(String[] args) {\n        System.out.println(cleanZgcArgs(true));\n    }\n}`,
      "Dropping deprecated ZGenerational switches avoids warnings on Java 24+ (JEP 490).",
      { filename: "ZgcFlagFix23.java" }),
    ex("fix-templates-removed-note", "fix", "Replace withdrawn String Template expectations with String.formatted",
      "Since String Templates (`JEP 430/459`) were **withdrawn** before Java 23, format dynamically via `.formatted(...)` cleanly (`user=ada`).",
      `public class FormatFallbackFix23 {\n    public static String fmt(String u) {\n        return "user=%s".formatted(u);\n    }\n    public static void main(String[] args) {\n        System.out.println(fmt("ada"));\n    }\n}`,
      "user=ada",
      ["Finalized Java Text Blocks + .formatted(...) remain standard pending any future template design."],
      `public class FormatFallbackFix23 {\n    public static String fmt(String u) {\n        return "user=%s".formatted(u);\n    }\n    public static void main(String[] args) {\n        System.out.println(fmt("ada"));\n    }\n}`,
      "Never depend on withdrawn preview syntax in durable production code.",
      { filename: "FormatFallbackFix23.java", since: "15" }),
    ex("complete-instant-until", "complete", "Compute duration between two Instants using Instant.until (Java 23)",
      "Note **Java 23** added `Instant.until(Instant)` returning a `Duration` cleanly (`Duration.ofSeconds(15)` -> `15`)!",
      `import java.time.*;\n\npublic class InstantUntil23 {\n    public static void main(String[] args) {\n        Instant a = Instant.parse("2026-01-01T00:00:00Z");\n        Instant b = Instant.parse("2026-01-01T00:00:15Z");\n        // TODO: Duration d = a.until(b);\n        Duration d = a.until(b);\n        System.out.println(d.toSeconds());\n    }\n}`,
      "15",
      ["Instant.until(Instant) was added in Java 23 matching LocalDate.until(LocalDate)."],
      `import java.time.*;\n\npublic class InstantUntil23 {\n    public static void main(String[] args) {\n        Instant a = Instant.parse("2026-01-01T00:00:00Z");\n        Instant b = Instant.parse("2026-01-01T00:00:15Z");\n        Duration d = a.until(b);\n        System.out.println(d.toSeconds());\n    }\n}`,
      "Ergonomic duration math right on Instant instances cleanly.",
      { filename: "InstantUntil23.java", since: "23" }),
    ex("build-feature-lifecycle", "build", "Verify accurate Java 23 status for key JEPs cleanly",
      "Write `Lifecycle23` defining `public static String statusInJava23(String feature)` returning `\"FINALIZED\"` for `\"MarkdownJavadoc\"` and `\"GenerationalZgcDefault\"`, `\"DEPRECATED\"` for `\"UnsafeMemory\"`, `\"WITHDRAWN\"` for `\"StringTemplates\"`, or `\"PREVIEW\"` for `\"StreamGatherers\"`. Test `\"StringTemplates\"` and `\"MarkdownJavadoc\"` in `main`.",
      undefined,
      "WITHDRAWN FINALIZED",
      ["Map each exact feature name via switch expression."],
      `public class Lifecycle23 {\n    public static String statusInJava23(String feature) {\n        return switch (feature) {\n            case "MarkdownJavadoc", "GenerationalZgcDefault" -> "FINALIZED";\n            case "UnsafeMemory" -> "DEPRECATED";\n            case "StringTemplates" -> "WITHDRAWN";\n            case "StreamGatherers" -> "PREVIEW";\n            default -> "UNKNOWN";\n        };\n    }\n\n    public static void main(String[] args) {\n        System.out.println(statusInJava23("StringTemplates") + " " + statusInJava23("MarkdownJavadoc"));\n    }\n}`,
      "Tracking exact release milestones prevents adopting withdrawn or non-final preview features blindly.",
      {
        filename: "Lifecycle23.java",
        starter: `public static String statusInJava23(String feature) {\n    // TODO: switch mapping Java 23 status cleanly\n    return "UNKNOWN";\n}`,
        tests: `checkEquals("FINALIZED", Exercises.statusInJava23("MarkdownJavadoc"), "md docs");\ncheckEquals("WITHDRAWN", Exercises.statusInJava23("StringTemplates"), "templates withdrawn");\ncheckEquals("DEPRECATED", Exercises.statusInJava23("UnsafeMemory"), "unsafe");`,
      }),
  ],
  takeaways: [
    "Java 23 (2024) finalized Markdown `///` Javadoc (`JEP 467`), made Generational ZGC default (`JEP 474`), deprecated `Unsafe` memory access (`JEP 471`), and withdrew String Templates.",
  ],
  next: {
    id: "m31-java-24",
    label: "Next: Java 24 (2025)",
    connection: "Inspect powerhouse Java 24: Stream Gatherers & Class-File API finalized, Virtual Thread synchronized unpinning, AOT cache, Post-Quantum ML-KEM & SecurityManager disabled!",
  },
  references: [
    { title: "Java 23 Release Notes & JEPs 467, 471, 474, 476, 477", author: "OpenJDK", year: 2024, note: "Markdown Javadoc, ZGC default, Unsafe deprecation and String Templates withdrawal." },
  ],
});
