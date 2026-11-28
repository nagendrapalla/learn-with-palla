import { overview } from "./_kit.js";

export default overview({
  id: "m13-overview", module: 13,
  title: "Module 13: Advanced Collections and Comprehensions",
  subtitle: "Comprehensions, unpacking, copying, hashing and the collections module",
  intro: "Module 13 deepens the collections you met in Level 1. By the end you can build and take apart collections in a single line, know exactly what a copy shares, explain why only some objects can be keys, and pick the right container from the collections module for a job.",
  objectives: ["Write list, dictionary and set comprehensions with filters and nesting", "Unpack iterables, with a starred name for the rest", "Tell shallow copies from deep copies, and avoid the repeated-row trap", "Explain hashing and which objects are hashable", "Use Counter, defaultdict, namedtuple, deque, OrderedDict and ChainMap", "Choose a collection by what you do with it"],
  fits: "Lists, tuples, sets and dictionaries do most of the work in a Python program, and nearly every program slows down or breaks in some way because of how they are used. This module teaches the habits that make them fast, short and safe.",
  before: ["m12-overview"], beforeNotes: ["Module 12 comes first. Hashing and equality return from the lesson on special methods."],
  ids: ["m13-comprehensions", "m13-unpacking", "m13-copying", "m13-hashing", "m13-counter-defaultdict-namedtuple", "m13-deque-chainmap", "m13-review", "m13-interview"],
  notes: ["List, dictionary and set comprehensions, filters, nesting and their limits.", "Iterable and extended unpacking, nested unpacking and swapping.", "References, shallow and deep copies, and the repeated-row trap.", "What a hash is, and which objects are hashable.", "Counter, defaultdict and namedtuple.", "deque, OrderedDict, ChainMap, and choosing a collection.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module ask for a function and come with tests. Download the pack from a lesson, write your answers in exercises.py, and run python -m unittest -v."],
  takeaways: ["Module 13 has six lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m13-comprehensions", connection: "Start with the compact way to build a collection from another." },
});
