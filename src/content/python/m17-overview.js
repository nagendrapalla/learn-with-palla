import { overview } from "./_kit.js";

export default overview({
  id: "m17-overview", module: 17,
  title: "Module 17: Advanced Exception Handling",
  subtitle: "The hierarchy, custom errors, chaining, tracebacks, groups and good habits",
  intro: "Module 17 builds on the exception handling of Module 7. By the end you can read the exception hierarchy, design your own errors, link a new error to its cause, read a traceback in code, use assertions properly, handle several errors at once, and follow the habits that make error handling help instead of hide.",
  objectives: ["Describe the exception hierarchy and order except clauses correctly", "Write custom exception classes with data, in a family", "Chain errors with raise from, and read tracebacks with the traceback module", "Use assert for internal assumptions, knowing -O removes it", "Raise and catch an ExceptionGroup with except*", "Apply best practices to try, except, else and finally"],
  fits: "Exceptions are part of a function’s interface, as much as its arguments and result. This module is about designing that part well, so that a failure tells the next person what went wrong, where and why.",
  before: ["m16-overview"], beforeNotes: ["Module 16 comes first. Classes and inheritance from Module 12 matter most here."],
  ids: ["m17-hierarchy-custom", "m17-chaining-tracebacks", "m17-groups-cleanup", "m17-review", "m17-interview"],
  notes: ["The exception tree, catching families, custom errors and propagation.", "__context__, raise from, tracebacks and assertions.", "ExceptionGroup, add_note, the full shape of try, clean-up and best practices.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module ask for a function or a class and come with tests. Download the pack from a lesson, write your answers in exercises.py, and run python -m unittest -v. ExceptionGroup needs Python 3.11 or newer."],
  takeaways: ["Module 17 has three lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m17-hierarchy-custom", connection: "Start with the family tree of exceptions, and how to add your own branch." },
});
