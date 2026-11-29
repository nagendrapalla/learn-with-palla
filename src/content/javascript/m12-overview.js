// JavaScript course, Module 12 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m12-overview",
  module: 12,
  title: "Module 12: JavaScript Error Handling",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 12 covers JavaScript error handling: built-in error types (`SyntaxError`, `TypeError`, `ReferenceError`, `RangeError`), `try`/`catch`/`finally` control flow, re-throwing, `Error.cause`, and custom error classes.",
  fits:
    "Good error handling turns mysterious crashes into actionable messages—and prevents `finally` return traps or swallowed exceptions from hiding real bugs.",
  objectives: [
    "Distinguish `TypeError`, `ReferenceError`, `RangeError`, `SyntaxError`, and `URIError`",
    "Use `try`/`catch`/`finally` cleanly and avoid returning inside `finally`",
    "Create custom error classes extending `Error` with `.name` and ES2022 `{ cause }`",
  ],
  ids: [
    "m12-error-types",
    "m12-try-catch-finally",
    "m12-custom-errors",
    "m12-review",
    "m12-interview",
  ],
  notes: [
    "SyntaxError, TypeError, ReferenceError, RangeError, URIError and Error properties.",
    "try/catch/finally, return-in-finally trap, re-throwing and propagation.",
    "Extending Error, Error.cause chaining, fail-fast vs fail-safe patterns.",
    "A recap, a SafeParser mini project, a real-world case and a 15-question quiz.",
    "Interview questions on error types, try/catch/finally and custom error classes.",
  ],
  takeaways: [
    "Module 12 has three lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Always throw `Error` instances (not strings), preserve `cause` when wrapping errors, and never `return` inside `finally`.",
  ],
  next: { id: "m12-error-types", connection: "Start with Lesson 45 to learn JavaScript's built-in Error types and properties." },
});
