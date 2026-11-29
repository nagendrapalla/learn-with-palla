// JavaScript course, Module 19 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m19-overview",
  module: 19,
  title: "Module 19: Object-Oriented JavaScript (ES6 Classes)",
  subtitle: "What you will learn, in what order, and how to practise",
  intro:
    "Module 19 covers ES6+ `class` syntax: `constructor()`, instance fields, ES2022 `#private` fields and private methods, `static` members, inheritance with `extends` and `super`, class-expression mixins, and when factory functions beat classes.",
  fits:
    "ES6 classes give JavaScript's prototype system a clean, strict-mode-enforced syntax with true language-level `#private` encapsulation.",
  objectives: [
    "Declare classes with `constructor`, instance fields, getters/setters, and prototype methods",
    "Enforce true privacy with ES2022 `#private` fields/methods and share helpers with `static`",
    "Extend classes with `extends` and call `super(...)` before using `this`",
    "Compose behaviours with class-expression mixins and compare classes vs factory functions",
  ],
  ids: [
    "m19-class-basics",
    "m19-private-and-static",
    "m19-extends-and-super",
    "m19-mixins-and-factories",
    "m19-review",
    "m19-interview",
  ],
  notes: [
    "class declarations, constructor(), instance fields, getters and setters.",
    "#private fields, private methods, static fields and static methods.",
    "Extending classes, super() in constructors/methods, overriding and instanceof.",
    "Class expression mixins, composition and when factories beat classes.",
    "A recap, a BankAccount mini project, a real-world case and a 15-question quiz.",
    "Interview questions on class syntax, private fields, extends and super.",
  ],
  takeaways: [
    "Module 19 has four lessons, a review with a mini project and 15-question quiz, and an interview-questions page.",
    "`class` bodies run in strict mode, enforce `new`, and make prototype methods non-enumerable.",
  ],
  next: { id: "m19-class-basics", connection: "Start with Lesson 73 to master class declarations, constructors, and instance fields." },
});
