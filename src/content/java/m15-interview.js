// Java course, Module 15, Interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m15-interview",
  module: 15,
  title: "Module 15 interview questions",
  about: "java.time immutability, Instant vs ZonedDateTime, DST gaps, Duration vs Period and Clock",
  basic: [
    a("Why did Java 8 replace `java.util.Date`, `Calendar` and `SimpleDateFormat` with `java.time`?", "basic", [
      "Legacy `Date`/`Calendar` were mutable, mixed 0-based months with `1900`-offset years, had weak timezone separation, and `SimpleDateFormat` was not thread-safe. `java.time` classes are immutable, thread-safe, 1-based (`1..12` / `Month`), and cleanly separate machine instants from human dates.",
    ]),
    a("What is the difference between `Instant` and `LocalDateTime`?", "basic", [
      "`Instant` represents a concrete moment on the UTC timeline (seconds + nanoseconds since `1970-01-01T00:00:00Z`). `LocalDateTime` stores only wall-clock calendar fields (`2025-07-01T09:00`) with **no time zone**, so it cannot tell when something happened globally until combined with a `ZoneId`.",
    ]),
    a("What is the difference between `Duration` and `Period`?", "basic", [
      "`Duration` measures physical time in exact seconds and nanoseconds (used with `Instant`, `LocalTime`, `ZonedDateTime`). `Period` measures human calendar amounts in years, months and days (used with `LocalDate` / `ZonedDateTime`).",
    ]),
    a("Why is `DateTimeFormatter` safe as a `static final` constant when `SimpleDateFormat` was not?", "basic", [
      "`DateTimeFormatter` is completely immutable and holds zero shared mutable state during formatting or parsing, whereas `SimpleDateFormat` mutated an internal `Calendar` field per call.",
    ]),
  ],
  intermediate: [
    a("What is the difference between `OffsetDateTime` and `ZonedDateTime`?", "intermediate", [
      "`OffsetDateTime` stores a date-time plus a fixed UTC offset (`+05:30`)—ideal for JSON/REST payloads and SQL `TIMESTAMP WITH TIME ZONE`. `ZonedDateTime` holds a full IANA `ZoneId` (`America/New_York`) with Daylight Saving Time transition rules—ideal for human calendars and recurring local meetings.",
    ]),
    a("Explain the trap when calling `Period.between(d1, d2).getDays()`.", "intermediate", [
      "`Period.between` breaks differences into years, months AND leftover days (`P1M4D`), so `.getDays()` returns `4`, NOT `35`! Use `ChronoUnit.DAYS.between(d1, d2)` whenever you want total elapsed calendar days.",
    ], code(`import java.time.*;\nimport java.time.temporal.ChronoUnit;\npublic class DaysSpan {\n    public static void main(String[] args) {\n        LocalDate a = LocalDate.of(2025, 1, 1), b = LocalDate.of(2025, 2, 5);\n        System.out.println(Period.between(a, b).getDays() + " vs " + ChronoUnit.DAYS.between(a, b));\n    }\n}`, "4 vs 35", { filename: "DaysSpan.java" })),
    a("How do `withZoneSameInstant` and `withZoneSameLocal` differ?", "intermediate", [
      "`withZoneSameInstant` translates the same physical moment to the target zone's clock time (`10:00 UTC` -> `15:30 IST`). `withZoneSameLocal` preserves `10:00` while changing the zone label (pointing to a completely different moment!).",
    ]),
    a("How do you make time-dependent code easy to unit test deterministically?", "intermediate", [
      "Inject `java.time.Clock` into constructors/methods and read `Instant.now(clock)` or `LocalDate.now(clock)`. Production passes `Clock.systemUTC()`; tests pass `Clock.fixed(fixedInstant, ZoneOffset.UTC)`.",
    ]),
    a("What is the difference between `yyyy` and `YYYY` in `DateTimeFormatter`?", "intermediate", [
      "`yyyy` is the standard calendar year; `YYYY` is the ISO week-based year, which shifts Dec 30, 2024 silently into `2025` because Monday Dec 30 belongs to ISO week 1 of 2025.",
    ]),
  ],
  advanced: [
    a("How do `Period.ofDays(1)` and `Duration.ofHours(24)` differ across a DST spring-forward transition?", "advanced", [
      "Adding `Period.ofDays(1)` to `09:00` keeps the wall-clock time at `09:00` the next day (spanning only 23 physical hours). Adding `Duration.ofHours(24)` adds 24 exact physical hours, moving local wall-clock time forward to `10:00`.",
    ]),
    a("How does `ZonedDateTime` handle missing times (gaps) vs duplicate times (overlaps) during DST?", "advanced", [
      "In a spring-forward gap (`02:30` skipped), `ZonedDateTime.of` pushes forward by the gap duration (`03:30`). In a fall-back overlap (`01:30` occurs twice), it defaults to the earlier offset and offers `withEarlierOffsetAtOverlap()` / `withLaterOffsetAtOverlap()` to pick explicitly.",
    ]),
    a("How do you bridge legacy `java.util.Date` and `java.sql.Date` / `Timestamp` cleanly?", "advanced", [
      "`java.util.Date` bridges via `date.toInstant()` / `Date.from(instant)`. For JDBC, never call `.toInstant()` on `java.sql.Date` (it throws `UnsupportedOperationException` because SQL `DATE` lacks a time); use `sqlDate.toLocalDate()` / `java.sql.Date.valueOf(localDate)` and `timestamp.toInstant()`.",
    ]),
  ],
  takeaways: [
    "Master `Instant` vs `LocalDateTime` vs `ZonedDateTime`, `Duration` vs `Period` vs `ChronoUnit`, DST behavior, and `Clock.fixed`.",
  ],
  next: {
    id: "m16-overview",
    label: "Next: Module 16 — Java I/O, NIO.2 and Serialization",
    connection: "Move from in-memory data and dates to streams, Path/Files, FileChannel, ByteBuffer and serialization security.",
  },
  references: [
    { title: "Java API Documentation — java.time & java.time.temporal", author: "Oracle", year: 2024, note: "Authoritative JSR-310 specification." },
  ],
});

