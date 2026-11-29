// JavaScript course, Module 13 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m13-overview",
  module: 13,
  title: "Module 13: Beginner JavaScript Projects",
  subtitle: "Eight standalone in-memory projects applying all Level 1 skills",
  intro:
    "Module 13 brings together everything from Modules 1–12 in eight focused, runnable Node.js projects—from a tip calculator and grade book to an expense tracker and word-count analyzer.",
  fits:
    "Building small complete programs from scratch—planning the data structures, writing pure functions, validating inputs, and formatting output—is what cements beginner syntax into real skill.",
  objectives: [
    "Combine variables, conditionals, loops, functions, arrays, objects, strings, and error handling",
    "Keep core logic in pure functions separate from `console.log` formatting",
    "Handle invalid inputs and edge cases gracefully",
  ],
  ids: [
    "m13-tip-calculator",
    "m13-guessing-game",
    "m13-grade-book",
    "m13-contact-manager",
    "m13-todo-list",
    "m13-expense-tracker",
    "m13-word-counter",
    "m13-rps",
  ],
  notes: [
    "Variables, operators, integer-cents rounding and string formatting.",
    "Loops, conditionals and deterministic/random number guessing.",
    "Arrays, objects and reduce for student statistics.",
    "CRUD operations on an array of objects with search and sort.",
    "In-memory to-do list with priorities and filtering.",
    "Grouping expenses by category and computing totals.",
    "String splitting, Map frequency counts and sorted word report.",
    "Functions, objects, random choices and win/loss/tie statistics.",
  ],
  takeaways: [
    "Plan your data shape first, write small pure functions, and test edge cases like empty arrays or negative numbers.",
  ],
  next: { id: "m13-tip-calculator", connection: "Start with Project 1: build an interactive tip and split calculator." },
});
