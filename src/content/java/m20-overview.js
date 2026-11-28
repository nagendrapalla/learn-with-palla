// Java course, Module 20 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m20-overview",
  module: 20,
  title: "Module 20: Debugging, Logging and Plain-Java Testing",
  subtitle: "Stack traces, assertions (-ea), jdb, java.util.logging, System.Logger and dependency-free testing",
  intro:
    "Reliable Core Java engineering means knowing how to read chained exceptions and debug with jdb, emit structured logs through java.util.logging or System.Logger (JEP 264) without concatenation waste, and verify code deterministically using plain Core Java without extra build frameworks.",
  objectives: [
    "Read multi-layer 'Caused by:' stack traces down to the true root exception and use assert / -ea cleanly",
    "Set breakpoints, inspect locals and step through code with the JDK jdb debugger",
    "Emit lazy-formatted logs via java.util.logging and Java 9 System.Logger without string allocation when disabled",
    "Structure Pure Core Java test harnesses using interfaces, Clock.fixed, fakes and clear assertions",
  ],
  fits:
    "Module 20 closes out the teaching lessons of Level 2 by giving you the diagnostic and testing discipline needed to build all eight projects in Module 21 reliably.",
  before: ["m15-review", "m17-review"],
  beforeNotes: ["Remember Clock.fixed testing from Module 15 and runtime reflection from Module 17."],
  ids: [
    "m20-debugging-assertions-jdb",
    "m20-jul-and-system-logger",
    "m20-plain-java-testing",
    "m20-review",
    "m20-interview",
  ],
  notes: [
    "Reading stack traces bottom-up, suppressed vs cause chains, Java assert (-ea) invariants and jdb workflow.",
    "java.util.logging levels/handlers vs Java 9 System.Logger (JEP 264) SPI and Supplier lazy logging.",
    "Test doubles (fakes/stubs via interfaces), Clock injection and writing clear plain-Java test harnesses.",
    "A recap, MiniAssertRunner project, broken logging performance case and a 15-question quiz.",
    "Interview questions on assert vs if-throw, Caused by chains, System.Logger and testability.",
  ],
  aside: [
    "assert is OFF by default!",
    "Never validate public API arguments or user input with Java `assert`: `assert` statements are skipped completely unless the JVM runs with `-ea` (enable assertions). Use explicit `if (...) throw new IllegalArgumentException(...)` for runtime validation!",
  ],
  takeaways: [
    "Module 20 has three lessons, a review with mini project and quiz, and an interview page.",
    "Tested diagnostic and assertion helpers compile into the Module 20 practice pack.",
  ],
  next: {
    id: "m20-debugging-assertions-jdb",
    connection: "Start with stack trace forensics, assert vs validation checks and the jdb debugger.",
  },
});

