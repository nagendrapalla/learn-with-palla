import { overview } from "./_kit.js";

export default overview({
  id: "m33-overview", module: 33,
  title: "Module 33: Python Version Evolution",
  subtitle: "From Python 2 to the latest releases, and how Python decides what changes",
  intro: "Module 33 tells the story of how Python changed, and gives you the skill to follow the next changes yourself. By the end you can explain why Python 3 broke compatibility, name the main features of each release from 3.5 to 3.15, use them, read a PEP, and upgrade a program safely, with deprecation warnings turned into test failures.",
  objectives: ["Explain the break between Python 2 and Python 3", "Name and use the main features of 3.5 to 3.9, 3.10 to 3.12, and 3.13 to 3.15", "State which version a feature needs, and check the version of an interpreter", "Explain what a PEP is, and how Python is governed and released", "Use the warnings module to find deprecations", "Follow a safe procedure to upgrade"],
  fits: "Python keeps changing every year, and so do the libraries on top of it. Programmers who know how and why it changes, and who read release notes and PEPs, are never surprised by an upgrade, and can use the new features early.",
  before: ["m32-overview"], beforeNotes: ["Module 32 comes first. This module refers to features that earlier modules taught, such as type hints, threads, the import system and the profiler."],
  ids: ["m33-python2-to-3", "m33-3x-early", "m33-3x-middle", "m33-3x-recent", "m33-how-python-changes", "m33-review", "m33-interview"],
  notes: ["Python 3.0, text and bytes, print, division, the migration and the end of Python 2.", "Features of 3.5 to 3.9, and how to state a minimum version.", "match, exception groups, tomllib and the generic syntax, 3.10 to 3.12.", "Free threading, template strings, lazy imports and the other recent changes, 3.13 to 3.15.", "PEPs, governance, the release cycle, deprecation and upgrading.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Which Python runs the examples", "The examples are checked on several recent versions. Those that need a newer version are marked with the first version that has them, and are skipped on older ones."],
  takeaways: ["Module 33 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m33-python2-to-3", connection: "Start with the break that shaped everything after it." },
});
