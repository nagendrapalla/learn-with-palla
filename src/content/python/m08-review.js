import { review, q, qs } from "./_kit.js";

export default review({
  id: "m08-review", module: 8,
  title: "Module 8 review: check yourself and build a unit converter module",
  intro: "You have finished the five lessons of Module 8. This page pulls them together: a recap, a module of your own that is also a script, a real-world case about protecting the system Python, and a quiz.",
  objectives: ["Recall the main ideas of Module 8 without looking back", "Write a module with functions and a main guard", "See why some systems stop pip from installing into the system Python", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m08-modules", "m08-name-main", "m08-packages", "m08-pip", "m08-venv"],
  notes: ["A module is a file. import runs it once. import module, from module import name and as cover most needs, and import * does not.", "__name__ is \"__main__\" when a file is run. The guard keeps script code out of imports, and sys.path says where to look.", "A package is a folder with __init__.py. Absolute imports start at the top, and relative ones use dots and need python -m.", "pip installs from PyPI. Use python -m pip, pin versions, and install with care.", "A virtual environment isolates a project. Create it, activate it, install, freeze to requirements.txt, and rebuild with -r."],
  project: {
    short: "a unit converter module", block: {
      title: "Unit converter module",
      goal: "Write a module unit_tools.py with three conversion functions, and a main guard that prints a small demonstration when the file is run directly. Other files should be able to import the functions without anything being printed.",
      requirements: ["Starts with a docstring, and each function has a docstring too", "km_to_miles(km) multiplies by 0.621371, kg_to_pounds(kg) by 2.20462, and c_to_f(c) uses c * 9 / 5 + 32", "Each function returns its result and prints nothing", "A main() function prints three lines in the form 10 km = 6.2 miles, rounding to one decimal place", "The call to main() is under if __name__ == \"__main__\":"],
      steps: ["Write the three functions, one at a time, and check each by hand.", "Write main() with three f-string prints, using round(…, 1).", "Add the guard.", "Run the file, and then import it from a second file to see that the demo does not print."],
      starter: { filename: "unit_tools.py", code: `"""..."""\n\n# Write the three functions, then main(), then the guard.\n` },
      stretch: ["Put the module in a package called converters, with an __init__.py, and import it with a relative import from a sibling module.", "Add a function that reads a number from the keyboard with a retry loop.", "Write a requirements.txt for a project that uses it, even if it needs nothing outside the standard library."],
      solution: { filename: "unit_tools.py", output: "10 km = 6.2 miles\n70 kg = 154.3 pounds\n100 C = 212.0 F", code: `"""Convert between everyday units."""


def km_to_miles(km):
    """Return kilometres as miles."""
    return km * 0.621371


def kg_to_pounds(kg):
    """Return kilograms as pounds."""
    return kg * 2.20462


def c_to_f(c):
    """Return degrees Celsius as degrees Fahrenheit."""
    return c * 9 / 5 + 32


def main():
    print(f"10 km = {round(km_to_miles(10), 1)} miles")
    print(f"70 kg = {round(kg_to_pounds(70), 1)} pounds")
    print(f"100 C = {round(c_to_f(100), 1)} F")


if __name__ == "__main__":
    main()` },
      solutionNote: "The functions only return values, so they can be imported and tested. The guard means that running the file shows the demonstration, and importing it does not. There are many correct answers.",
    },
  },
  real: {
    lead: "Where code lives, and which Python it runs under, decides whether a project works on another computer. This module helps in four everyday ways.",
    helps: [
      { title: "Code that can grow", text: "Modules and packages let a project pass from a script to dozens of files without becoming a tangle." },
      { title: "Libraries as a service", text: "pip and PyPI give you well-tested code for almost anything, so you write only what is special about your problem." },
      { title: "Repeatable projects", text: "A virtual environment and a requirements file mean that a teammate, or a server, can recreate your set-up exactly." },
      { title: "Fewer “it works on my machine” bugs", text: "Isolation stops one project’s packages from changing another’s." },
    ],
    title: "Why pip may refuse to install on your Linux system",
    text: ["On many Linux systems, such as those based on Debian or Fedora, the Python that comes with the system is also used by the system’s own tools. If you install a package into it with pip, that package becomes visible to those tools, and can clash with the versions that the system’s package manager installed. A mismatch can break a part of the system, in a way that is hard to trace.", "In 2021 a group of Python packaging developers proposed PEP 668 to deal with exactly that conflict between the system’s package manager and pip. Under it, a distribution can place a marker file called EXTERNALLY-MANAGED in its Python. When pip finds that file, and sees that it is not running inside a virtual environment, it stops with an error instead of installing. A flag exists to override it, called --break-system-packages, and the PEP says it should not be on by default.", "The way forward the PEP points to is the one you learned in Lesson 45: use a virtual environment, so that your packages live in your project and the system’s Python is left alone. It also suggests pipx, a tool that installs Python applications, each in its own environment."],
    takeaway: "Keep your project’s packages apart from the system’s. A virtual environment per project is not an extra chore, it is how the tools are meant to be used.",
    tryIt: ["Create a virtual environment for a practice project, activate it, and check which python the shell will use.", "Install one small package into it, and run python -m pip list.", "Write the project’s requirements.txt with pip freeze, and delete and rebuild the environment from it."],
  },
  references: [{ title: "PEP 668: Marking Python base environments as externally managed", author: "Geoffrey Thomas and others", url: "https://peps.python.org/pep-0668/", note: "The proposal behind the EXTERNALLY-MANAGED marker." }, { title: "Install packages in a virtual environment using pip and venv", author: "Python Packaging User Guide", url: "https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/", note: "The recommended workflow." }],
  takeaways: ["Modules are files and packages are folders. import runs a module once.", "The main guard lets a file be both a library and a script.", "pip installs from PyPI. Run it as python -m pip, and install with care.", "A virtual environment keeps a project’s packages apart, and requirements.txt rebuilds it.", "System Pythons are protected from pip for a reason."],
  next: { id: "m08-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  quiz: [
    q("concept", "What is a module?", ["A folder of files", "A Python file whose names can be imported", "A kind of function", "A built-in type"], 1, "Any .py file is a module, and its name is the file name without .py."),
    q("concept", "What does from math import sqrt do?", ["Imports the whole math module under the name sqrt", "Makes the name sqrt available directly", "Installs math", "Raises an error"], 1, "It brings in one name, so you can write sqrt(16) without math. in front."),
    q("concept", "What is __name__ when a file is run directly?", ["The file name", "\"__main__\"", "None", "\"main\""], 1, "A file run directly has __name__ set to the text \"__main__\"."),
    q("concept", "What makes a folder a package?", ["The word package in its name", "An __init__.py file in it", "A requirements.txt", "A .py extension"], 1, "__init__.py marks the folder as a package, and it runs when the package is imported."),
    q("concept", "What does python -m pip install requests do?", ["Runs the requests module", "Installs the requests package into the Python that runs the command", "Removes requests", "Lists packages"], 1, "Running pip as a module of a particular Python makes sure that the package goes into that Python."),
    q("concept", "What is a virtual environment?", ["A copy of the operating system", "A private folder of packages for one project", "A kind of package", "A cloud server"], 1, "It isolates a project’s packages from others and from the system’s Python."),
    q("concept", "What is requirements.txt for?", ["It lists the packages a project needs, so that they can be reinstalled", "It holds the project’s code", "It activates the environment", "It stores passwords"], 0, "pip install -r requirements.txt reads it and installs each listed package."),
    qs("You name your own file random.py, and another file in the same folder does import random.", "What happens?", ["The standard random module is used", "Your file is imported instead, because the script’s folder is searched first", "An error about naming", "Nothing at all"], 1, "sys.path begins with the script’s folder, so a local file of the same name hides the standard module."),
    qs("You import a module and it prints a message you did not expect.", "What is the cleanest fix?", ["Delete the module", "Put the script’s code under if __name__ == \"__main__\":", "Rename the module", "Use import *"], 1, "Importing runs the module’s top-level code, and the guard keeps script-only code from running on import."),
    qs("You ran pip install requests, but import requests still raises ModuleNotFoundError.", "What is the most likely cause?", ["requests does not exist", "The package went into a different Python than the one running your program", "You must restart the computer", "Packages cannot be imported"], 1, "pip and python can belong to different installations. python -m pip install avoids the mismatch."),
    qs("pip refuses to install into your Linux system’s Python with an externally-managed message.", "What should you do?", ["Use --break-system-packages every time", "Create a virtual environment and install into it", "Reinstall Linux", "Use sudo pip"], 1, "The message follows PEP 668: the system Python belongs to the system. A virtual environment avoids the problem safely."),
    qs("Two projects need different versions of the same package.", "How do you keep both working?", ["Install both versions globally", "Use a separate virtual environment for each", "Rename the packages", "Use import *"], 1, "Each environment has its own packages, so each project can have the version it needs."),
    q("advanced", "Why is from module import * discouraged?", ["It is slower", "It hides where names came from, and can overwrite names you already have", "It does not work on Windows", "It installs the module"], 1, "Importing everything makes code harder to read and risks silent clashes. Import the names you use."),
    q("advanced", "Why can a relative import fail when you run a file inside a package directly?", ["Relative imports are deprecated", "The file is not being run as part of the package, so the dot has no package to refer to", "The file needs __init__.py", "The file has no main guard"], 1, "Run it with python -m package.module so that Python knows the package. Then the dot refers to it."),
    q("advanced", "What does PEP 668 let a distribution do?", ["Remove pip", "Mark its Python as externally managed, so that pip refuses to install into it outside a virtual environment", "Rename packages", "Disable the standard library"], 1, "A marker file called EXTERNALLY-MANAGED makes pip stop with an error unless it runs in a virtual environment or the user overrides it."),
  ],
});
