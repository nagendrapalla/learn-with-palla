import { overview } from "./_kit.js";

export default overview({
  id: "m20-overview", module: 20,
  title: "Module 20: Testing and Debugging",
  subtitle: "Finding bugs, logging, unit tests, mocks, doctest and coverage",
  intro: "Module 20 is about trusting your code. By the end you can find bugs with a method and a debugger, record what a program does with logging, write automated tests with unittest, replace awkward dependencies with mocks, check documentation with doctest, read a coverage report, and recognise the common problems when they appear.",
  objectives: ["Debug with a method, with print, with assertions and with pdb", "Configure logging with levels, handlers and dictConfig", "Write unit tests with TestCase, assertions and fixtures", "Use Mock and patch, and write doctests", "Read a coverage report, and follow good testing habits", "Recognise common bugs, and measure speed with timeit and cProfile"],
  fits: "Every other module in this course told you what code does. This one shows how to prove it, and how to find out why when it does not. It is the difference between code that works on the day you wrote it and code that you can keep changing with confidence.",
  before: ["m19-overview"], beforeNotes: ["Module 19 comes first. The testing tools rely on classes, decorators and context managers."],
  ids: ["m20-debugging", "m20-logging-config", "m20-unittest", "m20-mocking-doctest", "m20-debug-issues", "m20-review", "m20-interview"],
  notes: ["A debugging method, tracebacks, print, assert and the pdb debugger.", "Loggers, handlers, formatters, levels and dictConfig.", "TestCase, assertions, fixtures, discovery and subTest.", "Mock, patch, doctest, coverage and testing habits.", "Common bugs and where they come from, timeit and cProfile.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module come with tests in the practice pack. Write your answers in exercises.py, and run python -m unittest -v. Two exercises ask you to write tests and doctests yourself, and the pack checks that your tests catch real bugs."],
  takeaways: ["Module 20 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m20-debugging", connection: "Start with a method for finding bugs, and the debugger that helps." },
});
