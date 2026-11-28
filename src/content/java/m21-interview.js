// Java course, Module 21, Level 2 Synthesis Interview Questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m21-interview",
  module: 21,
  title: "Module 21 interview questions — Level 2 synthesis",
  about: "Generics PECS, Collections contracts, Streams, java.time, NIO.2, Networking, JDBC and Reflection",
  basic: [
    a("Why does a generic `Repository<T, ID>` use `Predicate<? super T>` instead of `Predicate<T>` in its `query(...)` method?", "basic", [
      "Per **PECS** (Producer Extends, Consumer Super), `Predicate` *consumes* instances of `T`—so `Predicate<? super T>` lets callers reuse a `Predicate<Identifiable>` or `Predicate<Object>` across any subtype `Product` or `Customer` cleanly.",
    ]),
    a("Why shouldn't mutable objects have mutable fields inside `equals()`/`hashCode()` if used as `HashMap` or `HashSet` keys?", "basic", [
      "If a key's `hashCode()` changes *after* insertion into a `HashMap`/`HashSet`, it sits in the old bucket—subsequent `get(key)` or `contains(key)` looks up the new bucket and misses completely, creating an unreachable memory leak.",
    ]),
    a("Why is `Files.lines(path)` paired with `try-with-resources`, whereas `Files.readString(path)` is not?", "basic", [
      "`Files.readString(path)` reads the file completely and closes the handle before returning a `String`. `Files.lines(path)` returns a lazy `Stream<String>` holding an open OS file handle while lines iterate, requiring `try-with-resources` to prevent descriptor leaks.",
    ]),
  ],
  intermediate: [
    a("Compare choosing between `HttpClient.sendAsync(...)` + `CompletableFuture.allOf` vs Virtual Threads calling synchronous `HttpClient.send(...)`.", "intermediate", [
      "Both avoid wasting OS platform threads while waiting on HTTP sockets! `sendAsync()` excels when assembling non-blocking `CompletableFuture` transformations (`thenCompose`, `anyOf`, retries). Synchronous `send()` on Java 21 Virtual Threads excels when procedural `try/catch` readability matters.",
    ]),
    a("When building a dynamic SQL search endpoint in pure JDBC, which inputs use `?` placeholders and which require allowlists?", "intermediate", [
      "Runtime **values** (`WHERE user_id = ?`, `status = ?`, `LIMIT ?`) MUST bind via `PreparedStatement` `?` parameters. Structural SQL parts (`ORDER BY <col>`, `ASC`/`DESC`, table names) CANNOT be bound via `?` and MUST pass an immutable compile-time `Set` allowlist.",
    ]),
    a("Explain how `Instant`, `LocalDateTime`, `OffsetDateTime` and `ZonedDateTime` split responsibilities cleanly across persistence and UI.", "intermediate", [
      "Store UTC instants (`Instant`) or explicit offsets (`OffsetDateTime`) in logs/APIs/DBs, represent human wall-clock forms or recurring zoned meetings with `ZonedDateTime` (`ZoneId` handles DST gaps/overlaps), and reserve `LocalDate`/`LocalDateTime` only when time zone does not apply (birthdays, local wall-clock slots prior to zoning).",
    ], code(`import java.time.*;\npublic class ZoneBridge {\n    public static void main(String[] args) {\n        Instant now = Instant.parse("2026-06-01T12:00:00Z");\n        System.out.println(now.atZone(ZoneId.of("Asia/Kolkata")).toLocalTime());\n    }\n}`, "17:30", { filename: "ZoneBridge.java" })),
  ],
  advanced: [
    a("How do Java 17+ strong encapsulation (`--add-opens`), JEP 290/415 `ObjectInputFilter`, and Java 20 `URL` deprecations all strengthen default safety?", "advanced", [
      "Together they move Core Java toward secure-by-default contracts: deep cross-module reflection requires explicit operator opt-in; serialization requires `;!*` allowlists or JSON; `URI` parses endpoints cleanly in memory instead of triggering DNS in `URL.equals()`.",
    ]),
    a("Why does reflection call `InvocationTargetException`, JDBC throw `SQLException` chains, and `try-with-resources` collect `Suppressed` exceptions?", "advanced", [
      "All three protect diagnostic root causes from getting lost across abstraction boundaries: reflection distinguishes invocation errors from callee errors (`getCause()`), JDBC chains batch/driver diagnostics (`for (Throwable t : sqlEx)`), and `try-with-resources` keeps primary body exceptions intact while attaching `close()` errors (`getSuppressed()`).",
    ]),
  ],
  takeaways: [
    "You have completed Level 2: Intermediate Core Java Engineering across 11 modules and 8 full applications.",
  ],
  next: {
    id: "m22-overview",
    label: "Next: Level 3, Module 22 — Collections Framework Internals",
    connection: "Step into Level 3 Advanced Java by popping the hood on ArrayList, HashMap, TreeMap and ConcurrentHashMap internals.",
  },
  references: [
    { title: "Core Java API & OpenJDK JEPs", author: "Oracle & OpenJDK", year: 2025, note: "Generics, Streams, JSR-310, NIO.2, HttpClient, JDBC and Strong Encapsulation." },
  ],
});

