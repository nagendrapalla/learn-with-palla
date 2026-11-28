import { overview } from "./_kit.js";

export default overview({
  id: "m16-overview", module: 16,
  title: "Module 16: Functional Programming",
  subtitle: "Pure functions, map and filter, functools, itertools and choosing a style",
  intro: "Module 16 shows you the functional side of Python. By the end you can write pure functions that are easy to test, transform collections with map, filter, reduce, zip and the rest, cache results safely, build pipelines with itertools and operator, and decide when the functional style is the right one and when classes are.",
  objectives: ["Write pure functions and avoid changing arguments", "Use immutable values and build new ones instead of changing old ones", "Use map, filter, reduce, zip, enumerate, any and all", "Cache a pure function with lru_cache, and use cached_property and singledispatch", "Use itertools and operator to replace loops and lambdas", "Choose between a functional and an object-oriented design"],
  fits: "Modules 11 to 15 gave you the pieces: functions as values, closures, generators and decorators. This module puts them to use in a style of programming, and shows you the standard-library tools that support it.",
  before: ["m15-overview"], beforeNotes: ["Module 15 comes first. Decorators and generators appear throughout the functional toolbox."],
  ids: ["m16-functional-ideas", "m16-map-filter-reduce", "m16-functools-caching", "m16-itertools-operator", "m16-fp-vs-oop", "m16-review", "m16-interview"],
  notes: ["Pure functions, immutability and side effects at the edges.", "map, filter, reduce, zip, enumerate, any and all.", "partial, total_ordering, memoization, lru_cache, cache, cached_property and singledispatch.", "chain, islice, accumulate, groupby, combinations, itemgetter, attrgetter and composing functions.", "The same problem in two styles, and when to choose each.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module ask for a function and come with tests. Download the pack from a lesson, write your answers in exercises.py, and run python -m unittest -v."],
  takeaways: ["Module 16 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m16-functional-ideas", connection: "Start with the two ideas the whole style rests on." },
});
