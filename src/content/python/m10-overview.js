import { overview } from "./_kit.js";

export default overview({
  id: "m10-overview", module: 10,
  title: "Module 10: Beginner Python Projects",
  subtitle: "Eight small programs that use everything in Level 1",
  intro: "This is where Level 1 comes together. You will build eight complete programs, from a calculator to a quiz, each of which uses ideas from several modules. By the end you will have written real, finished, working programs, and you will know how to approach a new one.",
  objectives: ["Plan a program before writing it: data, steps and what can go wrong", "Break a program into small functions", "Combine loops, collections, files and exceptions in one program", "Test with prepared input, and make programs easy to test", "Finish a program, and extend it on your own"],
  fits: "This module has no new language features. Its job is to turn what you learned into the ability to build something, which is a different skill from knowing the parts.",
  before: ["m09-review"], beforeNotes: ["Finish Module 9 first. The projects use files, modules, exceptions, collections and functions."],
  ids: ["m10-calculator", "m10-guessing-game", "m10-student-manager", "m10-contact-book", "m10-todo-list", "m10-expense-tracker", "m10-file-organizer", "m10-quiz-app", "m10-interview"],
  notes: ["Loops, functions and exceptions: a calculator that never crashes.", "Randomness, loops and a game that can be tested.", "A dictionary of records, and a command loop.", "Saving and loading JSON, so that the data is kept.", "A to-do list with a text file format that you design.", "Appending to CSV, and totalling by category.", "Sorting files into folders, safely, with a plan and a confirmation.", "A quiz, with the questions kept as data.", "The questions interviewers ask of beginners, with answers."],
  aside: ["How to use these projects", "Read the plan, close the page, and try to build the program yourself first. Only open the sample solution when you are stuck, or when yours works and you want to compare. The checked sample output on each page is what the sample solution prints, so you can compare your own."],
  takeaways: ["Module 10 has eight projects and an interview-questions page.", "Each project has a plan, a build with a sample solution that was run and checked, and ideas for extending it."],
  next: { id: "m10-calculator", connection: "Start with the smallest: a calculator that handles bad input without crashing." },
});
