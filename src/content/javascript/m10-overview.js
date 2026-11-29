// JavaScript course, Module 10 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m10-overview",
  module: 10,
  title: "Module 10: Objects Fundamentals",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 10 covers JavaScript objects in detail: object literals and computed keys, dot vs bracket notation, `Object.keys`/`values`/`entries`, spread and `Object.assign`, object destructuring, property descriptors, getters/setters, and JSON serialization.",
  fits:
    "Almost every structured value in JavaScript—configs, records, API responses, and DOM options—is an object. Mastering destructuring, spread, and property descriptors prepares you for prototypes and classes in Level 2.",
  objectives: [
    "Create objects with shorthand properties, computed keys (`[key]: val`), and methods",
    "Enumerate own properties safely with `Object.keys`, `Object.values`, `Object.entries`, and `Object.hasOwn`",
    "Destructure objects with aliases, defaults, and nested patterns",
    "Inspect property descriptors (`writable`, `enumerable`, `configurable`) and write getters/setters",
  ],
  ids: [
    "m10-literals-and-access",
    "m10-enumeration-and-spread",
    "m10-destructuring",
    "m10-descriptors-and-accessors",
    "m10-json",
    "m10-review",
    "m10-interview",
  ],
  notes: [
    "Shorthand, computed keys, dot vs bracket notation and delete.",
    "Object.keys/values/entries, Object.fromEntries, spread and Object.assign.",
    "Object destructuring, renaming, defaults, nested patterns and parameter destructuring.",
    "Property descriptors, Object.defineProperty, getters and setters.",
    "JSON.stringify/parse, replacer/reviver, circular references and toJSON.",
    "A recap, a ContactBook mini project, a real-world case and a 15-question quiz.",
    "Interview questions on object access, destructuring, descriptors and JSON.",
  ],
  takeaways: [
    "Module 10 has five lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Use `Object.entries` + `Object.fromEntries` to transform objects cleanly without mutating.",
  ],
  next: { id: "m10-literals-and-access", connection: "Start with Lesson 36 to master object literals, computed keys, and dot vs bracket access." },
});
