import { overview } from "./_kit.js";

export default overview({
  id: "m04-overview", module: 4,
  title: "Module 4: Conditional Statements and Loops",
  subtitle: "Making decisions and repeating work",
  intro: "Module 4 gives your programs the two abilities that turn a list of instructions into a real program: choosing between actions, and repeating them. By the end you can write code that decides and loops, and print patterns that prove you can trace both.",
  objectives: ["Choose between paths with if, elif, else and match", "Repeat work with for and while, and steer loops with break, continue and pass", "Count with range, and accumulate totals", "Nest loops to work through rows and columns", "Trace a program by hand"],
  fits: "Everything so far ran in order. Conditions and loops let a program react to its data and handle as much of it as there is.",
  before: ["m03-review"], beforeNotes: ["Comparisons and logical operators come first. Finish the Module 3 review if you have not."],
  ids: ["m04-if-elif-else", "m04-match-case", "m04-for-loops", "m04-while-loops", "m04-nested-loops", "m04-review", "m04-interview"],
  notes: ["if, elif, else, nesting and conditional expressions.", "match and case: patterns, guards and captures (Python 3.10+).", "for loops, range() and accumulating results.", "while, break, continue, pass, loop else and infinite loops.", "Nested loops and patterns made of text.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Python 3.10 or newer", "The match statement needs Python 3.10 or newer. Everything else in this module runs on 3.11 and up, which is what the course assumes."],
  takeaways: ["Module 4 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises with hints and solutions."],
  next: { id: "m04-if-elif-else", connection: "Start with the statement that lets code choose." },
});
