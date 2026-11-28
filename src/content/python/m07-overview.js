import { overview } from "./_kit.js";

export default overview({
  id: "m07-overview", module: 7,
  title: "Module 7: Exception Handling Basics",
  subtitle: "Reading errors, catching them and raising your own",
  intro: "Module 7 is about what happens when a program meets the unexpected. By the end you can read a traceback, catch an exception precisely, raise and define your own, and follow the habits that keep error handling honest.",
  objectives: ["Tell syntax errors from exceptions, and read a traceback", "Catch exceptions with try, except, else and finally", "Raise exceptions, and define custom ones", "Choose when to check first and when to try and handle", "Avoid hiding errors"],
  fits: "So far your programs have assumed that everything works. Real input is messy, files go missing and networks fail, so a program has to expect that.",
  before: ["m06-review"], beforeNotes: ["Functions come first. You will write many small functions that raise and handle errors."],
  ids: ["m07-errors-exceptions", "m07-try-except", "m07-raise-custom", "m07-best-practices", "m07-review", "m07-interview"],
  notes: ["Errors versus exceptions, tracebacks, common exceptions and the hierarchy.", "try, except, else, finally, and handling several types.", "raise, re-raising and custom exceptions.", "Best practices: narrow handlers, no swallowing, EAFP and LBYL.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  takeaways: ["Module 7 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and several come with tests in the practice pack."],
  next: { id: "m07-errors-exceptions", connection: "Start with how Python reports a problem, and how to read it." },
});
