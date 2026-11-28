import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m08-interview", module: 8,
  title: "Module 8 interview questions: Modules and Packages",
  about: "modules, packages and environments",
  basic: [
    a("What is a module in Python?", "basic", ["A single .py file. Importing it runs the file once and gives you access to its names, such as functions and variables, under the module’s name."]),
    a("What is the difference between a module and a package?", "basic", ["A module is one file. A package is a folder of modules, normally with an __init__.py, which you import with a dotted name."]),
    a("What are the ways to import something?", "basic", ["import module, from module import name, import module as alias and from module import name as other. Avoid from module import *."], code("import math\nfrom math import sqrt\nprint(math.floor(2.5), sqrt(4))", "2 2.0")),
    a("What does if __name__ == \"__main__\": do?", "basic", ["It runs the code under it only when the file is run directly, not when it is imported, because __name__ is \"__main__\" only for the script that started the program."]),
    a("What is pip?", "basic", ["The standard tool for installing Python packages from the Python Package Index (PyPI), together with the packages they depend on."]),
  ],
  intermediate: [
    a("What is a virtual environment, and why use one?", "intermediate", ["A folder with its own place for installed packages. Using one per project keeps projects from interfering with each other and with the system’s Python, and lets you rebuild the set of packages."]),
    a("How do you create and activate a virtual environment?", "intermediate", ["Run python -m venv .venv, then activate it with source .venv/bin/activate on macOS and Linux, or .venv\\Scripts\\activate on Windows. deactivate leaves it."]),
    a("What is requirements.txt?", "intermediate", ["A text file that lists a project’s dependencies, usually pinned, one per line. pip freeze produces one, and pip install -r reads it."]),
    a("Where does Python look for modules?", "intermediate", ["In the folders listed in sys.path, in order: the script’s folder first, then the standard library, then the folders for installed packages. The first match wins."]),
    a("What is the difference between absolute and relative imports?", "intermediate", ["An absolute import names the full path from the top of the package, such as from shop.pricing import total. A relative one uses dots, such as from .pricing import total, and works only inside a package."]),
    a("Why run pip as python -m pip?", "intermediate", ["So that you are sure that the package is installed into the same Python that you will run. A bare pip may belong to a different installation."]),
  ],
  advanced: [
    a("What happens the second time a module is imported?", "advanced", ["Nothing runs again. Python finds the module already stored in sys.modules and returns it, so two importers share one copy and its top-level code runs only once."]),
    a("What is a circular import and how do you avoid it?", "advanced", ["Two modules that import each other, which can fail because one is only partly loaded when the other asks for it. Move the shared code into a third module, or import inside the function that needs it."]),
    a("What is the role of __init__.py?", "advanced", ["It marks the folder as a regular package, and it runs when the package is first imported. It can import names from the submodules so that users have a tidier interface, and can define __all__."]),
    a("What is PEP 668 and why does it matter?", "advanced", ["It lets a Linux distribution mark its Python as externally managed with a file called EXTERNALLY-MANAGED. pip then refuses to install into it outside a virtual environment, to protect the system tools that depend on it. The right response is a virtual environment, or pipx for applications."]),
    a("How would you make a package safe to install from a name you found online?", "advanced", ["Check the name against the project’s own documentation, look at its maintainers, history and source, install it into a virtual environment, and pin the version. Installing runs someone else’s code, and names that imitate popular packages have been used for attacks."]),
  ],
  takeaways: ["A module is a file and a package is a folder. import runs a module once.", "The main guard separates the script part from the library part.", "pip, PyPI and requirements.txt are how dependencies are installed and recorded.", "Use a virtual environment for each project.", "Know sys.path, sys.modules and the difference between absolute and relative imports."],
  references: [{ title: "Python tutorial: modules", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/modules.html", note: "Modules, packages and the search path." }],
});
