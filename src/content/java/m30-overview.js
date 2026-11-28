// Java course, Module 30 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m30-overview",
  module: 30,
  title: "Module 30: Java Platform Module System (JPMS) and Advanced Core APIs",
  subtitle: "module-info.java, jlink/jpackage, Foreign Function & Memory API (FFM), Vector Incubator, ProcessHandle & Core Security",
  intro:
    "Modern Java replaces brittle classpath JAR soup, dangerous sun.misc.Unsafe memory hacks and obsolete SecurityManager complexity with strong JPMS module boundaries, custom jlink runtimes, type-safe off-heap MemorySegments and post-quantum Core Cryptography.",
  objectives: [
    "Design clean module-info.java declarations (requires transitive, exports, opens, uses/provides), resolve split-package traps and use Java 25 import module",
    "Bundle minimal self-contained JVMs with jdeps, jlink (and Java 24 JEP 493 linkable runtimes) and native installers with jpackage",
    "Allocate safe off-heap buffers and interop cleanly with Foreign Function & Memory (Java 22 JEP 454), distinguishing Unsafe deprecation & Vector API incubator status",
    "Manage OS child processes safely via ProcessBuilder/ProcessHandle and implement modern SHA-256/HMAC/KEM/KDF security without SecurityManager",
  ],
  fits:
    "Module 29 covered profiling and low-level memory layout; Module 30 masters packaging, off-heap interop and platform security cleanly right before Module 31's complete Java 8-27 evolution timeline.",
  before: ["m27-review", "m28-review"],
  beforeNotes: ["Remember Parent Delegation and cross-module --add-opens encapsulation from Modules 17 and 27."],
  ids: [
    "m30-jpms-modules",
    "m30-jlink-jpackage-jdeps",
    "m30-ffm-and-vector",
    "m30-process-and-security",
    "m30-review",
    "m30-interview",
  ],
  notes: [
    "Classpath vs Modulepath, strong encapsulation, module-info directives, ServiceLoader modularity, automatic/unnamed modules and Java 25 JEP 511.",
    "jdeps module discovery, custom slim runtimes with jlink (plus Java 24 JEP 493 without JMODs) and native packaging via jpackage.",
    "Java 22 JEP 454 FFM Arena/MemorySegment/MemoryLayout/Linker, sun.misc.Unsafe deprecation timeline and Vector API Incubator lifecycle.",
    "ProcessBuilder stream deadlock avoidance, ProcessHandle trees, MessageDigest/Mac/KEM/KDF/ML-KEM and SecurityManager removal (JEP 486).",
    "A recap, OffHeapArenaDigestApp mini project, ProcessBuilder deadlock & Unsafe crash cases and a 15-question quiz.",
    "Interview questions on JPMS benefits, exports vs opens, FFM vs Unsafe/JNI, Vector incubator status and ProcessBuilder pipe hangs.",
  ],
  aside: [
    "Distinguish finalized vs incubator APIs clearly!",
    "The **Foreign Function & Memory (FFM) API** finalized cleanly in **Java 22 (JEP 454)**. Meanwhile, the **Vector API** (`jdk.incubator.vector`) remains in **Incubator** status across Java 16–26+ pending Project Valhalla value types!",
  ],
  takeaways: [
    "Module 30 has four lessons, a review with mini project and quiz, and an interview page.",
    "Tested Module/ServiceLoader, FFM Arena, Process/Digest helpers compile into the Module 30 practice pack.",
  ],
  next: {
    id: "m30-jpms-modules",
    connection: "Start with JPMS module-info.java encapsulation, modulepath split-package checks and Java 25 module imports.",
  },
});

