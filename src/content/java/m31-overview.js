// Java course, Module 31 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m31-overview",
  module: 31,
  title: "Module 31: Java Version Evolution (Java 8 through Java 27)",
  subtitle: "20 dedicated release lessons covering language features, stdlib, JVM/GC, lifecycle status, before/after code and migration",
  intro:
    "Every six months since Java 9, Java ships deterministic time-boxed releases containing finalized features, preview APIs (--enable-preview), incubator modules and planned removals. Knowing exactly which version introduced, previewed, finalized, deprecated or removed a feature lets you modernize codebases cleanly without surprises.",
  objectives: [
    "Trace every individual Java release chronologically from Java 8 (2014 LTS) through Java 27 (2026)",
    "Distinguish strictly between Finalized, Preview, Incubator, Deprecated and Removed features in every version",
    "Read real Before -> After migration examples and spot upgrade incompatibilities (PermGen->Metaspace, --illegal-access, URL constructors, SecurityManager)",
    "Track full multi-release JEP lifecycles (e.g. Pattern Matching, Records, Virtual Threads, FFM, ScopedValue, Compact Source Files, Generational ZGC)",
  ],
  fits:
    "Module 31 ties every core, concurrency and JVM concept from Modules 1–30 into an authoritative chronological reference cleanly before you tackle Module 32's ten Advanced Projects.",
  before: ["m30-review"],
  beforeNotes: ["Complete Module 30 first so JPMS encapsulation, FFM, Vector Incubator and SecurityManager deprecation make immediate sense here."],
  ids: [
    "m31-java-08", "m31-java-09", "m31-java-10", "m31-java-11", "m31-java-12",
    "m31-java-13", "m31-java-14", "m31-java-15", "m31-java-16", "m31-java-17",
    "m31-java-18", "m31-java-19", "m31-java-20", "m31-java-21", "m31-java-22",
    "m31-java-23", "m31-java-24", "m31-java-25", "m31-java-26", "m31-java-27",
    "m31-review", "m31-interview",
  ],
  notes: [
    "Java 8 (2014 LTS): Lambdas, Streams, Optional, java.time, default/static interface methods, PermGen removed -> Metaspace.",
    "Java 9 (2017): JPMS modules, JShell, List.of/Map.of, Private interface methods, Compact Strings, G1 default, Unified Logging.",
    "Java 10 (2018): var local-variable inference, List.copyOf, Application CDS, GC Interface, container awareness.",
    "Java 11 (2018 LTS): HttpClient finalized, String.isBlank/lines/repeat, var in lambdas, ZGC (Exp), Java EE/CORBA removed.",
    "Java 12 (2019): Switch expressions (Preview), String indent/transform, Files.mismatch, Shenandoah (Exp), Microbenchmark Suite.",
    "Java 13 (2019): Text blocks (Preview), Switch expressions (2nd Preview), Dynamic CDS archives, ZGC uncommit.",
    "Java 14 (2020): Switch expressions finalized, Helpful NullPointerExceptions, Records (Preview), Pattern instanceof (Preview), JFR Streaming.",
    "Java 15 (2020): Text blocks finalized, Sealed classes (Preview), Hidden classes, ZGC & Shenandoah production, Nashorn removed.",
    "Java 16 (2021): Records finalized, Pattern instanceof finalized, Stream.toList(), Strong encapsulation warnings, Vector API (Incubator 1).",
    "Java 17 (2021 LTS): Sealed classes finalized, Pattern matching switch (Preview), Strong encapsulation enforced, SecurityManager deprecated.",
    "Java 18 (2022): UTF-8 by default (JEP 400), Simple Web Server (jwebserver), finalize() deprecated for removal (JEP 421).",
    "Java 19 (2022): Virtual Threads (Preview 1), Structured Concurrency (Incubator), Record patterns (Preview), HashMap.newHashMap, AutoCloseable ExecutorService.",
    "Java 20 (2023): Scoped Values (Incubator), new URL() constructors deprecated, Record patterns (2nd Preview), Virtual Threads (2nd Preview).",
    "Java 21 (2023 LTS): Virtual Threads finalized, SequencedCollections, Record patterns & switch pattern matching finalized, Generational ZGC opt-in, KEM API.",
    "Java 22 (2024): FFM API finalized, Unnamed variables (_), Launch multi-file source programs, Stream Gatherers (Preview 1).",
    "Java 23 (2024): Markdown JavaDoc (JEP 467), Generational ZGC default (JEP 474), Unsafe memory deprecated (JEP 471), Primitive patterns (Preview 1).",
    "Java 24 (2025): Stream Gatherers finalized (JEP 485), Class-File API finalized (JEP 484), Virtual Thread synchronized unpinning (JEP 491), AOT linking (JEP 483), ML-KEM/ML-DSA, SecurityManager disabled.",
    "Java 25 (2025 LTS): Scoped Values finalized (JEP 506), Compact Source Files & Instance Main (JEP 512), Module Imports (JEP 511), Compact Object Headers (JEP 519), KDF finalized (JEP 510), JFR upgrades.",
    "Java 26 (Mar 2026): Deepened AOT/Leyden refinements, final-field mutation integrity checks (JEP 500), StructuredTaskScope open/Joiner & Primitive pattern iterations.",
    "Java 27 (Sep 2026): Release cadence stabilization, finalizing preview pipelines (Primitive Types in Patterns / Structured Concurrency / Vector Incubator trajectory) and strict integrity readiness.",
    "A recap, VersionMigrationAuditApp mini project, premature preview adoption case and a 15-question quiz.",
    "Interview questions covering LTS cadence, major migrations (8 -> 11 -> 17 -> 21 -> 25), JEP lifecycles and preview vs incubator rules.",
  ],
  aside: [
    "How feature lifecycles work in Java",
    "Every major JEP tracks four clear milestones: **Incubator** (`jdk.incubator.*`) or **Preview** (`--enable-preview`, API/syntax can change across versions!) -> **Finalized** (permanent supported Java spec) -> **Deprecated** (`forRemoval=true`) -> **Removed**.",
  ],
  takeaways: [
    "Module 31 covers 20 individual JDK releases cleanly plus a capstone quiz and migration interview guide.",
    "Every runnable before/after refactoring compiles cleanly on our target JDK (with preview/forward checks guarded honestly).",
  ],
  next: {
    id: "m31-java-08",
    connection: "Start at the foundation milestone: Java 8 (2014 LTS).",
  },
});

