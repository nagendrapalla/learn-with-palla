// Java course, Module 10 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m10-overview",
  module: 10,
  title: "Module 10: Beginner Java Projects",
  subtitle: "Eight standalone console applications bringing together all of Level 1",
  intro:
    "Level 1 wraps up with eight complete Core Java console applications. Every project combines variables, loops, arrays, classes/records, encapsulation, String/BigDecimal utilities and exception handling with zero external dependencies.",
  objectives: [
    "Plan program inputs, state, failure cases and helper methods before writing code",
    "Combine loops, arrays, classes/records, enums, BigDecimal and try/catch cleanly",
    "Build deterministic, testable Core Java console applications driven by Scanner",
    "Extend finished programs cleanly without breaking existing invariants",
  ],
  fits:
    "Module 10 introduces no new syntax—its purpose is turning Modules 1 through 9 into muscle memory across eight real standalone programs before you step into Level 2.",
  before: ["m09-review"],
  beforeNotes: ["Finish Module 9 first so you handle invalid user input and AutoCloseable resources cleanly."],
  ids: [
    "m10-calculator",
    "m10-guessing-game",
    "m10-student-manager",
    "m10-contact-book",
    "m10-todo-list",
    "m10-expense-tracker",
    "m10-quiz-app",
    "m10-bank-account",
    "m10-interview",
  ],
  notes: [
    "Safe CLI calculator: parsing, switch expressions, division-by-zero and NumberFormatException.",
    "Number guessing and scoring game: Random, bounds validation and best-score tracking.",
    "Student record and grade manager: fixed-array storage, records, averages and searching.",
    "Console contact book: encapsulation, case-insensitive prefix search and duplicate checks.",
    "To-do task manager: enum TaskStatus, state transitions and filtered listings.",
    "Personal expense tracker: BigDecimal currency math, categories and summary totals.",
    "Text-based quiz engine: immutable Question records, scoring and immediate explanations.",
    "Simple bank account simulator: custom InsufficientFundsException, deposit/withdraw invariants and audit log.",
    "Level 1 synthesis interview questions comparing design, OOP, Strings and exceptions.",
  ],
  aside: [
    "How to tackle each project",
    "Read the plan and checked sample run first, write your own version in a local `.java` file, and test every invalid input path before comparing with the sample solution.",
  ],
  takeaways: [
    "Module 10 has eight projects and a Level 1 synthesis interview page.",
    "Every sample solution is compiled and verified against its sample `stdin` input.",
  ],
  next: {
    id: "m10-calculator",
    connection: "Start with Project 1: a safe CLI calculator that handles bad syntax and division by zero cleanly.",
  },
});

