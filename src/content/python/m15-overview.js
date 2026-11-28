import { overview } from "./_kit.js";

export default overview({
  id: "m15-overview", module: 15,
  title: "Module 15: Decorators and Context Managers",
  subtitle: "Wrapping functions and classes, and managing resources with with",
  intro: "Module 15 covers two tools that professional Python code uses constantly. Decorators add behaviour to a function or class without changing its code, and context managers make sure that clean-up happens whatever goes wrong. By the end you can write both, read the ones in other people’s code, and know the habits that keep them tidy.",
  objectives: ["Write function decorators with wrappers and functools.wraps", "Write decorators with arguments, stack them, and write one as a class", "Write class decorators, and use the decorators in the standard library", "Write context managers with __enter__ and __exit__", "Write context managers with contextlib, and use suppress, redirect_stdout and ExitStack", "Manage resources so that they are always released"],
  fits: "In Module 11 you learned that functions are values, and that closures remember. Decorators are what that makes possible. Context managers are the other half of reliable programs: the part that guarantees a file closes, a lock is released and a setting is put back.",
  before: ["m14-overview"], beforeNotes: ["Module 14 comes first. Generators are the basis of contextlib’s contextmanager."],
  ids: ["m15-decorator-basics", "m15-decorator-patterns", "m15-class-decorators", "m15-context-managers", "m15-contextlib", "m15-review", "m15-interview"],
  notes: ["The @ syntax, wrappers and functools.wraps.", "Decorators with arguments, stacked decorators, and decorators written as classes.", "Class decorators, standard decorators, timing and deprecation, and best practices.", "The with statement, __enter__ and __exit__, and suppressing errors.", "@contextmanager, ready-made managers, ExitStack and resource management.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises in this module ask for a decorator or a context manager and come with tests. Download the pack from a lesson, write your answers in exercises.py, and run python -m unittest -v."],
  takeaways: ["Module 15 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m15-decorator-basics", connection: "Start with the simplest decorator, and what the @ really means." },
});
