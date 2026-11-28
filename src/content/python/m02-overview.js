import { overview } from "./_kit.js";

export default overview({
  id: "m02-overview", module: 2,
  title: "Module 2: Variables and Data Types",
  subtitle: "Names, the built-in types, conversion and mutability",
  intro: "Module 2 is about the things programs are made of: values, and the names that point at them. By the end you will know the basic types, how to convert between them, and why two names can sometimes share one object.",
  objectives: ["Create, update and name variables well", "Tell int, float, complex, bool, str and None apart, and use each", "Convert values between types, and read from the keyboard as a number", "Explain mutable and immutable objects, and identity", "Predict what happens when two names share one object"],
  fits: "This module builds directly on Module 1: you can already run a file and print. Now you learn to remember things in it.",
  before: ["m01-review"], beforeNotes: ["Finish Module 1 first if you have not. Its review and interview pages are worth a pass."],
  ids: ["m02-variables", "m02-numbers", "m02-bool-text-none", "m02-types-and-conversion", "m02-mutability-and-identity", "m02-review", "m02-interview"],
  notes: ["Assignment, dynamic typing, naming and constants.", "int, float and complex, and why 0.1 + 0.2 is not exactly 0.3.", "bool and truthiness, text with quotes and escapes, and None.", "type(), isinstance(), implicit and explicit conversion.", "Mutable and immutable objects, identity, id() and is.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["A note on lists", "Lists, tuples, sets and dictionaries get their own module (Module 5). Where this module needs a list to show an idea, it uses the simplest possible one and tells you so."],
  takeaways: ["Module 2 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Each lesson ends with six exercises with hints and solutions.", "You need only what Module 1 gave you."],
  next: { id: "m02-variables", connection: "Start with the idea that everything else rests on: a name for a value." },
});
