// JavaScript course, Module 1 overview.
import { overview, note } from "./_kit.js";

export default overview({
  id: "m01-overview",
  module: 1,
  title: "Module 1: Introduction to JavaScript",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 1 answers the first questions about JavaScript: what it is, how engines like V8 execute it, how Node.js and browser environments differ, how strict mode works, and how to set up clean tooling.",
  objectives: [
    "Explain what JavaScript is, how ECMAScript/TC39 work, and what engines like V8 do",
    "Run scripts in Node.js (.mjs) and load ES modules in HTML",
    "Use strict mode, avoid ASI traps, and write clean, well-formatted JavaScript",
  ],
  fits:
    "This is the first module of the Beginner level, and it assumes no prior JavaScript experience. If you have not yet installed Node.js and run your first .mjs file, finish the setup page first and come back.",
  before: ["setup"],
  beforeNotes: ["Install Node.js 20+ and run hello.mjs. About 15 minutes."],
  ids: [
    "m01-what-is-javascript",
    "m01-node-and-browser",
    "m01-devtools-and-strict",
    "m01-syntax-and-errors",
    "m01-tooling",
    "m01-review",
    "m01-interview",
  ],
  notes: [
    "History, ECMAScript, TC39, engines (V8, SpiderMonkey, JSC) and where JS runs.",
    "Installing and running Node.js scripts, globalThis, module vs classic scripts.",
    "Browser DevTools, strict mode, semicolons, ASI rules and your first program.",
    "Statements, code blocks, comments, identifiers, naming conventions and common errors.",
    "ESLint, Prettier, VS Code setup and organising plain JavaScript files.",
    "A recap, a mini project, a real-world case and a 15-question quiz.",
    "Interview questions about JavaScript fundamentals and runtime environments, with answers.",
  ],
  aside: [
    "What you will not find here yet",
    "Variables (`let`, `const`), data types and operators are in Modules 3 and 4, and functions are in Module 8. Here we focus on how JavaScript runs and how to write and check your first scripts cleanly.",
  ],
  takeaways: [
    "Module 1 has five lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Each lesson includes runnable Node.js examples and six exercises with hints and solutions.",
    "You need Node.js 20+ installed and a practice folder. The setup page covers both.",
  ],
  next: { id: "m01-what-is-javascript", connection: "Start with Lesson 1 to see what JavaScript is, where it came from, and how engines execute it." },
});
