// JavaScript course, Module 17 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m17-overview",
  module: 17,
  title: "Module 17: The this Keyword",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 17 demystifies `this` in JavaScript: the four call-site binding rules (default, implicit, explicit, `new`), `call()`, `apply()`, and `bind()`, lexical `this` in arrow functions, and how `this` is lost when passing methods as callbacks.",
  fits:
    "For regular functions, `this` is determined at the **call site**—not where the function was written. Arrow functions are the exception: they inherit `this` lexically from their enclosing scope.",
  objectives: [
    "Apply the four `this` binding rules and their precedence order (`new` > explicit > implicit > default)",
    "Set `this` explicitly with `call`, `apply`, and `bind` (including partial application)",
    "Explain why arrow functions ignore `call`/`apply`/`bind` and fix detached method callbacks",
  ],
  ids: [
    "m17-binding-rules",
    "m17-call-apply-bind",
    "m17-arrow-and-class",
    "m17-review",
    "m17-interview",
  ],
  notes: [
    "Default, implicit, explicit and new binding rules and precedence.",
    "call(), apply(), bind() and hard-binding patterns.",
    "Lexical this in arrow functions, class method this and losing this in callbacks.",
    "A recap, a BindingDetective mini project, a real-world case and a 15-question quiz.",
    "Interview questions on binding rules, call/apply/bind and arrow function this.",
  ],
  takeaways: [
    "Module 17 has three lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "Regular functions bind `this` at the call site; arrow functions inherit `this` lexically from where they are defined.",
  ],
  next: { id: "m17-binding-rules", connection: "Start with Lesson 66 to master the four this binding rules." },
});
