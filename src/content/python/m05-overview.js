import { overview } from "./_kit.js";

export default overview({
  id: "m05-overview", module: 5,
  title: "Module 5: Python Data Structures",
  subtitle: "Strings, lists, tuples, sets and dictionaries",
  intro: "Module 5 is the longest of the Beginner level, and the one that most changes what you can build. By the end you will handle text properly, and you will know the four collections, what each is for, and how to choose between them.",
  objectives: ["Slice, search, clean and format text", "Build, change, sort and nest lists, and write simple comprehensions", "Use tuples for fixed groups, and unpack them", "Use sets for membership and for combining groups", "Use dictionaries to look things up, count and store records, and choose the right collection"],
  fits: "You have values, names, decisions and loops. Collections are how a program holds many values at once, which is almost every real program.",
  before: ["m04-review"], beforeNotes: ["Loops come first, since you will use them with every collection."],
  ids: ["m05-text-indexing", "m05-text-methods", "m05-formatting", "m05-lists-basics", "m05-lists-methods", "m05-lists-nested", "m05-tuples", "m05-sets", "m05-set-operations", "m05-dict-basics", "m05-dict-tools", "m05-review", "m05-interview"],
  notes: ["Strings as sequences: indexing, slicing, immutability.", "String methods: case, trimming, searching, replacing, splitting and joining.", "f-strings and format specifiers.", "Lists: creating, indexing, slicing, updating and looping.", "Adding, removing and sorting list items.", "Nested lists and list comprehensions.", "Tuples: packing, unpacking and when to use them.", "Sets: no duplicates, no order, fast membership.", "Union, intersection, difference and frozen sets.", "Dictionaries: keys, values, get, counting.", "Dictionary methods, nesting, mutability and choosing a collection.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Take your time", "This is the largest module so far, with eleven lessons. Do a few a day, and run the exercises. The ideas repeat from one collection to the next, so each one gets easier."],
  takeaways: ["Module 5 has eleven lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises with hints and solutions."],
  next: { id: "m05-text-indexing", connection: "Start with the collection you already know: text, which turns out to be a sequence." },
});
