// Module 8, Lesson 42: Running or importing: __name__ and __main__.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m08-name-main", n: 42, module: 8,
  title: "Running or importing: __name__ and __main__",
  subtitle: "The __name__ variable, __main__ and where Python looks for modules",
  intro: "The same file can be run as a program or imported as a module, and sometimes it needs to know which. Python hands every module a variable called __name__ that tells it, and an if on that variable is the idiom you will see at the bottom of nearly every script.",
  objectives: ["Explain what __name__ holds when a file is run and when it is imported", "Write the if __name__ == \"__main__\" guard, and say why it matters", "Describe where Python searches for modules", "Make a file that works both as a library and as a script", "Spot a module that does too much when imported"],
  parts: [
    part("name", "What __name__ holds", 3,
      p("Every module has a built-in variable __name__. When you run a file directly, with python file.py, Python sets its __name__ to the text \"__main__\". When the same file is imported, __name__ is the module’s own name."),
      code(`print("my name is", __name__)`, "my name is __main__", { filename: "whoami.py", note: "Run directly, the file reports __main__." }),
      code(`import whoami

print("in main.py, __name__ is", __name__)`, `my name is whoami
in main.py, __name__ is __main__`, { filename: "main.py", files: { "whoami.py": `print("my name is", __name__)\n` }, note: "Imported by main.py, the same file reports its own name instead." }),
    ),
    part("guard", "The guard", 3,
      p("Importing a module runs all of its top-level code, which is a problem if the file also contains a script that does something, such as asking for input or printing a report. The fix is to put the script part under an if that is true only when the file is run directly."),
      code(`import tools

print(tools.double(21))`, "42", { filename: "main.py", files: { "tools.py": `def double(n):\n    return n * 2\n\n\nif __name__ == "__main__":\n    print("tools run directly:", double(5))\n` }, note: "Importing tools does not print the self-test line, because __name__ is not __main__." }),
      code(`def double(n):
    return n * 2


if __name__ == "__main__":
    print("tools run directly:", double(5))`, "tools run directly: 10", { filename: "tools.py", note: "Run python tools.py, and the guarded block executes." }),
      p("It is good practice to put the main logic of a script in a function, usually called main, and call it from the guard. Then every part is importable and testable."),
      code(`def main():
    print("Hello from main")

if __name__ == "__main__":
    main()`, "Hello from main", { filename: "script.py" }),
    ),
    part("path", "Where Python looks", 3,
      p("When you write import something, Python searches a list of folders called sys.path, in order: first the folder of the script you ran, then the locations of the standard library, then the folders where installed packages live. The first match wins, which is why a file called random.py next to your script hides the real random module."),
      code(`import sys

print(type(sys.path).__name__)
print(len(sys.path) > 0)
print("math" in sys.builtin_module_names)`, `list
True
True`, { filename: "path.py", note: "sys.path is an ordinary list. Print it to see your own search path." }),
      p("If an import fails with ModuleNotFoundError, check that the file is where you think, that its name is spelled right, and, for installed packages, that you are using the Python in which they were installed. Lessons 44 and 45 return to that last point."),
      under("Run a module with -m", p("python -m package.module runs a module as a program while keeping the import system’s idea of where it lives, which makes relative imports inside packages work. It is how tools such as python -m venv and python -m pip are run. The module is run as __main__ in this case too.")),
    ),
  ],
  mistakes: [
    t("Leaving a script’s code at the top level of a module", "Importing it runs everything. Guard it."),
    t("Misspelling __name__ or __main__", "Both have two underscores on each side."),
    t("Naming a file like a standard module", "It shadows the real one, because the script’s folder comes first on the path."),
    t("Writing the logic inside the guard", "Put it in a function, so that it can be imported and tested."),
  ],
  exercises: [
    ex("predict-guard", "predict", "Does the guard run?", "The file util.py defines a function and has a guard that prints running. What does main.py print?",
      `import util

print(util.add(2, 3))`, "5", ["Importing does not make __name__ equal to \"__main__\"."],
      `import util

print(util.add(2, 3))`, "The guard is false when util is imported, so only the print in main.py shows anything.", { filename: "e1.py", files: { "util.py": `def add(a, b):\n    return a + b\n\n\nif __name__ == "__main__":\n    print("running")\n` } }),
    ex("predict-name", "predict", "What is __name__ here?", "What does this file print when it is run directly?",
      `print(__name__ == "__main__")`, "True", ["Think about what Python sets when you run a file."],
      `print(__name__ == "__main__")`, "A file run directly has __name__ set to \"__main__\".", { filename: "e2.py" }),
    ex("fix-guard", "fix", "A module that talks when imported", "Importing this module prints a line, which is unwanted. Change it so that the message appears only when the file is run directly.",
      `def hello():
    return "hello"

print("module loaded")`, undefined, ["Put the print under an if that checks __name__."],
      `def hello():
    return "hello"

if __name__ == "__main__":
    print("module loaded")`, "The guard keeps the script part from running on import.", { filename: "e3.py", output: "module loaded" }),
    ex("complete-main", "complete", "Call main", "Replace the underscores so that main() runs only when the file is run directly.",
      `def main():
    print("Hello, world")

if __name__ == "___":
    main()`, "Hello, world", ["The value of __name__ for a script."],
      `def main():
    print("Hello, world")

if __name__ == "__main__":
    main()`, "Run directly, __name__ is the text \"__main__\".", { filename: "e4.py" }),
    ex("build-both", "build", "A file that is both", "Write a file with a function greet(name) that returns Hello, followed by the name, and a guard that prints greet(\"world\") when it is run directly. Run it directly: it should print Hello, world.",
      `# define greet, then the guard`, "Hello, world", ["Keep the print inside the if __name__ block."],
      `def greet(name):
    return "Hello, " + name

if __name__ == "__main__":
    print(greet("world"))`, "Other files can import greet without printing anything, and the file still works as a script.", { filename: "e5.py" }),
    ex("challenge-shadow", "challenge", "The file that hid a module", "A file named math.py sits next to the program. Explain, in one printed sentence, why import math in that folder would not give the standard math module. Print the sentence The folder of the script is searched first.",
      `print("...")`, "The folder of the script is searched first.", ["The first folder on sys.path is the script’s own."],
      `print("The folder of the script is searched first.")`, "Python takes the first match along sys.path, and the script’s folder is first, so a local math.py wins. Rename it.", { filename: "e6.py" }),
  ],
  takeaways: ["__name__ is \"__main__\" when a file runs directly, and the module’s name when it is imported.", "if __name__ == \"__main__\": keeps script code from running on import.", "Put the main logic in a function, and call it from the guard.", "Python searches sys.path in order: the script’s folder first.", "Never name a file like a standard module."],
  next: { id: "m08-packages", connection: "One file is a module. Next you group modules into folders, called packages." },
  references: [{ title: "__main__: top-level code environment", author: "Python Software Foundation", url: "https://docs.python.org/3/library/__main__.html", note: "__name__ and the main guard." }, { title: "The module search path", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/modules.html#the-module-search-path", note: "How sys.path is built." }],
});
