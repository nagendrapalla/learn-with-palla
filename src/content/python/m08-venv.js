// Module 8, Lesson 45: Virtual environments and requirements.txt.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, osTabs, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m08-venv", n: 45, module: 8,
  title: "Virtual environments and requirements.txt",
  subtitle: "Virtual environments: creating, activating, deactivating, and requirements.txt",
  intro: "Two projects often need different versions of the same package, and installing them all into one place makes them fight. A virtual environment gives each project a private set of packages. With a requirements file, anyone can rebuild it. Together they are the standard way to keep a Python project tidy and repeatable.",
  objectives: ["Explain what a virtual environment is and why to use one per project", "Create, activate and deactivate one on your system", "Install packages into it, and tell that it is active", "Write and use a requirements.txt file", "Know the uv equivalents"],
  parts: [
    part("why", "Why one per project", 2,
      p("A virtual environment is a folder with its own copy of the Python interpreter’s settings and its own place for installed packages. When it is active, python and pip refer to that folder, so what you install affects only this project. You can delete the folder and start again at no cost."),
      ul(t("Isolation", "Project A can use version 1 of a package while project B uses version 2."), t("Safety", "Your system Python stays clean, which is why systems that protect it point you here."), t("Repeatability", "The set of packages can be written down and rebuilt on another computer.")),
    ),
    part("create", "Create and activate", 4,
      p("From the project folder, create the environment. The common name is .venv, and the PyPA guide recommends it. On Windows the py launcher is the usual way to start Python."),
      osTabs({
        windows: [sh("py -m venv .venv\n.venv\\Scripts\\activate", "Creates a folder and changes the shell."), p("In PowerShell, if running the script is blocked, use .venv\\Scripts\\Activate.ps1 and allow local scripts as the setup page showed.")],
        macos: [sh("python3 -m venv .venv\nsource .venv/bin/activate", "Creates a folder and changes the shell.")],
        linux: [sh("python3 -m venv .venv\nsource .venv/bin/activate", "Creates a folder and changes the shell."), p("On Debian and Ubuntu, if creating it fails with a message about a missing package, install the package the message names, which is usually python3-venv.")],
      }),
      p("When it is active, the prompt usually starts with (.venv). To check, ask which python the shell will run: which python on macOS and Linux, where python on Windows. It should point inside the .venv folder. To leave the environment, type deactivate."),
      sh("deactivate", "Leaves the virtual environment."),
      under("What activation really does", p("Activating puts the environment’s own scripts folder at the front of your PATH, so that python and pip are found there first. You can skip activation entirely by running the environment’s Python by its path, such as .venv/bin/python, which is what tools and editors do. Add .venv to your .gitignore, because the folder is rebuilt from the requirements and should not be shared.")),
    ),
    part("install", "Install into it", 2,
      p("With the environment active, python -m pip install puts the package into the .venv folder, and nowhere else."),
      sh("python -m pip install requests\npython -m pip list", "Installs a package into the environment."),
      p("Any program run with this environment’s python can import it. A program run with a different Python cannot, which is the point."),
    ),
    part("requirements", "requirements.txt", 4,
      p("A requirements file lists the packages a project needs, one per line, usually with versions. pip freeze writes out everything installed, with exact versions, and pip install -r reads it back."),
      sh("python -m pip freeze > requirements.txt\npython -m pip install -r requirements.txt", "Writes and reads a requirements file."),
      code(`requests==2.31.0
flask>=3.0,<4`, undefined, { lang: "text", filename: "requirements.txt", verify: false, reason: "A text file, not a program." }),
      p("A file like this can be read with a few lines of Python. This one skips blanks and comments, and splits on ==."),
      code(`text = """requests==2.31.0
# web framework
flask==3.0.0

numpy==1.26.4
"""
pins = {}
for line in text.splitlines():
    line = line.strip()
    if line and not line.startswith("#"):
        name, version = line.split("==")
        pins[name] = version
print(pins)`, "{'requests': '2.31.0', 'flask': '3.0.0', 'numpy': '1.26.4'}", { filename: "readreq.py" }),
      h3("With uv"),
      p("uv gives the same workflow with shorter commands. uv venv creates .venv, uv pip install -r requirements.txt installs from the file, and in a uv project uv add requests records the dependency for you and uv run runs your program in its environment."),
      sh("uv venv\nuv pip install requests\nuv pip install -r requirements.txt", "Installs packages into the environment."),
    ),
  ],
  mistakes: [
    t("Installing before activating", "The package lands in another Python. Check with which python."),
    t("Committing the .venv folder", "Add it to .gitignore, and share requirements.txt instead."),
    t("Moving or renaming a .venv folder", "Environments hold absolute paths. Recreate it."),
    t("Forgetting to deactivate", "Later work then uses the old environment."),
    t("An unpinned requirements file", "Without versions, two installs a month apart can differ. Pin what you rely on."),
  ],
  exercises: [
    ex("predict-pins", "predict", "What does the file say?", "What does this print?",
      `lines = ["a==1", "b==2", "a==3"]
pins = {}
for line in lines:
    name, version = line.split("==")
    pins[name] = version
print(pins)`, "{'a': '3', 'b': '2'}", ["A later entry for the same key replaces the earlier one."],
      `lines = ["a==1", "b==2", "a==3"]
pins = {}
for line in lines:
    name, version = line.split("==")
    pins[name] = version
print(pins)`, "The second entry for a replaces the first, which is why a requirements file should list each package once.", { filename: "e1.py" }),
    ex("build-activate", "build", "Which command activates?", "On macOS or Linux, print the command that activates an environment in the folder .venv, exactly as written.",
      `# print the command`, "source .venv/bin/activate", ["The command starts with source."],
      `print("source .venv/bin/activate")`, "Activation is done by sourcing the activate script inside the environment’s bin folder. On Windows the script is in Scripts.", { filename: "e2.py" }),
    ex("fix-gitignore", "fix", "What should not be shared?", "A beginner commits the .venv folder. Print the single line that should be added to .gitignore so that it is ignored.",
      `print("???")`, ".venv/", ["It is the folder name, with a slash after it."],
      `print(".venv/")`, "Ignoring the folder keeps thousands of generated files out of the repository. The requirements file is enough to rebuild it.", { filename: "e3.py", verify: false, reason: "The starting code prints placeholder text, on purpose." }),
    ex("complete-freeze", "complete", "Write the file", "Replace the underscores so that the command writes the installed packages into requirements.txt. Print the command.",
      `print("python -m pip ___ > requirements.txt")`, "python -m pip freeze > requirements.txt", ["The pip command that lists exact versions in requirements format."],
      `print("python -m pip freeze > requirements.txt")`, "freeze prints name==version for everything installed, and > sends the output to a file.", { filename: "e4.py" }),
    ex("build-requirements", "build", "Build a requirements text", "Write requirements_text(pins) that takes a dictionary of names and versions and returns the text of a requirements file, one name==version per line, sorted by name, with a newline after each line. Check it with the pack’s tests.",
      `def requirements_text(pins):
    ...

print(requirements_text({"flask": "3.0.0", "requests": "2.31.0"}), end="")`, `flask==3.0.0
requests==2.31.0`, ["Loop over the sorted names, and build each line with an f-string.", "Join the lines, and add a newline after the last."],
      `def requirements_text(pins):
    """Return requirements.txt text for a dictionary of pins."""
    return "".join(f"{name}=={pins[name]}\\n" for name in sorted(pins))

print(requirements_text({"flask": "3.0.0", "requests": "2.31.0"}), end="")`, "A generator expression builds one line per package, and join glues them together. sorted makes the output the same every time.", { filename: "e5.py", starter: `def requirements_text(pins):\n    """Return requirements.txt text for a dictionary of pins."""\n    ...`, tests: `def test_two_packages(self):\n    self.assertEqual(ex.requirements_text({"requests": "2.31.0", "flask": "3.0.0"}), "flask==3.0.0\\nrequests==2.31.0\\n")\n\ndef test_empty(self):\n    self.assertEqual(ex.requirements_text({}), "")\n\ndef test_sorted(self):\n    self.assertTrue(ex.requirements_text({"b": "1", "a": "2"}).startswith("a=="))` }),
    ex("challenge-inside", "challenge", "Is this the environment’s Python?", "Write in_environment(path) that returns True if the text path contains the folder name .venv. For \"/home/me/project/.venv/bin/python\" it should be True, and for \"/usr/bin/python3\" False. Check it with the pack’s tests.",
      `def in_environment(path):
    ...

print(in_environment("/home/me/project/.venv/bin/python"), in_environment("/usr/bin/python3"))`, "True False", ["The in operator works on text."],
      `def in_environment(path):
    """Return True if the path is inside a .venv folder."""
    return ".venv" in path

print(in_environment("/home/me/project/.venv/bin/python"), in_environment("/usr/bin/python3"))`, "This is a simple check. Python’s own check compares sys.prefix with sys.base_prefix, which differ when an environment is active.", { filename: "e6.py", starter: `def in_environment(path):\n    """Return True if the path is inside a .venv folder."""\n    ...`, tests: `def test_inside(self):\n    self.assertTrue(ex.in_environment("/home/me/project/.venv/bin/python"))\n\ndef test_system(self):\n    self.assertFalse(ex.in_environment("/usr/bin/python3"))\n\ndef test_windows_path(self):\n    self.assertTrue(ex.in_environment("C:\\\\project\\\\.venv\\\\Scripts\\\\python.exe"))` }),
  ],
  takeaways: ["A virtual environment is a project’s private set of packages, created with python -m venv .venv.", "Activate it (source .venv/bin/activate, or .venv\\Scripts\\activate on Windows), and deactivate when done.", "Install with python -m pip install while it is active.", "requirements.txt records the packages: pip freeze writes it, pip install -r reads it.", "uv venv, uv pip install and uv add do the same with less typing."],
  next: { id: "m08-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real case, and build a small program." },
  references: [{ title: "Install packages in a virtual environment using pip and venv", author: "Python Packaging User Guide", url: "https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/", note: "The commands used in this lesson." }, { title: "venv: creation of virtual environments", author: "Python Software Foundation", url: "https://docs.python.org/3/library/venv.html", note: "Activation for each shell." }],
});
