import { overview } from "./_kit.js";

export default overview({
  id: "m08-overview", module: 8,
  title: "Module 8: Modules and Packages",
  subtitle: "Organising code across files, and using other people’s",
  intro: "Module 8 is about growing past one file. By the end you can split a program into modules and packages, make a file work as both a library and a script, install other people’s packages with pip, and keep each project’s packages in a virtual environment.",
  objectives: ["Write and import your own modules, with import and from … import", "Use if __name__ == \"__main__\" correctly", "Build a package and import from it, with absolute and relative imports", "Install packages with pip and read a requirements file", "Create and use a virtual environment"],
  fits: "Your programs so far fit in one file. Real programs do not, and most use code written by other people, so this module is the bridge to real projects.",
  before: ["m07-review"], beforeNotes: ["Exceptions come first: a failed import is an exception, and you will meet ModuleNotFoundError."],
  ids: ["m08-modules", "m08-name-main", "m08-packages", "m08-pip", "m08-venv", "m08-review", "m08-interview"],
  notes: ["Modules, import, from import and aliases, and the standard library.", "__name__, the main guard and the module search path.", "Packages, __init__.py, absolute and relative imports.", "PyPI, pip and installing with care.", "Virtual environments and requirements.txt.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Commands in a terminal", "The last two lessons use commands you type in a terminal, such as python -m pip install. They install software, so they are shown with their explanation and not run for you. Try them in a folder you can delete."],
  takeaways: ["Module 8 has five lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and several come with tests in the practice pack."],
  next: { id: "m08-modules", connection: "Start with the idea that a single file is already a module." },
});
