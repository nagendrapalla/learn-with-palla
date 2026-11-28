// Module 8, Lesson 41: Splitting a program across files: modules and import.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m08-modules", n: 41, module: 8,
  title: "Splitting a program across files: modules and import",
  subtitle: "Introduction to modules, creating them, and the import and from import statements",
  intro: "A program that lives in one file stops being pleasant to work in long before it stops working. Python’s answer is the module: any .py file, whose names other files can borrow with import. Python itself ships with hundreds, and your own are written the same way.",
  objectives: ["Say what a module is, and why programs are split into them", "Write a module and import it from another file", "Use import, from … import and aliases, and say when each fits", "Use built-in modules such as math and random", "Avoid a few common import mistakes"],
  parts: [
    part("what", "What a module is", 2,
      p("A module is a file of Python code, and its name is the file’s name without .py. When you import a module, Python runs the file once and gives you its names, the functions and variables it defined, under the module’s name. Modules keep related code together, give names a home so that they do not clash, and let you reuse code between programs."),
      analogy("A module is a toolbox. import brings the whole toolbox into the workshop, and you take out a tool with the toolbox’s name, math.sqrt. from math import sqrt takes one tool out and puts it on the bench. The analogy breaks because a module is also a program: importing it runs its code."),
    ),
    part("own", "Writing and importing your own", 4,
      p("Make a file called shapes.py that holds some functions, and a second file next to it that imports it."),
      code(`import shapes

print(shapes.PI)
print(shapes.circle_area(2))
print(shapes.square_area(3))`, `3.14159
12.56636
9`, { filename: "main.py", files: { "shapes.py": `"""Area calculations."""\n\nPI = 3.14159\n\n\ndef circle_area(radius):\n    return PI * radius ** 2\n\n\ndef square_area(side):\n    return side * side\n` }, note: "shapes.py sits in the same folder as main.py. Its contents are shown below. The names are reached through the module name: shapes.PI." }),
      code(`"""Area calculations."""

PI = 3.14159


def circle_area(radius):
    return PI * radius ** 2


def square_area(side):
    return side * side`, undefined, { filename: "shapes.py", verify: false, reason: "The companion file for main.py, shown above." }),
      p("The module name must be a valid identifier: letters, digits and underscores, and lower case by convention (PEP 8). A name such as my-tools.py cannot be imported."),
    ),
    part("forms", "The forms of import", 4,
      table(["Brings in", "Use it as"],
        ["import shapes", "The module", "shapes.circle_area(2)"], ["from shapes import circle_area", "One name from it", "circle_area(2)"], ["from shapes import circle_area, PI", "Several names", "circle_area(2) * PI"], ["import shapes as sh", "The module, under a shorter name", "sh.circle_area(2)"], ["from shapes import circle_area as area", "One name, renamed", "area(2)"]),
      code(`import math
import random as rnd
from math import pi, sqrt
from statistics import mean as average

print(math.floor(2.7), pi, sqrt(16))
print(average([2, 4, 6]))
print(type(rnd.random()).__name__)`, `2 3.141592653589793 4.0
4
float`, { filename: "forms.py", note: "Conventional aliases exist for some well-known libraries, such as np for numpy. Use the usual one when there is one." }),
      warn("Avoid from module import *", "It dumps every public name of the module into your file, so you cannot tell where a name came from, and it can silently replace names you already have. Import what you use."),
      ul(t("import module", "is the safest and the clearest when you use several names. The module name shows where each one came from."), t("from module import name", "suits a few names that you use often, such as from math import sqrt."), t("as", "shortens a long name or avoids a clash between two modules.")),
    ),
    part("builtin", "Built-in and standard modules", 2,
      p("Python comes with a large standard library: math for mathematics, random for chance, datetime for dates, json for data, os and pathlib for files, and many more. Nothing needs installing. Module 18 tours the important ones."),
      code(`import math
import random

random.seed(7)
print(math.sqrt(2))
print(math.ceil(4.1), math.pi > 3)
print(random.randint(1, 6) in range(1, 7))`, `1.4142135623730951
5 True
True`, { filename: "stdlib.py", note: "dir(math) lists a module’s names and help(math) describes them." }),
      under("Importing runs the module once", p("The first import of a module runs its file and stores the result in a table called sys.modules. A later import of the same module finds it there and does not run it again. That is why two files that import the same module share one copy, and why changing a module while a program is running has no effect until you restart.")),
    ),
  ],
  mistakes: [
    t("Naming your file the same as a standard module", "A file called random.py or math.py in your folder hides the real one. Pick another name."),
    t("Importing from the wrong folder", "Python finds your module next to the script, or on its search path. A ModuleNotFoundError means it was not found."),
    t("from module import *", "Import the names you use."),
    t("Leaving the .py out of the file name, or using hyphens", "my_tools.py can be imported. my-tools.py cannot."),
    t("Expecting a change to take effect while the program runs", "Restart it."),
  ],
  exercises: [
    ex("predict-import", "predict", "Which form is it?", "What does this print?",
      `import math
from math import sqrt as root

print(math.sqrt(9) == root(9))
print(root(25))`, `True
5.0`, ["Both names refer to the same function."],
      `import math
from math import sqrt as root

print(math.sqrt(9) == root(9))
print(root(25))`, "root is just another name for math.sqrt, so the two give the same answer.", { filename: "e1.py" }),
    ex("predict-module", "predict", "Use the module’s names", "A module greet.py defines hello(name), which returns the text Hello, followed by the name. What does this print?",
      `import greet

print(greet.hello("Asha"))`, "Hello, Asha", ["The module’s function is reached through the module name."],
      `import greet

print(greet.hello("Asha"))`, "greet.hello means the function hello inside the module greet.", { filename: "e2.py", files: { "greet.py": `def hello(name):\n    return "Hello, " + name\n` } }),
    ex("fix-import", "fix", "The name is not defined", "This stops with a NameError, because sqrt is not available. Fix it with one import line, without changing the call.",
      `print(sqrt(49))`, "7.0", ["sqrt lives in the math module.", "Bring in only the name you use."],
      `from math import sqrt

print(sqrt(49))`, "from math import sqrt puts sqrt in the file’s own names.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-alias", "complete", "Shorten the name", "Replace the underscores so that the program uses the short name sm for the statistics module and prints 3.",
      `import statistics as ___

print(___.median([5, 1, 3]))`, "3", ["The alias must be the same in both places."],
      `import statistics as sm

print(sm.median([5, 1, 3]))`, "as gives the module a new name in your file, and median returns the middle value.", { filename: "e4.py" }),
    ex("build-module", "build", "Write a module and use it", "Write a module temperature.py with a function to_fahrenheit(celsius), and a program that imports it and prints to_fahrenheit(100). It should print 212.0. The companion file is shown for you here: write the function body in your own copy.",
      `# main.py
import temperature

print(temperature.to_fahrenheit(100))`, "212.0", ["The formula is celsius * 9 / 5 + 32.", "Put the function in temperature.py next to main.py."],
      `# main.py
import temperature

print(temperature.to_fahrenheit(100))`, "The function lives in the module, and the program reaches it through the module’s name. In temperature.py: def to_fahrenheit(celsius): return celsius * 9 / 5 + 32.", { filename: "main.py", files: { "temperature.py": `def to_fahrenheit(celsius):\n    return celsius * 9 / 5 + 32\n` } }),
    ex("challenge-dir", "challenge", "What is in a module?", "Print the number of public names in the math module that start with the letter s, meaning names in dir(math) that begin with s. Use a comprehension. The answer is shown for the standard modules of a recent Python, but it can differ between versions, so print whether it is at least 3.",
      `import math
# count names starting with "s"`, "True", ["dir(math) returns a list of names.", "Compare the count with 3."],
      `import math

names = [n for n in dir(math) if n.startswith("s")]
print(len(names) >= 3)`, "sin, sinh, sqrt and others start with s. Printing a True or False comparison keeps the answer stable between versions.", { filename: "e6.py" }),
  ],
  takeaways: ["A module is a .py file. import runs it once and gives you its names under the module’s name.", "import module, from module import name and as cover most needs. Avoid import *.", "The standard library is large, and needs no installation.", "Do not name your own files like standard modules.", "Importing runs a module only once."],
  next: { id: "m08-name-main", connection: "You can import. Next you meet the idiom that lets one file be both a module to import and a program to run." },
  packTitle: "Module 8: Modules and Packages",
  references: [{ title: "Python tutorial: modules", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/modules.html", note: "Writing and importing modules." }, { title: "The import system", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/import.html", note: "How import works." }],
});
