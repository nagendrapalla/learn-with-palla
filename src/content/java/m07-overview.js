// Java course, Module 7 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m07-overview",
  module: 7,
  title: "Module 7: Encapsulation, Inheritance, Polymorphism, Abstraction and Interfaces",
  subtitle: "Packages, access modifiers, extends/super, dynamic dispatch, interfaces, sealed types and composition",
  intro:
    "Module 6 taught single classes; Module 7 teaches how Java types protect their state and collaborate across clean hierarchies. You will master encapsulation, inheritance, runtime polymorphism, abstract classes, interfaces and modern sealed types.",
  objectives: [
    "Organize code into packages and enforce class invariants with private fields and defensive copies",
    "Extend classes with super and @Override, and distinguish overriding from static method hiding",
    "Explain runtime polymorphism (dynamic dispatch), Object contracts and pattern matching instanceof",
    "Design contracts with abstract classes, interfaces (including default/private methods) and sealed types",
    "Favor composition over brittle inheritance and avoid the fragile base class problem",
  ],
  fits:
    "Module 6 built individual classes; Module 7 connects types together into maintainable, extensible Core Java hierarchies.",
  before: ["m06-review"],
  beforeNotes: ["Ensure constructors, this and record syntax from Module 6 feel comfortable."],
  ids: [
    "m07-packages-encapsulation",
    "m07-inheritance-super",
    "m07-polymorphism-object",
    "m07-abstract-and-interfaces",
    "m07-sealed-and-composition",
    "m07-clean-hierarchies",
    "m07-review",
    "m07-interview",
  ],
  notes: [
    "Packages, imports, the four access levels, invariants and defensive copying.",
    "extends, single inheritance, super(...), @Override, hiding vs overriding and final.",
    "Object (toString, equals, hashCode), upcasting/downcasting, dynamic dispatch and pattern instanceof.",
    "Abstract classes vs interfaces, default/static/private interface methods and conflict resolution.",
    "Sealed classes/interfaces (Java 17+), pattern switch (Java 21+), composition and fragile base class.",
    "Designing clean Core Java type hierarchies, covariant returns and Liskov behavioral rules.",
    "A recap, ShapeRegistry mini project, fragile-base-class case and a 15-question quiz.",
    "Interview questions on access modifiers, dynamic dispatch, equals/hashCode, interfaces and sealed types.",
  ],
  aside: [
    "Default (package-private) vs protected",
    "When you write no access modifier on a class or member, Java gives it **package-private** visibility (visible only inside the same package)—NOT `public` and NOT `protected`!",
  ],
  takeaways: [
    "Module 7 has six lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Tested methods go into the Module 7 practice pack.",
  ],
  next: {
    id: "m07-packages-encapsulation",
    connection: "Start with packages, visibility boundaries and protecting internal state via encapsulation.",
  },
});

