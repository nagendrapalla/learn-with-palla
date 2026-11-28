import { overview } from "./_kit.js";

export default overview({
  id: "m12-overview", module: 12,
  title: "Module 12: Object-Oriented Programming",
  subtitle: "Classes, special methods, inheritance, polymorphism and composition",
  intro: "Module 12 teaches you to design your own kinds of object. By the end you can write classes that hold data and behave like built-in types, guard their internals with properties, build one class on another, treat different objects alike, and decide when to inherit and when to compose.",
  objectives: ["Define classes, create objects and write __init__ and methods", "Use class variables, class methods and static methods", "Make objects print, compare and calculate with special methods", "Protect data with conventions and properties", "Use inheritance, super(), polymorphism and abstract classes", "Read the MRO, and choose between inheritance and composition"],
  fits: "Until now your programs were made of functions and built-in types. Real programs describe things with their own names and rules, such as accounts, orders and shapes, and classes are how Python lets you say that. Almost everything in Levels 2 and 3 is built from them.",
  before: ["m11-overview"], beforeNotes: ["Module 11 comes first. Closures, *args and the way functions are values all return in this module."],
  ids: ["m12-classes-objects", "m12-class-members", "m12-special-methods", "m12-encapsulation", "m12-inheritance", "m12-polymorphism-abc", "m12-mro", "m12-composition", "m12-review", "m12-interview"],
  notes: ["Classes and objects, __init__, self and instance variables.", "Class variables, class methods and static methods.", "__repr__, __str__, __eq__, operators and container methods.", "Underscore conventions, properties, getters and setters.", "Subclasses, overriding, super(), isinstance and issubclass.", "Polymorphism, duck typing and abstract base classes.", "Multiple inheritance, the MRO, cooperative super() and mixins.", "Has-a and is-a, delegation, and swapping parts.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module ask for a class and come with tests. Download the pack from a lesson, write your answers in exercises.py, and run python -m unittest -v."],
  takeaways: ["Module 12 has eight lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m12-classes-objects", connection: "Start with the basics: what a class is, and how to make objects from it." },
});
