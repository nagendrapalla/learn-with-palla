// Module 8, Lesson 44: Installing other people's code with pip.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m08-pip", n: 44, module: 8,
  title: "Installing other people’s code with pip",
  subtitle: "The Python standard library, pip and installing packages",
  intro: "The standard library covers a great deal, and for everything else there is the Python Package Index: hundreds of thousands of packages that other people have shared. pip is the tool that fetches them. This lesson shows how to use it, and how to do so carefully.",
  objectives: ["Say what PyPI and pip are, and how they relate to the standard library", "Install, upgrade, list and remove a package with pip", "Ask for a specific version of a package", "Run pip as python -m pip, and say why", "Judge whether a package is safe to install"],
  parts: [
    part("what", "PyPI and pip", 2,
      p("The Python Package Index, PyPI, at pypi.org, is the public shelf of installable Python packages. pip is the program that downloads a package from it, together with the packages it needs, and installs them. pip itself is a Python program, so it runs with whichever Python you give it."),
      code(`import importlib.util

print(importlib.util.find_spec("json") is not None)
print(importlib.util.find_spec("no_such_package_here") is not None)`, `True
False`, { filename: "installed.py", note: "find_spec returns None when Python cannot find a package. This is how you can ask whether something is installed, without importing it." }),
    ),
    part("commands", "The commands", 4,
      p("Run pip as python -m pip, rather than just pip. That way you are sure that it installs into the same Python that you will run, and not another one on your computer. On macOS and Linux use python3, on Windows python or py, and with uv installed you can use uv pip."),
      sh("python -m pip install requests", "Downloads and installs a package."),
      table(["Does"], ["python -m pip install name", "Install a package, and what it needs"], ["python -m pip install \"name==1.2.3\"", "Install exactly that version"], ["python -m pip install \"name>=1.2,<2\"", "Install a version in a range"], ["python -m pip install --upgrade name", "Upgrade to the newest version"], ["python -m pip list", "Show what is installed here"], ["python -m pip show name", "Show details of one package"], ["python -m pip uninstall name", "Remove a package"]),
      p("Once installed, a package is imported like any module. Packages often have a different install name and import name, so read their instructions."),
      sh("python -m pip install requests\npython -c \"import requests; print(requests.__version__)\"", "Needs a network connection and installs a package."),
    ),
    part("careful", "Install with care", 3,
      p("Installing a package runs someone else’s code on your computer, sometimes at the moment of installation. Most packages are fine, and a few are not, so a little care is worth it."),
      ul(t("Check the name", "Misspelled names of popular packages have been used to spread malicious ones. Copy the name from the project’s own documentation."), t("Look at the project", "How many people use it, when it was last updated, who maintains it, and whether it has a home page and source code you can read."), t("Install only what you need", "Every package is a dependency that you must keep up to date."), t("Do not use sudo with pip", "Installing into your system Python as an administrator can break tools that depend on it."), t("Use a virtual environment", "The next lesson shows how, and it solves most of these problems at once.")),
    ),
    part("missing", "When an import still fails", 3,
      p("The commonest problem after installing is that import still raises ModuleNotFoundError. Almost always the package went into one Python and the program runs under another. Ask each one where it lives."),
      code(`import sys

print(sys.executable != "")`, "True", { filename: "which.py", note: "sys.executable is the path of the Python that is running. Print it, and compare with the Python you installed into. It differs between machines, so it is not shown here." }),
      sh("python -m pip --version", "The output shows which Python the pip belongs to."),
      p("Debian and Ubuntu, and some other systems, protect their own Python from pip. If pip refuses with an error that the environment is externally managed, it is following PEP 668: the system Python belongs to the system. The fix is not to override it, but to use a virtual environment, as the next lesson shows."),
    ),
  ],
  mistakes: [
    t("Running bare pip, and installing into the wrong Python", "Use python -m pip."),
    t("Installing into the system Python", "Use a virtual environment."),
    t("Copying a package name from a search result", "Take it from the project’s own documentation."),
    t("Forgetting to pin a version when it matters", "Use name==1.2.3 to get the same thing every time."),
    t("Expecting the install name to equal the import name", "They sometimes differ. Check the documentation."),
  ],
  exercises: [
    ex("predict-spec", "predict", "Is it installed?", "What does this print?",
      `import importlib.util

for name in ["math", "no_such_thing_9", "json"]:
    print(name, importlib.util.find_spec(name) is not None)`, `math True
no_such_thing_9 False
json True`, ["math and json are part of the standard library."],
      `import importlib.util

for name in ["math", "no_such_thing_9", "json"]:
    print(name, importlib.util.find_spec(name) is not None)`, "find_spec returns None for a name that cannot be found, so the comparison is False.", { filename: "e1.py" }),
    ex("build-command", "build", "Which command?", "You want exactly version 2.31.0 of requests. Print the pip command that does it, as one line, in the recommended form with python -m and the version in quotes.",
      `# print the command`, `python -m pip install "requests==2.31.0"`, ["The pin uses two equals signs."],
      `print('python -m pip install "requests==2.31.0"')`, "name==version pins an exact version, and the quotes protect the characters from the shell.", { filename: "e2.py" }),
    ex("fix-name", "fix", "A safer install line", "A tutorial tells you to run sudo pip install requests. Print the safer form of the command, without sudo and with python -m.",
      `print("sudo pip install requests")`, "python -m pip install requests", ["Drop sudo, and run pip as a module of your Python."],
      `print("python -m pip install requests")`, "Without sudo, and inside a virtual environment, the package goes into the Python you will run.", { filename: "e3.py", verify: false, reason: "The starting code prints the unsafe command, on purpose." }),
    ex("complete-spec", "complete", "A range of versions", "Replace the underscores so that the program prints the requirement line that accepts any version from 1.2 up to, but not including, 2.0.",
      `print("name>=1.2,___2.0")`, "name>=1.2,<2.0", ["The upper bound is exclusive."],
      `print("name>=1.2,<2.0")`, "The comma means both conditions apply.", { filename: "e4.py" }),
    ex("build-parse", "build", "Read a requirements line", "Write parse_requirement(line) that takes a line such as requests==2.31.0 and returns the pair (name, version) as a tuple of text. Check it with the pack’s tests.",
      `def parse_requirement(line):
    ...

print(parse_requirement("requests==2.31.0"))`, "('requests', '2.31.0')", ["Split the line on ==.", "split returns a list, and a tuple can be made from two items."],
      `def parse_requirement(line):
    """Return (name, version) from a line like name==1.2.3."""
    name, version = line.strip().split("==")
    return name, version

print(parse_requirement("requests==2.31.0"))`, "split(\"==\") makes a two-item list, which unpacks into the name and the version.", { filename: "e5.py", starter: `def parse_requirement(line):\n    """Return (name, version) from a line like name==1.2.3."""\n    ...`, tests: `def test_pair(self):\n    self.assertEqual(ex.parse_requirement("requests==2.31.0"), ("requests", "2.31.0"))\n\ndef test_strips_whitespace(self):\n    self.assertEqual(ex.parse_requirement("  flask==3.0.0\\n"), ("flask", "3.0.0"))\n\ndef test_returns_a_tuple(self):\n    self.assertIsInstance(ex.parse_requirement("a==1"), tuple)` }),
    ex("challenge-names", "challenge", "Pinned packages", "Given the lines below, in a list, print the sorted list of the package names that are pinned with ==. Lines with other comparisons are ignored. It should print ['flask', 'requests'].",
      `lines = ["requests==2.31.0", "flask==3.0.0", "numpy>=1.26", "# a comment"]
# keep the lines that contain ==`, "['flask', 'requests']", ["A comprehension with an if can keep only the lines that contain ==.", "Split each at == and take the first part."],
      `lines = ["requests==2.31.0", "flask==3.0.0", "numpy>=1.26", "# a comment"]
print(sorted(line.split("==")[0] for line in lines if "==" in line))`, "The condition keeps only pinned lines, and split(\"==\")[0] is the name. sorted gives a list in order.", { filename: "e6.py" }),
  ],
  takeaways: ["PyPI is the public index of packages, and pip installs from it.", "Run pip as python -m pip, to be sure which Python receives the package.", "install, install \"name==x\", --upgrade, list, show and uninstall are the commands to know.", "Install with care: check names, look at the project and avoid sudo.", "A ModuleNotFoundError after installing usually means a different Python."],
  next: { id: "m08-venv", connection: "pip puts packages somewhere. Next you learn to keep each project’s packages in a place of its own, with a virtual environment." },
  references: [{ title: "Installing Python modules", author: "Python Software Foundation", url: "https://docs.python.org/3/installing/index.html", note: "Using pip." }, { title: "PEP 668: Marking Python base environments as externally managed", author: "Geoffrey Thomas and others", url: "https://peps.python.org/pep-0668/", note: "Why pip may refuse to install into a system Python." }],
});
