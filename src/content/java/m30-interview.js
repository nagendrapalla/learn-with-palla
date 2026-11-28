// Java course, Module 30, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m30-interview",
  module: 30,
  title: "Module 30 interview questions",
  about: "JPMS exports vs opens, split packages, jdeps/jlink/jpackage, FFM vs Unsafe/JNI, Vector Incubator & Process/Security",
  basic: [
    a("What problems does the Java Platform Module System (JPMS, Java 9) solve beyond packages?", "basic", [
      "JPMS solves two core problems classpath lacked: **Reliable Configuration** (verifies missing/conflicting modules and **forbids split packages** cleanly at JVM launch before runtime failures) and **Strong Encapsulation** (hides internal packages securely from unwanted imports or deep reflection unless explicitly `exports`/`opens`).",
    ]),
    a("In `module-info.java`, explain `exports` vs `opens` vs `requires transitive`.", "basic", [
      "`exports pkg;` opens **compile-time and runtime access strictly to `public` members**. `opens pkg;` grants **runtime deep reflection (`setAccessible(true)`)** access (optionally `opens pkg to jackson`). `requires transitive modB;` exposes `modB` automatically to downstream modules that depend on us.",
    ]),
    a("What do `jdeps`, `jlink` and `jpackage` do?", "basic", [
      "`jdeps` inspects bytecode statically to determine exact required JDK modules. `jlink` builds a minimal standalone custom Java runtime image containing only needed modules (slashing container size dramatically; even JMOD-less in Java 24 **JEP 493**!). `jpackage` wraps that runtime + JARs into native OS installers (`.exe`/`.msi`, `.dmg`, `.deb`/`.rpm`).",
    ]),
  ],
  intermediate: [
    a("How does the **Foreign Function & Memory (FFM) API (`Java 22 JEP 454`)** improve over both JNI and `sun.misc.Unsafe`?", "intermediate", [
      "JNI requires brittle hand-written C glue headers and expensive transitions. `Unsafe` lacks bounds/lifetime checks and causes silent JVM crashes (its memory methods are now deprecated for removal via **JEPs 471/498**). FFM offers deterministic `AutoCloseable` **`Arena`** off-heap allocation, spatially & temporally bounds-checked **`MemorySegment`**s, declarative C **`MemoryLayout`** structs, and pure-Java typed C **`Linker`** calls.",
    ], code(`import java.lang.foreign.*;\npublic class ArenaCheck {\n    public static void main(String[] args) {\n        try (Arena a = Arena.ofConfined()) {\n            MemorySegment s = a.allocate(ValueLayout.JAVA_INT);\n            s.set(ValueLayout.JAVA_INT, 0, 77);\n            System.out.println(s.get(ValueLayout.JAVA_INT, 0));\n        }\n    }\n}`, "77", { filename: "ArenaCheck.java", since: "22" })),
    a("Why does `ProcessBuilder` hang infinitely if you call `p.waitFor()` before draining child stdout/stderr pipes?", "intermediate", [
      "OS pipes buffer limited output (~4–64 KB). If a chatty subprocess fills stdout/stderr while Java sleeps inside `p.waitFor()`, the child stalls waiting for buffer space while Java waits indefinitely for exit! Always merge or drain `getInputStream()`/`getErrorStream()` cleanly (e.g., `redirectErrorStream(true)` + drain) *before* calling `p.waitFor(timeout)`.",
    ]),
    a("Why compare secret HMAC / digest bytes with `MessageDigest.isEqual(...)` rather than `Arrays.equals(...)`?", "intermediate", [
      "`Arrays.equals` returns `false` on the very first mismatching byte—creating a timing side-channel. `MessageDigest.isEqual` executes constant-time comparison across all bytes.",
    ]),
  ],
  advanced: [
    a("What is the status of **FFM**, **`sun.misc.Unsafe`**, **`SecurityManager`**, and the **Vector API** cleanly as of Java 22–26+?", "advanced", [
      "- **FFM API (`java.lang.foreign`)**: **Finalized** in Java 22 (**JEP 454**).\n- **`sun.misc.Unsafe` memory methods**: Deprecated for removal Java 23 (**JEP 471**), runtime warnings Java 24 (**JEP 498**); replaced by `VarHandle` + FFM.\n- **`SecurityManager`**: Deprecated Java 17 (**JEP 411**), **permanently disabled** in Java 24 (**JEP 486**).\n- **Vector API (`jdk.incubator.vector`)**: Remains strictly an **Incubator** API across JEPs `338..529` awaiting **Project Valhalla** value types.",
    ]),
    a("What cryptography & packaging modernizations shipped in **Java 24 & 25 (`JEPs 496, 497, 510, 511`)**?", "advanced", [
      "**Java 24** added post-quantum lattice algorithms **`ML-KEM` (`JEP 496`)** and **`ML-DSA` (`JEP 497`)**, plus JMOD-less **`jlink` (`JEP 493`)**. **Java 25** finalized standard **`KDF` (`HKDF-SHA256`, `JEP 510`)** and **`import module ...;` (`JEP 511`)**.",
    ]),
  ],
  takeaways: [
    "Respect JPMS module encapsulation and FFM memory safety, keep OS child processes deadlock-free, and track finalized vs incubator vs removed JDK lifecycles accurately.",
  ],
  next: {
    id: "m31-overview",
    label: "Next: Module 31 — Java Version Evolution (Java 8 through Java 27)",
    connection: "Walk chronologically through every single release from Java 8 (2014) to Java 27 with exact JEP lifecycles and before/after code!",
  },
  references: [
    { title: "JEPs 454, 471, 486, 493, 496, 510, 511 & Vector Incubator", author: "OpenJDK", year: 2025, note: "JPMS, jlink, FFM, SecurityManager removal and crypto updates." },
  ],
});

