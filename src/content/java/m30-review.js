// Java course, Module 30 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m30-review",
  module: 30,
  title: "Module 30 review: JPMS and Advanced Core Java APIs",
  intro:
    "Check that you can write module-info.java cleanly, shrink runtimes with jdeps + jlink, allocate safe off-heap memory via FFM (distinguishing Vector API incubator status), spawn OS processes safely without deadlocks, and apply Core Crypto + SecurityManager history cleanly.",
  objectives: [
    "Summarise all four lessons of Module 30 from memory",
    "Build FfmDigestApp.java allocating UTF-8 bytes off-heap in Arena.ofConfined(), verifying SHA-256 and deterministic cleanup",
    "Explain why ProcessBuilder pipe deadlocks happen and why sun.misc.Unsafe / SecurityManager were deprecated/removed",
    "Score at least 12 out of 15 on the Module 30 assessment",
  ],
  ids: [
    "m30-jpms-modules",
    "m30-jlink-jpackage-jdeps",
    "m30-ffm-and-vector",
    "m30-process-and-security",
  ],
  notes: [
    "JPMS replaces fragile classpath with Reliable Configuration & Strong Encapsulation (exports != opens); split packages forbidden on modulepath; Java 25 JEP 511 adds import module.",
    "jdeps computes dependencies; jlink builds stripped runtimes (Java 24 JEP 493 works without JMODs); jpackage builds native OS installers.",
    "Java 22 JEP 454 finalized FFM (Arena, MemorySegment, Linker); Unsafe memory methods warn/deprecate for removal (471/498); Vector API stays Incubator.",
    "Drain Process pipes via redirectErrorStream(true) BEFORE waitFor(timeout); use MessageDigest.isEqual, KEM (21), KDF (25), ML-KEM (24); SecurityManager removed in Java 24.",
  ],
  project: {
    short: "FFM Off-Heap Memory Digest Verifier",
    block: {
      title: "FfmDigestApp.java",
      goal: "Store sensitive payload bytes inside an off-heap `Arena.ofConfined()` `MemorySegment`, hash them via `MessageDigest.getInstance(\"SHA-256\")` into `MemorySegment.asByteBuffer()`, zero (`seg.fill((byte) 0)`) the off-heap buffer cleanly before closing `Arena`, and confirm post-close temporal safety.",
      requirements: [
        "Allocate native memory cleanly inside `try (Arena arena = Arena.ofConfined())` (Java 22+)",
        "Stream into `MessageDigest.update(seg.asByteBuffer())` without duplicating `byte[]` on the Java heap",
        "Wipe sensitive native bytes via `seg.fill((byte) 0)` cleanly inside the block and verify `IllegalStateException` after close",
      ],
      steps: [
        "Allocate off-heap UTF-8 bytes inside `Arena.ofConfined()`.",
        "Zero-copy digest `seg.asByteBuffer()` with `SHA-256` and wipe segment via `seg.fill((byte) 0)`.",
        "Format digest via `HexFormat.of()` and confirm closed guard triggers.",
      ],
      starter: {
        filename: "FfmDigestApp.java",
        code: `import java.lang.foreign.*;\nimport java.security.MessageDigest;\n\npublic class FfmDigestApp {\n    public static void main(String[] args) throws Exception {\n        // TODO: digest confined off-heap MemorySegment without heap copy, wipe via fill(0), check closed guard\n    }\n}\n`,
      },
      stretch: [
        "Compute HKDF derived key directly with Java 25 `KDF.getInstance(\"HKDF-SHA256\")`.",
        "Time and verify multi-megabyte off-heap segment hashing cleanly.",
      ],
      solution: {
        since: "22",
        filename: "FfmDigestApp.java",
        output: "SHA256 len: 64\nAfter close guarded: true",
        code: `import java.lang.foreign.*;\nimport java.nio.charset.StandardCharsets;\nimport java.security.MessageDigest;\nimport java.util.HexFormat;\n\npublic class FfmDigestApp {\n    public static void main(String[] args) throws Exception {\n        MemorySegment saved;\n        String hex;\n        try (Arena arena = Arena.ofConfined()) {\n            byte[] src = "secret-offheap".getBytes(StandardCharsets.UTF_8);\n            MemorySegment seg = arena.allocate(src.length);\n            seg.copyFrom(MemorySegment.ofArray(src));\n            saved = seg;\n            MessageDigest md = MessageDigest.getInstance("SHA-256");\n            md.update(seg.asByteBuffer());\n            hex = HexFormat.of().formatHex(md.digest());\n            seg.fill((byte) 0); // zero native secrets before freeing!\n        }\n        boolean guarded = false;\n        try { saved.get(ValueLayout.JAVA_BYTE, 0); } catch (IllegalStateException e) { guarded = true; }\n        System.out.println("SHA256 len: " + hex.length());\n        System.out.println("After close guarded: " + guarded);\n    }\n}`,
      },
      solutionNote:
        "FFM lets security-sensitive buffers live purely off-heap (out of GC copies) and scrub cleanly via seg.fill((byte) 0) before deterministic free!",
    },
  },
  real: {
    lead: "Two silent traps hit senior Java infrastructure teams: ProcessBuilder processes hanging forever on stderr buffer exhaustion, and legacy sun.misc.Unsafe memory corruption breaking JDK upgrades.",
    helps: [
      t("Full stderr pipe deadlocks synchronous waitFor()", "Without draining or merging stdout/stderr streams continuously, OS pipe saturation blocks child processes infinitely cleanly while Java sits inside p.waitFor()."),
      t("FFM Arena replaces raw Unsafe pointers safely", "Every FFM read enforces byte bounds and deterministic close lifetime—turning silent C-heap segfaults into immediate safe exceptions."),
    ],
    title: "Why ProcessBuilder hangs on chatty CLI commands and why Unsafe is deprecated",
    text: "Launching `pdflatex` or `ffmpeg` via `ProcessBuilder` often passes tiny tests cleanly, then hangs indefinitely on larger files in production because `waitFor()` runs *before* reading `p.getErrorStream()`! Once the child prints 64 KB of stderr warnings, the kernel suspends the child until Java drains stderr—classic pipe deadlock. Fix it every time with `.redirectErrorStream(true)` and draining streams before `waitFor(timeout)`. Likewise, Java 22's **FFM (`JEP 454`)** eliminated the last valid excuse for calling raw `sun.misc.Unsafe.allocateMemory` (deprecated for removal by **JEP 471/498**).",
    takeaway: "Drain child process streams concurrently/merged before `waitFor(timeout)`, and migrate raw native buffers to FFM `Arena` + `MemorySegment`.",
    tryIt: [
      "Audit `ProcessBuilder` calls across CI scripts and apps—ensure streams always drain BEFORE `waitFor(timeout)`.",
    ],
  },
  quiz: [
    q("concept", "In `module-info.java`, how do `exports com.app.model;` and `opens com.app.model;` differ?", [
      "exports grants access strictly to public types/members at compile & runtime; opens grants runtime deep reflection (setAccessible) access onto non-public members.",
      "opens exports code at compile time automatically too.",
      "exports allows private reflection globally.",
      "They are aliases.",
    ], 0, "Strong encapsulation deliberately decouples public API visibility from deep reflection permissions."),
    q("concept", "When does module `A` need `requires transitive B;` instead of plain `requires B;`?", [
      "Whenever module A's exported public classes expose types from module B inside method parameters, return types or supertypes cleanly.",
      "Always for every dependency.",
      "Only for test modules.",
      "Only when B is an Unnamed module.",
    ], 0, "Transitive readability saves callers from having to repeat imports/requires cleanly (e.g. java.sql requires transitive java.logging)."),
    q("concept", "What happens when two distinct modules on `--module-path` both define classes inside package `com.shared.util`?", [
      "JPMS immediately rejects startup with ResolutionException / Split-Package error—reliable configuration catches duplicate package ambiguity before main() runs!",
      "First JAR on classpath wins silently.",
      "JVM merges both packages.",
      "It compiles cleanly with warnings.",
    ], 0, "Eliminating split packages ensures unambiguous package ownership across modules."),
    q("concept", "What does **Java 25 (JEP 511) `import module java.base;`** allow cleanly?", [
      "Importing all public top-level classes exported by a module cleanly in a single statement, even inside non-modular applications!",
      "Creating new modules dynamically inside strings.",
      "Automatically downloading missing modules from Maven.",
      "Replacing module-info.java completely.",
    ], 0, "Module import declarations pair smoothly with compact files or enterprise apps alike."),
    q("concept", "How did **Java 24 (JEP 493)** make building `jlink` custom runtimes lighter cleanly?", [
      "jlink can now link custom runtime images directly from the installed JDK runtime modules cleanly even when bulky standalone .jmod files are omitted!",
      "jlink stopped compressing runtimes.",
      "jlink deletes unused methods automatically inside classes.",
      "jlink replaces javac.",
    ], 0, "Omitting packaged JMODs slashes JDK distribution footprint significantly cleanly."),
    q("concept", "Which **Java 22 (JEP 454)** abstraction replaced manual `Unsafe.allocateMemory` / `freeMemory` cleanly with deterministic safety?", [
      "java.lang.foreign.Arena (AutoCloseable lifetime) + bounds-checked MemorySegment",
      "DirectByteBuffer.free()",
      "PhantomReference",
      "jdk.incubator.vector.IntVector",
    ], 0, "FFM gives spatial bounds checks + temporal close checks + deterministic deallocation."),
    q("concept", "What is the current lifecycle status of the **Vector API (`jdk.incubator.vector`)** across Java 16 through Java 26+?", [
      "Still in **Incubator** status (repeated incubator JEPs 338..508/529) awaiting Project Valhalla value types before finalizing!",
      "Finalized permanently in Java 21.",
      "Removed permanently in Java 23.",
      "Moved inside java.lang.",
    ], 0, "Be honest in interviews: FFM finalized in 22; Vector API awaits Valhalla in Incubator."),
    q("concept", "What happens to a `SecurityManager` check starting in **Java 24 (`JEP 486`)** (after Java 17 `JEP 411` deprecation)?", [
      "SecurityManager is permanently disabled (System.setSecurityManager throws UnsupportedOperationException) because sandboxing moved cleanly to containers/OS/module encapsulation.",
      "Enabled by default for every main method.",
      "Required for ProcessBuilder.",
      "Runs on Virtual Threads only.",
    ], 0, "Java 24 completed the permanent disablement of SecurityManager cleanly."),

    qs("A library creates `Arena arena = Arena.ofConfined(); MemorySegment seg = arena.allocate(64);` and hands `seg` to a background Virtual Thread.",
      "What exception happens when the background thread reads `seg`?", [
        "Throws WrongThreadException—switch to Arena.ofShared() whenever multiple threads access the same native segment!",
        "Returns zero silently.",
        "Segfaults the JVM.",
        "Works identically to heap byte[].",
      ], 0, "Confinement buys near-zero overhead single-thread guarantees; ofShared() handles concurrent sharing."),
    qs("Application launches a noisy CLI binary using `Process p = new ProcessBuilder(cmd).start(); int rc = p.waitFor(); String out = read(p.getInputStream());`.",
      "Why does that code hang forever whenever the CLI outputs ~100 KB to stdout or stderr?", [
        "Pipe buffer (~64 KB) fills up; child pauses trying to flush stdout/stderr while Java blocks infinitely in p.waitFor() waiting for the child to exit!",
        "ProcessBuilder requires synchronized blocks.",
        "Java 21 limits stdout to 1 KB.",
        "waitFor() cancels pipes immediately.",
      ], 0, "Merge stderr with redirectErrorStream(true) and drain p.getInputStream() BEFORE p.waitFor(timeout)!"),
    qs("Verification checks `Arrays.equals(expectedHmac, receivedHmac)` inside an auth server.",
      "Why do security audits flag that line cleanly in favor of **`MessageDigest.isEqual(...)`**?", [
        "Arrays.equals returns early at the first mismatch byte (leaking MAC bytes cleanly via timing attacks); MessageDigest.isEqual runs in constant time.",
        "Arrays.equals throws NullPointerException on 32-byte arrays.",
        "MessageDigest.isEqual decrypts AES keys.",
        "Arrays.equals sorts the bytes first.",
      ], 0, "Use MessageDigest.isEqual for all secret digest/MAC verification checks cleanly."),
    qs("Code tries calling `Linker.nativeLinker().downcallHandle(...)` at runtime on Java 22+ without extra JVM flags.",
      "Why does Java emit a restricted-method warning (or deny under native-access rules)?", [
        "Downcalls execute unmanaged arbitrary native machine code, requiring explicit --enable-native-access=<module|ALL-UNNAMED> operator opt-in cleanly!",
        "Linker is an Incubator class.",
        "Downcalls only work on Linux.",
        "Linker requires SecurityManager enabled.",
      ], 0, "Native access integrity requires explicit CLI grant --enable-native-access cleanly (and JNI too under JEP 472)."),

    q("advanced", "Compare Java 21 **KEM (`JEP 452`)**, Java 24 **ML-KEM (`JEP 496`)** and Java 25 **KDF (`JEP 510`)** cleanly.", [
      "KEM (Java 21) provides the asymmetric key-encapsulation framework; ML-KEM (Java 24) provides standardized quantum-resistant lattice KEM keys; KDF (Java 25 finalized) provides HKDF/key-derivation functions cleanly.",
      "ML-KEM deprecated KEM cleanly.",
      "KDF is strictly for JDBC passwords.",
      "All three remained incubator forever.",
    ], 0, "Together they deliver standard modern and post-quantum Pure Core Java cryptography."),
    q("advanced", "Why does `Unsafe.allocateMemory` + `putInt` warn in Java 24 (**JEP 498**) after deprecation in Java 23 (**JEP 471**)?", [
      "To urge libraries onto memory-safe VarHandle (on-heap atomics) and FFM Arena/MemorySegment (off-heap) before Unsafe memory-access methods are removed completely.",
      "Because off-heap memory cannot store ints.",
      "Because C2 disabled Unsafe.",
      "To force use of JNI C++ everywhere cleanly.",
    ], 0, "Modern libraries use VarHandle + FFM cleanly eliminating JVM-crashing Unsafe calls."),
    q("advanced", "When passing a user-supplied filename `docName` cleanly to `ProcessBuilder(\"cat\", docName)` vs `ProcessBuilder(\"sh\", \"-c\", \"cat \" + docName)`, why is the first form essential?", [
      "Direct argv arrays skip shell metacharacter expansion completely—input like \"a; rm -rf /\" acts harmlessly as a literal filename instead of OS command injection!",
      "sh -c does not exist on macOS.",
      "Direct ProcessBuilder encrypts stdin.",
      "First form runs faster only because of JIT.",
    ], 0, "Avoid shell wrappers (sh -c / cmd /c) cleanly whenever running external binaries."),
  ],
  takeaways: [
    "Embrace JPMS `module-info` + `jlink` + FFM `Arena`/`MemorySegment` + safe `ProcessBuilder` draining + Core Crypto (`MessageDigest.isEqual`, `KEM`, `KDF`, `ML-KEM`).",
  ],
  next: {
    id: "m30-interview",
    label: "Next: Module 30 interview questions",
    connection: "Review JPMS, jlink, FFM vs Unsafe/JNI, Vector Incubator and Process/Security interviews before Module 31 Java 8–27 Evolution!",
  },
  references: [
    { title: "JEPs 261, 282, 454, 471, 486, 493, 496, 510, 511", author: "OpenJDK", year: 2025, note: "JPMS, jlink, FFM API, Unsafe warnings, SecurityManager removal and modern cryptography." },
  ],
});

