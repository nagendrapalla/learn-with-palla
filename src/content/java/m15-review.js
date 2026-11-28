// Java course, Module 15 review.
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m15-review",
  module: 15,
  title: "Module 15 review: java.time and global meeting converter",
  intro:
    "Check that you can choose Instant vs LocalDateTime vs ZonedDateTime vs OffsetDateTime, handle DST gaps, separate Duration from Period, format with DateTimeFormatter safely, and test with Clock.",
  objectives: [
    "Summarise all four lessons of Module 15 from memory",
    "Build MeetingConvertApp.java converting local meeting times across IANA time zones cleanly",
    "Explain why SimpleDateFormat broke silently under concurrent threads in Java web apps",
    "Score at least 12 out of 15 on the Module 15 assessment",
  ],
  ids: [
    "m15-local-and-instant",
    "m15-zones-and-dst",
    "m15-duration-period-adjusters",
    "m15-formatting-clock-legacy",
  ],
  notes: [
    "java.time types are immutable with 1-based months; Instant represents UTC timestamps while Local* hold wall-clock values.",
    "ZonedDateTime applies IANA ZoneId rules and handles DST gaps; OffsetDateTime carries fixed offsets; use withZoneSameInstant.",
    "Duration measures physical seconds/nanos, Period measures calendar Y/M/D, ChronoUnit.DAYS gives total days, TemporalAdjusters navigates calendars.",
    "DateTimeFormatter is thread-safe (use yyyy and MM!), Clock.fixed makes tests deterministic, and Date.from/toInstant bridges legacy Date.",
  ],
  project: {
    short: "Global Meeting Converter",
    block: {
      title: "MeetingConvertApp.java",
      goal: "Read a date-time (`2025-07-10 09:00`), source `ZoneId`, and target `ZoneId` from `Scanner`, validate with `DateTimeFormatter`, convert via `withZoneSameInstant`, and print both formatted times plus UTC `Instant`.",
      requirements: [
        "Parse `yyyy-MM-dd HH:mm` using a `static final DateTimeFormatter`",
        "Attach source `ZoneId` with `ZonedDateTime.of(localDt, srcZone)`",
        "Convert to target `ZoneId` via `.withZoneSameInstant(targetZone)`",
        "Handle `DateTimeException` / `DateTimeParseException` politely without crashing",
      ],
      steps: [
        "Declare `static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern(\"yyyy-MM-dd HH:mm\");`.",
        "Read local datetime, source zone, target zone from `Scanner`.",
        "Print formatted source time, target time, and UTC `Instant`.",
      ],
      starter: {
        filename: "MeetingConvertApp.java",
        code: `import java.time.*;\nimport java.time.format.DateTimeFormatter;\nimport java.util.Scanner;\n\npublic class MeetingConvertApp {\n    public static void main(String[] args) {\n        // TODO: parse yyyy-MM-dd HH:mm, source ZoneId, target ZoneId and print converted time\n    }\n}\n`,
      },
      stretch: [
        "Detect if the input landed in a DST spring-forward gap (`!zdt.toLocalDateTime().equals(parsed)`) and print a notice.",
        "Accept multiple target zones on line 3 separated by commas.",
      ],
      solution: {
        filename: "MeetingConvertApp.java",
        stdin: "2025-07-10 09:00\nAmerica/New_York\nAsia/Kolkata\n",
        output: "Source: 2025-07-10 09:00 (America/New_York)\nTarget: 2025-07-10 18:30 (Asia/Kolkata)\nUTC: 2025-07-10T13:00:00Z",
        code: `import java.time.*;\nimport java.time.format.DateTimeFormatter;\nimport java.util.Scanner;\n\npublic class MeetingConvertApp {\n    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");\n\n    public static void main(String[] args) {\n        try (Scanner in = new Scanner(System.in)) {\n            LocalDateTime ldt = LocalDateTime.parse(in.nextLine().trim(), FMT);\n            ZoneId src = ZoneId.of(in.nextLine().trim());\n            ZoneId dst = ZoneId.of(in.nextLine().trim());\n            ZonedDateTime zSrc = ZonedDateTime.of(ldt, src);\n            ZonedDateTime zDst = zSrc.withZoneSameInstant(dst);\n            System.out.println("Source: " + FMT.format(zSrc) + " (" + src + ")");\n            System.out.println("Target: " + FMT.format(zDst) + " (" + dst + ")");\n            System.out.println("UTC: " + zSrc.toInstant());\n        } catch (DateTimeException e) {\n            System.out.println("Invalid date/zone: " + e.getMessage());\n        }\n    }\n}`,
      },
      solutionNote:
        "Catching DateTimeException covers both DateTimeParseException (bad date format) and ZoneRulesException (bad ZoneId) uniformly.",
    },
  },
  real: {
    lead: "Storing a static SimpleDateFormat in Java servers was notorious for silently returning dates from a completely different request's timestamp.",
    helps: [
      t("Immutability eliminates concurrency bugs", "DateTimeFormatter holds no shared mutable Calendar buffer, so static final formatters scale across any number of threads safely."),
      t("Clear domain types eliminate 1900 / 0-month errors", "LocalDate.of(2025, 1, 1) never confuses January with index 0 or shifts years by 1900."),
    ],
    title: "Why SimpleDateFormat Javadoc explicitly warns 'Date formats are not synchronized'",
    text: "In pre-Java-8 codebases, developers frequently declared `private static final SimpleDateFormat SDF = new SimpleDateFormat(\"yyyy-MM-dd\")` to avoid re-creating expensive formatter objects. Because `SimpleDateFormat` mutates an internal `Calendar` field during `format()` and `parse()`, concurrent threads overwrote each other's intermediate month/year fields—causing sporadic corrupted dates or `NumberFormatException` under load. `java.time.format.DateTimeFormatter` is completely immutable and thread-safe by design.",
    takeaway: "Never use `SimpleDateFormat` or `java.util.Date` in new code—always reach for `DateTimeFormatter` and `java.time`.",
    tryIt: [
      "Verify `java.time.format.DateTimeFormatter.ISO_LOCAL_DATE.format(LocalDate.now())` in JShell.",
    ],
  },
  quiz: [
    q("concept", "Which `java.time` class represents a machine timestamp on the UTC timeline with nanosecond precision?", [
      "Instant",
      "LocalDateTime",
      "LocalDate",
      "Period",
    ], 0, "Instant captures exact epoch seconds + nanoseconds independent of local time zones."),
    q("concept", "Which statement about `LocalDateTime` is true?", [
      "It has no time zone or UTC offset, so it cannot uniquely identify a global instant on its own.",
      "It always stores UTC automatically.",
      "It accounts for Daylight Saving Time automatically.",
      "It is mutable like java.util.Calendar.",
    ], 0, "LocalDateTime is purely wall-clock date + time; attach a ZoneId via atZone() to pin an instant."),
    q("concept", "Which method converts a `ZonedDateTime` to another time zone while preserving the exact physical instant in time?", [
      "withZoneSameInstant(targetZone)",
      "withZoneSameLocal(targetZone)",
      "atOffset(offset)",
      "toLocalDateTime()",
    ], 0, "withZoneSameInstant shifts the clock to match the target zone at the exact same UTC moment."),
    q("concept", "Which type measures an amount of time in calendar **years, months and days**?", [
      "Period",
      "Duration",
      "Instant",
      "Clock",
    ], 0, "Period handles human calendar units (Y/M/D); Duration handles exact elapsed seconds and nanoseconds."),
    q("concept", "Which pattern letter represents calendar year vs ISO week-based year in `DateTimeFormatter`?", [
      "yyyy is calendar year; YYYY is week-based year",
      "YYYY is calendar year; yyyy is week-based year",
      "Both always produce identical output",
      "yy only is supported",
    ], 0, "Using YYYY instead of yyyy turns late-December days belonging to week 1 of next year into the wrong year!"),
    q("concept", "How do you write fast, deterministic unit tests for methods that check the current date/time?", [
      "Inject java.time.Clock and pass Clock.fixed(...) in tests",
      "Call Thread.sleep until midnight",
      "Mutate System.currentTimeMillis()",
      "Always call LocalDate.now() directly inside every helper",
    ], 0, "Passing Clock decouples code from wall-clock system time."),
    q("concept", "How do you convert a legacy `java.util.Date` into modern `java.time` cleanly?", [
      "date.toInstant() (and Date.from(instant) in reverse)",
      "Cast (Instant) date",
      "LocalDate.of(date.getYear(), date.getMonth(), date.getDay())",
      "There is no built-in conversion",
    ], 0, "Java 8 added .toInstant() and Date.from(Instant) on java.util.Date."),

    qs("You write `LocalDate d = LocalDate.of(2025, 4, 1); d.plusDays(10); System.out.println(d);`.",
      "What prints?", [
        "2025-04-01, because LocalDate is immutable and d.plusDays(10) return value was ignored.",
        "2025-04-11",
        "Compile error",
        "2025-04-10",
      ], 0, "Capture the returned object: d = d.plusDays(10);."),
    qs("You call `Duration.between(LocalDate.of(2025, 1, 1), LocalDate.of(2025, 1, 10))`.",
      "What happens at runtime?", [
        "Throws UnsupportedTemporalTypeException: Unsupported unit: Seconds because LocalDate has no time/seconds.",
        "Returns PT216H.",
        "Returns P9D.",
        "Fails at compile time.",
      ], 0, "Use ChronoUnit.DAYS.between(d1, d2) or Period.between(d1, d2) for LocalDate."),
    qs("You compute `Period.between(LocalDate.of(2025, 1, 1), LocalDate.of(2025, 3, 5)).getDays()` expecting `63` total days.",
      "What does `.getDays()` actually return?", [
        "4 (only the remaining days component of P2M4D; use ChronoUnit.DAYS.between for 63).",
        "63",
        "2",
        "64",
      ], 0, "Period stores years, months and days separately rather than total days."),
    qs("You parse `\"05/09/2025\"` using `DateTimeFormatter.ofPattern(\"dd/mm/yyyy\")` into a `LocalDate`.",
      "Why does this fail at runtime?", [
        "mm means minutes rather than month (uppercase MM is month), which LocalDate lacks.",
        "dd must be lowercase d.",
        "Slashes are forbidden in patterns.",
        "yyyy must be YYYY.",
      ], 0, "Always use uppercase MM for month of year."),
    qs("Clocks jump from `01:59` to `03:00` on spring-forward day, and code runs `beforeDst.plus(Duration.ofHours(24))` vs `beforeDst.plus(Period.ofDays(1))` starting from `09:00` the previous day.",
      "How do the resulting local clock times compare?", [
        "Period.ofDays(1) stays at 09:00 (23 physical hours); Duration.ofHours(24) lands at 10:00 (24 physical hours).",
        "Both land at 09:00.",
        "Both land at 10:00.",
        "Duration throws across DST.",
      ], 0, "Period preserves calendar wall-clock time across DST, whereas Duration adds exact physical hours."),

    q("advanced", "How does `ZonedDateTime` resolve an **overlap** during fall-back (when `01:30` happens twice)?", [
      "If constructed directly with LocalDateTime, ZonedDateTime picks the earlier offset (summer/EDT) by default—or withEarlierOffsetAtOverlap() / withLaterOffsetAtOverlap() selects explicitly.",
      "It always picks the later offset.",
      "It throws DateTimeException.",
      "It rounds to 02:00.",
    ], 0, "ZonedDateTime retains the earlier offset on ambiguities unless withLaterOffsetAtOverlap() is requested."),
    q("advanced", "Why does `java.sql.Date` inherit `java.util.Date` yet break `toInstant()` by throwing `UnsupportedOperationException`?", [
      "java.sql.Date represents only a SQL DATE (no time component), so calling legacy Date.toInstant() throws—call sqlDate.toLocalDate() directly instead!",
      "java.sql.Date does not extend java.util.Date.",
      "It works cleanly on Java 21.",
      "sqlDate.toInstant() returns Instant.EPOCH.",
    ], 0, "Use java.sql.Date.toLocalDate() and LocalDate -> java.sql.Date.valueOf(localDate)."),
    q("advanced", "When persisting an API timestamp with an explicit offset (e.g. `2026-05-01T14:00:00+05:30`) in JSON/databases without full TZDB zone name rules, which type models it best?", [
      "OffsetDateTime",
      "LocalDateTime",
      "ZonedDateTime",
      "LocalTime",
    ], 0, "OffsetDateTime captures ISO-8601 offset timestamps precisely without needing an IANA region ID."),
  ],
  takeaways: [
    "Choose `Instant`, `LocalDate/Time`, `OffsetDateTime`, `ZonedDateTime`, `Duration`/`Period`, `ChronoUnit` and `Clock` deliberately.",
  ],
  next: {
    id: "m15-interview",
    label: "Next: Module 15 interview questions",
    connection: "Practise explaining legacy Date flaws, LocalDateTime vs Instant, DST traps and Clock testing out loud.",
  },
  references: [
    { title: "JSR-310 / java.time & SimpleDateFormat Javadoc", author: "Oracle", year: 2024, note: "Thread-safety, immutability and DST transition semantics." },
  ],
});

