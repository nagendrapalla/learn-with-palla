// JavaScript course, Module 5 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m05-overview",
  module: 5,
  title: "Module 5: Type Conversion and Type Coercion",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 5 demystifies JavaScript type conversion: explicit conversion with `Number()`, `String()`, `Boolean()`, `parseInt()`, and `parseFloat()`, implicit coercion rules (`ToPrimitive`, `[Symbol.toPrimitive]`, `+`, `==`), and defensive JSON/conversion patterns.",
  fits:
    "Implicit coercion is one of JavaScript's most misunderstood areas. Once you know the three conversion targets—string, number, and boolean—every quirk becomes predictable.",
  objectives: [
    "Convert values explicitly with `Number()`, `String()`, `Boolean()`, `parseInt(str, 10)`, and `parseFloat()`",
    "Explain how `ToPrimitive`, `valueOf`, `toString`, and `[Symbol.toPrimitive]` drive implicit coercion",
    "Avoid `+` and `==` coercion traps with defensive patterns and `JSON.stringify`/`JSON.parse`",
  ],
  ids: [
    "m05-explicit-conversion",
    "m05-implicit-coercion",
    "m05-json-and-defensive",
    "m05-review",
    "m05-interview",
  ],
  notes: [
    "Number(), String(), Boolean(), parseInt() with radix 10, parseFloat() and edge cases.",
    "Abstract equality ==, + coercion, ToPrimitive and [Symbol.toPrimitive].",
    "JSON.stringify/parse, serialization gotchas and type-safe conversion idioms.",
    "A recap, a SafeConvert mini project, a real-world case and a 15-question quiz.",
    "Interview questions on type coercion, ToPrimitive and conversion pitfalls.",
  ],
  takeaways: [
    "Module 5 has three lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Convert explicitly at system boundaries and always pass radix `10` to `parseInt(str, 10)`.",
  ],
  next: { id: "m05-explicit-conversion", connection: "Start with Lesson 18 to master explicit conversion functions and their edge cases." },
});
