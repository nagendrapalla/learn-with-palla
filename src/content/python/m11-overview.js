import { overview } from "./_kit.js";

export default overview({
  id: "m11-overview", module: 11,
  title: "Module 11: Advanced Functions",
  subtitle: "Flexible parameters, scope, closures and functions as values",
  intro: "Module 11 takes the functions you wrote in Level 1 and makes them flexible. By the end you can accept any number of arguments, control how each parameter may be passed, explain exactly where a name is found, build functions that remember things, and treat functions as values that you pass around and combine.",
  objectives: ["Collect and forward arguments with *args and **kwargs", "Use keyword-only and positional-only parameters, and read a signature", "Apply the LEGB rule, global and nonlocal", "Build closures and function factories", "Pass, return, compose and partially apply functions", "Write recursive functions for nested data and know their limits"],
  fits: "Level 1 gave you working functions. Level 2 is about writing functions that other people can use well, and the ideas in this module are the foundation for the rest: classes, decorators, generators and testing all depend on them.",
  before: ["m10-overview"], beforeNotes: ["Level 1 comes first. You need functions, collections and exceptions to be comfortable."],
  ids: ["m11-args-kwargs", "m11-parameter-kinds", "m11-scope", "m11-closures", "m11-higher-order", "m11-recursion", "m11-review", "m11-interview"],
  notes: ["Collect extra arguments with *args and **kwargs, and forward them to another call.", "Keyword-only and positional-only parameters, the order of a signature, and annotations.", "Where a name lives: LEGB, global and nonlocal.", "Nested functions, closures, function factories and the late-binding trap.", "Functions as values: higher-order functions, lambdas, composition and partial.", "Recursion on nested data, divide and conquer, repeated work and the limit.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most lessons have exercises with tests. Download the module’s practice pack from a lesson, write your answers in exercises.py, and run python -m unittest -v to see which tests pass."],
  takeaways: ["Module 11 has six lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m11-args-kwargs", connection: "Start with the two small symbols that let a function accept any arguments." },
});
