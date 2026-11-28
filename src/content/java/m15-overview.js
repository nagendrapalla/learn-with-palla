// Java course, Module 15 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m15-overview",
  module: 15,
  title: "Module 15: Java 8+ Date and Time API",
  subtitle: "Instant, LocalDate/Time, ZonedDateTime, DST transitions, Duration, Period, DateTimeFormatter and Clock",
  intro:
    "Legacy java.util.Date, Calendar and SimpleDateFormat were mutable, zero-month-indexed and non-thread-safe. Java 8 replaced them with java.time (JSR-310): immutable, clear, ISO-8601 types separating machine timestamps from human calendar dates and time zones.",
  objectives: [
    "Explain why legacy Date, Calendar and SimpleDateFormat caused subtle production bugs",
    "Choose properly between Instant, LocalDate, LocalTime, LocalDateTime, OffsetDateTime and ZonedDateTime",
    "Handle Daylight Saving Time gaps/overlaps and distinguish Duration from Period",
    "Format/parse safely with DateTimeFormatter, write deterministic tests with Clock and bridge legacy Date/SQL types",
  ],
  fits:
    "Module 15 brings immutable value semantics to time handling before Module 16 covers file metadata, I/O and NIO.2.",
  before: ["m14-review"],
  beforeNotes: ["Immutability from Module 8 means every plusDays() or withHour() call returns a new temporal object."],
  ids: [
    "m15-local-and-instant",
    "m15-zones-and-dst",
    "m15-duration-period-adjusters",
    "m15-formatting-clock-legacy",
    "m15-review",
    "m15-interview",
  ],
  notes: [
    "Legacy Date/Calendar pitfalls, ISO-8601 immutability, Instant, LocalDate, LocalTime and LocalDateTime.",
    "ZoneId vs ZoneOffset, ZonedDateTime vs OffsetDateTime and Daylight Saving Time gaps/overlaps.",
    "Duration vs Period, ChronoUnit.between and TemporalAdjusters.",
    "DateTimeFormatter, DateTimeParseException, testable Clock.fixed and java.util.Date/java.sql interop.",
    "A recap, MeetingScheduler mini project, SimpleDateFormat thread-safety case and a 15-question quiz.",
    "Interview questions on Instant vs LocalDateTime, DST gaps, Duration vs Period and Clock testing.",
  ],
  aside: [
    "LocalDateTime has NO time zone!",
    "`LocalDateTime` represents a wall-clock date + time (`2026-05-10T09:00`), NOT an exact instant on a timeline. Always convert to `Instant` or `ZonedDateTime` when storing UTC timestamps or cross-region schedules.",
  ],
  takeaways: [
    "Module 15 has four lessons, a review with mini project and quiz, and an interview-questions page.",
    "Tested helpers go into the Module 15 practice pack.",
  ],
  next: {
    id: "m15-local-and-instant",
    connection: "Start by contrasting legacy Date/SimpleDateFormat flaws with immutable Instant and Local* types.",
  },
});

