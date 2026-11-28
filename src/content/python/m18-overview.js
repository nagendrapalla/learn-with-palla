import { overview } from "./_kit.js";

export default overview({
  id: "m18-overview", module: 18,
  title: "Module 18: The Python Standard Library",
  subtitle: "A guided tour of the modules that you will use every week",
  intro: "Module 18 is a guided tour of the standard library, the large collection of modules that comes with Python. By the end you can work with files and folders, dates and times, numbers and chance, data formats, text patterns, logging, command-line options and other programs, and you know where to look for the rest.",
  objectives: ["Use sys, os, pathlib, shutil and tempfile to work with the system and with files", "Work with dates, times and time zones using datetime, time and calendar", "Use math, random, secrets, statistics and uuid, and choose secrets for anything secret", "Use enum, dataclasses, json and csv to describe and exchange data", "Search and transform text with the re module", "Add logging, a command-line interface and subprocess calls to a program"],
  fits: "The standard library is one of Python’s greatest strengths. Knowing what it contains saves you from writing, and debugging, code that already exists and is already tested. Earlier modules covered collections, itertools, functools and operator, and this one covers the rest of the everyday set.",
  before: ["m17-overview"], beforeNotes: ["Module 17 comes first. Error handling matters in nearly every module of the library."],
  ids: ["m18-system-files", "m18-time-dates", "m18-math-random", "m18-data-formats", "m18-regex", "m18-logging-cli", "m18-review", "m18-interview"],
  notes: ["sys, os, pathlib, shutil and tempfile.", "datetime, time, calendar, naive and aware times, and zoneinfo.", "math, random, secrets, statistics and uuid.", "enum, dataclasses, json and csv.", "The re module: patterns, groups, substitution and flags.", "logging, argparse and subprocess.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module ask for a function and come with tests. Download the pack from a lesson, write your answers in exercises.py, and run python -m unittest -v."],
  takeaways: ["Module 18 has six lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m18-system-files", connection: "Start with the modules that talk to your computer." },
});
