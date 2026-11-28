// Java course, Module 31 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m31-review",
  module: 31,
  title: "Module 31 review: Java Version Evolution (Java 8–27)",
  intro:
    "Check that you can navigate every major step from Java 8 through Java 27 without confusing LTS anchors, Preview vs Incubator status, withdrawn JEPs (String Templates), or breaking migration removals (EE/CORBA, CMS, SecurityManager, URL constructors, Unsafe warnings, Applet).",
  objectives: [
    "Summarise major LTS and interim milestones from Java 8 (2014) to Java 27 (2026)",
    "Build VersionAuditApp.java validating feature lifecycle readiness and migration upgrades across JDK 8 -> 11 -> 17 -> 21 -> 25+",
    "Explain why adopting --enable-preview APIs directly in stable production libraries breaks minor JDK upgrades",
    "Score at least 12 out of 15 on the Module 31 assessment",
  ],
  ids: [
    "m31-java-08", "m31-java-09", "m31-java-10", "m31-java-11", "m31-java-12",
    "m31-java-13", "m31-java-14", "m31-java-15", "m31-java-16", "m31-java-17",
    "m31-java-18", "m31-java-19", "m31-java-20", "m31-java-21", "m31-java-22",
    "m31-java-23", "m31-java-24", "m31-java-25", "m31-java-26", "m31-java-27",
  ],
  notes: [
    "LTS milestones: Java 8 (2014: Lambdas, Streams, java.time), 11 (2018: HttpClient, JFR, single-file, EE removed), 17 (2021: Sealed, Strict Encapsulation, SM deprecated), 21 (2023: Virtual Threads, Pattern Switch, Record Patterns, SequencedCollection), 25 (2025: ScopedValue, Compact Source/IO, Module Imports, Flex Constructors, Compact Headers, KDF).",
    "Key interim milestones: 9 (JPMS, List.of, Compact Strings), 10 (var, copyOf), 14 (Switch Exprs, Helpful NPEs, CMS removed), 15 (Text Blocks, ZGC prod), 16 (Records, instanceof patterns, Stream.toList), 18 (UTF-8 default, jwebserver), 22 (FFM finalized, Unnamed _), 23 (Markdown Javadoc, Gen ZGC default, Unsafe deprecated, String Templates withdrawn), 24 (Gatherers, Class-File API, VT unpinning JEP 491, ML-KEM, SM disabled), 26-27 (HTTP/3, AOT heap/objects, integrity checks, preview evolutions).",
    "Always separate Finalized features cleanly from Preview (e.g. Structured Concurrency, Primitive Patterns, PEM) and Incubator (Vector API).",
  ],
  project: {
    short: "Java Upgrade & Lifecycle Compatibility Checker",
    block: {
      title: "VersionAuditApp.java",
      goal: "Build a pure Core Java upgrade-readiness auditor checking sample flags/APIs (`-XX:+UseConcMarkSweepGC`, `new URL(...)`, `SecurityManager`, `VectorAPI`, `Stream.gather`) against a target LTS version and printing crisp migration advice cleanly.",
      requirements: [
        "Report exact replacement advice cleanly for removed/disabled features (CMS -> G1/ZGC, SecurityManager -> OS/JPMS, Applet -> Removed, URL -> URI.toURL())",
        "Classify any API/feature cleanly as `FINALIZED`, `PREVIEW`, `INCUBATOR`, or `REMOVED` at runtime `Runtime.version().feature()`",
        "Use modern Java 21+ Pattern Switch & Java 16 Records cleanly inside the implementation",
      ],
      steps: [
        "Define `sealed interface Advice` or `record CheckResult(String item, String status, String action)`.",
        "Evaluate sample inputs across Java 17, 21, 25 and 26 targets cleanly.",
        "Print clean deterministic audit summary.",
      ],
      starter: {
        filename: "VersionAuditApp.java",
        code: `import java.util.List;\n\npublic class VersionAuditApp {\n    public static void main(String[] args) {\n        // TODO: audit flags & features cleanly across Java LTS upgrades\n    }\n}\n`,
      },
      stretch: [
        "Scan a directory of `.java` source snippets with `Pattern` flagging `SimpleDateFormat` or `new URL(` occurrences cleanly.",
        "Print active runtime feature via `Runtime.version().feature()` without breaking hardcoded test output.",
      ],
      solution: {
        filename: "VersionAuditApp.java",
        output: "CMS_GC: REMOVED (14) -> Switch to -XX:+UseG1GC or -XX:+UseZGC\nVectorAPI: INCUBATOR -> Requires --add-modules jdk.incubator.vector\nGatherers: FINALIZED (24) -> Standard java.util.stream.Gatherers",
        code: `import java.util.List;\n\npublic class VersionAuditApp {\n    record AuditItem(String name, String status, String guidance) {\n        String format() { return name + ": " + status + " -> " + guidance; }\n    }\n    static AuditItem inspect(String key) {\n        return switch (key) {\n            case "CMS_GC" -> new AuditItem("CMS_GC", "REMOVED (14)", "Switch to -XX:+UseG1GC or -XX:+UseZGC");\n            case "VectorAPI" -> new AuditItem("VectorAPI", "INCUBATOR", "Requires --add-modules jdk.incubator.vector");\n            case "Gatherers" -> new AuditItem("Gatherers", "FINALIZED (24)", "Standard java.util.stream.Gatherers");\n            default -> new AuditItem(key, "UNKNOWN", "Check OpenJDK JEP index");\n        };\n    }\n    public static void main(String[] args) {\n        List.of("CMS_GC", "VectorAPI", "Gatherers").stream()\n            .map(VersionAuditApp::inspect)\n            .map(AuditItem::format)\n            .forEach(System.out::println);\n    }\n}`,
      },
      solutionNote:
        "Accurate lifecycle classification prevents both accidental crashes on removed flags and unsafe production reliance on Preview/Incubator APIs.",
    },
  },
  real: {
    lead: "Remember String Templates (JEP 430 in Java 21, JEP 459 in Java 22) and Java 20's Record-pattern for-each loops—why shipping --enable-preview code into reusable libraries backfires!",
    helps: [
      t("Preview JEPs carry zero binary stability across versions", "Bytecode compiled with --enable-preview tags class minor version 65535 and won't even start cleanly on the very next JDK version!"),
      t("Even popular JEPs change syntax or withdraw completely", "String Templates vanished between Java 22 and Java 23; switch guards shifted from && to when; break val shifted to yield."),
    ],
    title: "Why preview & incubator flags must stay strictly out of published library JARs",
    text: "Notice how intentionally the JDK team used Preview/Incubator status across Java 12–26: Switch expressions swapped `break value;` -> `yield value;`, Pattern Guards shifted from `&&` -> `when`, Record Patterns dropped enhanced-`for` syntax before Java 21, `StructuredTaskScope` rebuilt from subclassing `ShutdownOnFailure` to `open()/Joiner` in Java 25, `StableValue` evolved to `LazyConstant` in Java 26, and **String Templates were withdrawn outright in Java 23**! Preview JEPs bake classfile `minor_version = 65535` so older or newer JVMs reject them automatically—always wait for **Finalized** status cleanly in shared production code.",
    takeaway: "Use `--enable-preview` freely for spikes and feedback cleanly—ship strictly **Finalized** APIs to production.",
    tryIt: [
      "Verify classfile versions whenever reviewing dependencies (`javap -v`): minor `65535` indicates a class compiled with `--enable-preview`!",
    ],
  },
  quiz: [
    q("concept", "Which **five** releases from Java 8 onwards carry Long-Term Support (LTS) status?", [
      "Java 8 (2014), Java 11 (2018), Java 17 (2021), Java 21 (2023) and Java 25 (2025)",
      "Java 8, Java 12, Java 16, Java 20, Java 24",
      "Every September release including 9, 13, 15",
      "Only Java 8 and Java 21",
    ], 0, "Oracle/OpenJDK shifted LTS cadence to every 2 years (8 -> 11 -> 17 -> 21 -> 25)."),
    q("concept", "In which Java release did `java.net.http.HttpClient` finalize AND Java EE / CORBA modules get removed cleanly?", [
      "Java 11 (2018 LTS)",
      "Java 9 (2017)",
      "Java 17 (2021 LTS)",
      "Java 8 (2014 LTS)",
    ], 0, "HttpClient incubated in Java 9–10 and finalized cleanly in Java 11 (JEP 321) alongside JEP 320 EE removal."),
    q("concept", "Trace the exact preview -> finalized journey of **Text Blocks (`\"\"\"`)** and **Records (`record`)**:", [
      "Text Blocks: Preview Java 13 & 14 -> Finalized Java 15 (JEP 378). Records: Preview Java 14 & 15 -> Finalized Java 16 (JEP 395).",
      "Both finalized directly in Java 11.",
      "Text Blocks finalized in 14; Records finalized in 17.",
      "Records finalized in Java 21.",
    ], 0, "Java 15 finalized Text Blocks; Java 16 finalized Records & Pattern instanceof."),
    q("concept", "Which flag/runtime change in **Java 18 (`JEP 400`)** permanently eliminated platform encoding drift between Windows and Linux?", [
      "Charset.defaultCharset() became UTF-8 across every operating system cleanly unless COMPAT override is passed.",
      "Windows removed FileReader completely.",
      "ASCII replaced UTF-16 inside String internals.",
      "StandardCharsets moved to java.nio.utf.",
    ], 0, "JEP 400 eliminated silent Cp1252 mojibake bugs cleanly in Java 18."),
    q("concept", "What major feature introduced in **Java 21 (Preview) & Java 22 (Preview 2)** was **withdrawn** cleanly prior to Java 23?", [
      "String Templates (JEP 430 / JEP 459)",
      "Virtual Threads",
      "Foreign Function & Memory API",
      "Sequenced Collections",
    ], 0, "Always respect preview status: Java 23 dropped String Templates cleanly pending redesign."),
    q("concept", "In which releases did **FFM (`java.lang.foreign`)**, **Stream Gatherers**, and **Scoped Values** each graduate cleanly to **Finalized**?", [
      "FFM -> Java 22 (JEP 454); Stream Gatherers -> Java 24 (JEP 485); ScopedValue -> Java 25 (JEP 506)",
      "All three finalized in Java 21.",
      "FFM -> Java 21; Gatherers -> Java 23; ScopedValue -> Java 24",
      "Gatherers and ScopedValue remain Preview in Java 26.",
    ], 0, "Remember the triad: 22 = FFM, 24 = Gatherers/ClassFile/Unpinning, 25 = ScopedValue/CompactMain/KDF."),
    q("concept", "Which **Java 24** JEP allowed Virtual Threads executing `synchronized` blocks over blocking I/O to unmount carrier threads without pinning?", [
      "JEP 491 (Synchronize Virtual Threads without Pinning)",
      "JEP 444 (Virtual Threads)",
      "JEP 486 (Permanently Disable Security Manager)",
      "JEP 484 (Class-File API)",
    ], 0, "Java 24 JEP 491 resolved synchronized carrier pinning cleanly."),
    q("concept", "What distinguishes **Vector API** (`jdk.incubator.vector`) from finalized Java 22–25 core libraries?", [
      "Vector API stays intentionally in **Incubator** across releases pending Project Valhalla value types so vector objects stay allocation-free cleanly.",
      "Vector API finalized in Java 21.",
      "Vector API was withdrawn in Java 23.",
      "Vector API only runs on ARM CPUs.",
    ], 0, "Distinguish Incubator (--add-modules jdk.incubator.*) strictly from Finalized core APIs."),

    qs("Legacy team upgrades from Java 8 directly to Java 25 and sees `NoClassDefFoundError: javax/xml/bind/JAXBException`, startup errors on `-XX:+UseConcMarkSweepGC`, and `UnsupportedOperationException` calling `System.setSecurityManager`.",
      "Which three historical removals across Java 11, 14 and 24 cleanly explain all three failures?", [
        "JEP 320 (Java 11 removed JAXB/Java EE), JEP 363 (Java 14 removed CMS GC) and JEP 486 (Java 24 disabled SecurityManager).",
        "Java 25 dropped all XML/GC/Security classes at once.",
        "Missing Compact Object Headers.",
        "Broken JEP 400 UTF-8 encoding.",
      ], 0, "Understanding cumulative version removals makes multi-LTS jumps clean and predictable."),
    qs("Upgrading an older library onto Java 21/24 logs warnings about dynamic JVMTI agents, `setAccessible` into `java.base`, and `sun.misc.Unsafe.allocateMemory`.",
      "Which OpenJDK integrity trend explains all three warnings?", [
        "Integrity by Default (JEP 403 strong encapsulation, JEP 451 dynamic agents, JEP 471/498 Unsafe removal warnings) -> migrating to public/safe FFM & VarHandle APIs.",
        "Temporary GC regression.",
        "Virtual Thread pinning only.",
        "Deprecated Text Blocks.",
      ], 0, "Java's 'Integrity by Default' initiative eliminates fragile internal backdoors across releases."),
    qs("Developer tries compiling Java 25 code using **Flexible Constructor Bodies (`JEP 513`)** (`validate(x); super(x);`) with `--release 21` target.",
      "Why does javac reject validating statements before `super(...)` under `--release 21`?", [
        "Pre-super() constructor statements finalized cleanly in Java 25 (JEP 513) and did not exist in finalized Java 21.",
        "super() must always be on line 1 even in Java 25.",
        "Records forbid super().",
        "Java 21 disallowed all constructors.",
      ], 0, "Check --release compatibility whenever backporting modern Java 24–25 idioms to Java 21 LTS."),
    qs("Code tries calling `new URL(\"https://learnwithpalla.in\")` cleanly on Java 20–26 without warnings.",
      "What modern replacement eliminates the Java 20 deprecation cleanly?", [
        "URI.create(\"https://learnwithpalla.in\").toURL()",
        "Paths.get(\"https://learnwithpalla.in\").toURL()",
        "new HttpURL(\"...\")",
        "String.toURL()",
      ], 0, "Parse strictly via java.net.URI first."),

    q("advanced", "Compare Java 25's **Compact Source Files (`JEP 512`)** + **`import module` (`JEP 511`)** cleanly with full modular packages:", [
      "Compact source files & instance main remove class wrapper ceremony cleanly for quick CLI tools/teaching (importing java.base & java.lang.IO automatically), while module imports give full multi-file packages concise module-wide imports without requiring module-info.java.",
      "Compact source files disable javac type checking.",
      "Instance main runs only inside JShell.",
      "import module forces creating module-info.java.",
    ], 0, "Both scale smoothly cleanly from 5-line tools up into large enterprise codebases."),
    q("advanced", "Trace **Generational ZGC** cleanly across Java 21 -> 23 -> 24:", [
      "Java 21 (JEP 439 opt-in flag) -> Java 23 (JEP 474 made Generational mode default under -XX:+UseZGC) -> Java 24 (JEP 490 removed old non-generational ZGC cleanly).",
      "Generational ZGC arrived finalized directly in Java 17.",
      "Java 24 deleted ZGC completely cleanly.",
      "Non-generational ZGC became default in 25.",
    ], 0, "Every major ZGC milestone followed a disciplined multi-release progression."),
    q("advanced", "What major bytecode + packaging milestone makes **Java 24 + Java 25** containers noticeably smaller and faster on boot?", [
      "JMOD-less jlink (Java 24 JEP 493), AOT Class Loading/Linking & Method Profiling (Java 24 JEP 483 + Java 25 JEPs 514/515), and Compact Object Headers (Java 25 JEP 519).",
      "Removing the JIT compiler completely.",
      "Replacing JAR files cleanly with ZIP64 binaries.",
      "Eliminating Virtual Threads.",
    ], 0, "Project Leyden (AOT caching) and Lilliput (Compact Object Headers) dramatically improve cloud footprint & warmup."),
  ],
  takeaways: [
    "Always verify whether a feature is Finalized, Preview, Incubator, Deprecated or Removed across Java 8 -> 11 -> 17 -> 21 -> 25 -> 26/27.",
  ],
  next: {
    id: "m31-interview",
    label: "Next: Module 31 interview questions",
    connection: "Review LTS migrations, JEP lifecycles and version trade-offs before tackling Module 32's 10 Advanced Java Projects.",
  },
  references: [
    { title: "OpenJDK JEP Index & JDK 8–27 Release Notes", author: "OpenJDK", year: 2026, note: "Authoritative JEP lifecycle registry." },
  ],
});

