// Java course, Module 31, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m31-interview",
  module: 31,
  title: "Module 31 interview questions — Java Version Evolution (8–27)",
  about: "LTS milestones, 8->11->17->21->25->26+ upgrades, Preview vs Incubator lifecycles & breaking removals",
  basic: [
    a("List every Java LTS release from Java 8 onward and its marquee headline enhancements.", "basic", [
      "- **Java 8 (2014 LTS):** Lambdas, Streams, `Optional`, `java.time`, `CompletableFuture`, PermGen -> Metaspace.\n- **Java 11 (2018 LTS):** Finalized `HttpClient`, `String.isBlank/lines/strip`, open-source JFR, single-file `java Foo.java`, removed Java EE/CORBA.\n- **Java 17 (2021 LTS):** Sealed types, `HexFormat`, Strict Encapsulation (`JEP 403`), deprecated `SecurityManager`/Applet.\n- **Java 21 (2023 LTS):** Virtual Threads (`444`), Pattern Matching `switch` (`441`), Record Patterns (`440`), `SequencedCollection` (`431`), `KEM`.\n- **Java 25 (2025 LTS):** Compact Source Files/`IO` (`512`), Module Imports (`511`), Flexible Constructors (`513`), `ScopedValue` (`506`), `KDF` (`510`), Compact Object Headers (`519`), Generational Shenandoah (`521`), JFR upgrades.",
    ]),
    a("What is the difference between a **Preview** feature (`--enable-preview`) and an **Incubator** module (`jdk.incubator.*`)?", "basic", [
      "**Preview features** are complete language/VM/stdlib designs staged inside standard packages yet disabled cleanly unless both compile & runtime pass `--enable-preview` (can mutate or be withdrawn cleanly, e.g. String Templates). **Incubator features** live in separate `jdk.incubator.*` modules (`Vector API`) designed for early developer feedback on evolving non-final APIs.",
    ]),
    a("Which release standardized UTF-8 across Windows, macOS and Linux (`JEP 400`), ending OS default encoding bugs?", "basic", [
      "**Java 18 (`JEP 400`)** made `Charset.defaultCharset()` consistently UTF-8 everywhere (moving legacy apps needing old behavior cleanly onto explicit `Charset` args or `-Dfile.encoding=COMPAT`).",
    ]),
  ],
  intermediate: [
    a("What are the top real-world breaking surprises when migrating legacy apps from **Java 8 -> Java 17 -> Java 21/25**?", "intermediate", [
      "1) **Java EE modules removed (Java 11 `JEP 320`):** JAXB, JAX-WS, JTA disappear—add Jakarta JARs explicitly. 2) **CMS GC removed (Java 14 `JEP 363`):** remove `-XX:+UseConcMarkSweepGC`. 3) **Strong Encapsulation (Java 17 `JEP 403`):** deep `setAccessible` into JDK internals throws cleanly without `--add-opens`. 4) **`URL` constructors deprecated (Java 20)** -> use `URI.create(...).toURL()`. 5) **`SecurityManager` disabled (Java 24 `JEP 486`)**, **`Unsafe` warnings (24 `JEP 498`)**, **Applet API removed (`Java 26 JEP 504`)**.",
    ]),
    a("Give an example proving why never confusing Preview with Finalized matters in Java interviews.", "intermediate", [
      "Candidates frequently cite `StructuredTaskScope` or `String Templates` as Java 21 features! Actually: **String Templates (`JEP 430/459`) was withdrawn cleanly in Java 23**; **Structured Concurrency** stayed in **Preview** cleanly across Java 21–26+ (`open()/Joiner` in 25/26); **`ScopedValue`** finalized cleanly in **Java 25 (`JEP 506`)**; and **`Gatherers` + `ClassFile`** finalized in **Java 24**.",
    ], code(`import java.util.List;\nimport java.util.stream.Gatherers;\npublic class ModernSnap {\n    public static void main(String[] args) {\n        System.out.println(List.of(1, 2, 3, 4).stream().gather(Gatherers.windowFixed(2)).toList());\n    }\n}`, "[[1, 2], [3, 4]]", { filename: "ModernSnap.java", since: "24" })),
    a("Compare Java 15's `ZGC Production` -> Java 23's `JEP 474` -> Java 24's `JEP 490`.", "intermediate", [
      "ZGC graduated from Experimental (11) to Production in **Java 15 (`JEP 377`)**, gained opt-in Generational ZGC in **Java 21 (`JEP 439`)**, made Generational mode the **default** under `-XX:+UseZGC` in **Java 23 (`JEP 474`)**, and removed legacy non-generational ZGC cleanly in **Java 24 (`JEP 490`)**.",
    ]),
  ],
  advanced: [
    a("Explain how **Project Loom**, **Project Panama**, **Project Leyden**, and **Project Lilliput** materialized concretely cleanly across Java 21–26.", "advanced", [
      "- **Loom:** Virtual Threads finalized (21 `444`), `synchronized` unpinned (24 `491`), `ScopedValue` finalized (25 `506`), `StructuredTaskScope` preview refinements (21–26+).\n- **Panama:** FFM finalized (22 `454`), Vector API incubating (`338..529`).\n- **Leyden:** AOT Class Loading/Linking (24 `483`), AOT CLI & Method Profiling (25 `514`/`515`), AOT Object Caching (26 `516`).\n- **Lilliput:** Compact Object Headers experimental (24 `450`) -> product (25 `519`).",
    ]),
    a("What integrity milestones shipped across Java 21–26 closing historical JVM backdoors?", "advanced", [
      "Dynamic agent loading warnings (`21 JEP 451`), `Unsafe` memory deprecation (`23 JEP 471`) & first-use warnings (`24 JEP 498`), JNI native-access restriction prep (`24 JEP 472`), permanent SecurityManager disablement (`24 JEP 486`), and warning before mutating `final` fields via reflection (`26 JEP 500`).",
    ]),
  ],
  takeaways: [
    "Master the chronology cleanly from Java 8 through Java 27—you can justify upgrade plans, spot retired flags, and wield modern Java fluently.",
  ],
  next: {
    id: "m32-overview",
    label: "Next: Module 32 — Advanced Java Projects",
    connection: "Put everything in Level 3 into action across ten demanding Pure Core Java capstone projects!",
  },
  references: [
    { title: "OpenJDK JEP Index (Java 8 through Java 27)", author: "OpenJDK", year: 2026, note: "Authoritative release features and lifecycle records." },
  ],
});

