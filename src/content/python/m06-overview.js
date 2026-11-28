import { overview } from "./_kit.js";

export default overview({
  id: "m06-overview", module: 6,
  title: "Module 6: Functions Fundamentals",
  subtitle: "Defining, calling and documenting your own functions",
  intro: "Module 6 teaches you to package code into functions: named, reusable and testable. By the end you can write a function that takes values in, gives a result back, keeps its working to itself, and explains itself with a docstring.",
  objectives: ["Define and call functions with parameters and return values", "Pass arguments by position, by name and with defaults, and avoid the mutable default trap", "Return several values and understand local and global names", "Use lambdas and built-in functions, and write docstrings", "Write a simple recursive function"],
  fits: "Until now every program has been one long script. Functions are how a program gets organised into parts that can be understood and tested one at a time.",
  before: ["m05-review"], beforeNotes: ["Collections come first. You will pass lists and dictionaries into functions constantly."],
  ids: ["m06-defining-functions", "m06-arguments", "m06-return-and-scope", "m06-lambdas-builtins", "m06-recursion", "m06-review", "m06-interview"],
  notes: ["def, calling, parameters and return.", "Positional, keyword and default arguments, and the mutable default trap.", "Returning several values, local and global names.", "Lambdas, built-in functions and docstrings.", "Recursion: base cases, tracing and limits.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs from here on", "Many exercises in this module ask for a function and come with tests. Download the module’s practice pack from the lesson, write your answer in exercises.py, and run python -m unittest -v to see which tests pass."],
  takeaways: ["Module 6 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and several come with tests in the practice pack."],
  next: { id: "m06-defining-functions", connection: "Start with the basics: what a function is, and how to write one." },
});
