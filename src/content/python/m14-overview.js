import { overview } from "./_kit.js";

export default overview({
  id: "m14-overview", module: 14,
  title: "Module 14: Iterators and Generators",
  subtitle: "The iterator protocol, generators, lazy pipelines and two-way generators",
  intro: "Module 14 explains what really happens in a for loop, and then shows you the easiest way to write your own sources of values: generators. By the end you can write iterators and generators, chain them into memory-friendly pipelines, work with endless streams, and send values and errors into a running generator.",
  objectives: ["Explain iterables, iterators, iter() and next()", "Write an iterator class with __iter__ and __next__", "Write generator functions and expressions with yield and yield from", "Build lazy pipelines and infinite generators", "Use send(), throw() and close(), and read a generator’s state", "Choose between a list, an iterator class and a generator"],
  fits: "Every for loop, comprehension, zip and file read in Python uses the iterator protocol. Understanding it turns many odd behaviours, such as a map that is empty the second time, into things you can predict, and lets you process data far larger than memory.",
  before: ["m13-overview"], beforeNotes: ["Module 13 comes first. Comprehensions and generator expressions are close cousins."],
  ids: ["m14-iterables-iterators", "m14-custom-iterators", "m14-generators", "m14-lazy-pipelines", "m14-generator-methods", "m14-review", "m14-interview"],
  notes: ["Iterables, iterators, iter(), next() and StopIteration.", "Iterator classes, iterables that can be looped over again, and infinite iterators.", "Generator functions, yield, yield from and generator expressions.", "Lazy evaluation, infinite generators and pipelines of small steps.", "send(), throw(), close(), generator state, and iterators compared with generators.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module ask for a function or a class and come with tests. Download the pack from a lesson, write your answers in exercises.py, and run python -m unittest -v."],
  takeaways: ["Module 14 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m14-iterables-iterators", connection: "Start by taking a for loop apart." },
});
