// Module 8, Lesson 43: Packages: folders of modules.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m08-packages", n: 43, module: 8,
  title: "Packages: folders of modules",
  subtitle: "Packages, __init__.py, and absolute and relative imports",
  intro: "When a project has dozens of modules, one flat folder becomes hard to navigate. A package is a folder of modules, with its own name, that you import like a module. It is how every real Python library, and every larger program, is organised.",
  objectives: ["Say what a package is and how it differs from a module", "Create a package with an __init__.py", "Import from a package with absolute imports", "Use relative imports inside a package", "Use __init__.py to give a package a tidy public face"],
  parts: [
    part("what", "A folder that Python can import", 2,
      p("A package is a folder that holds modules and has a file called __init__.py. The folder’s name is the package’s name. Packages can contain other packages, so a project forms a tree. The dotted name, such as shop.pricing, mirrors the path."),
      code(`shop/
    __init__.py
    pricing.py
    stock.py
main.py`, undefined, { lang: "text", filename: "The layout", verify: false, reason: "A diagram of folders, not a program." }),
      p("Python 3 can also import a folder that has no __init__.py, treated as a namespace package. For your own projects, keep the file: it makes the intent clear, and it is the place to put package set-up."),
    ),
    part("create", "Building and using one", 4,
      p("Here is a small package called shop with two modules. The files are shown first, and then a program that uses them."),
      code(`def total(prices):
    return sum(prices)


def with_tax(amount, rate=0.2):
    return amount * (1 + rate)`, undefined, { filename: "shop/pricing.py", verify: false, reason: "A companion file, used by the program below." }),
      code(`def in_stock(item):
    return item in {"tea", "milk"}`, undefined, { filename: "shop/stock.py", verify: false, reason: "A companion file, used by the program below." }),
      code(`import shop.pricing
from shop import stock
from shop.pricing import with_tax

print(shop.pricing.total([5, 10]))
print(with_tax(100))
print(stock.in_stock("tea"), stock.in_stock("jam"))`, `15
120.0
True False`, { filename: "main.py", files: { "shop/__init__.py": "", "shop/pricing.py": `def total(prices):\n    return sum(prices)\n\n\ndef with_tax(amount, rate=0.2):\n    return amount * (1 + rate)\n`, "shop/stock.py": `def in_stock(item):\n    return item in {"tea", "milk"}\n` }, note: "These are absolute imports: each starts from the top of the package, shop, and names the full path." }),
      p("main.py sits next to the shop folder, so shop can be found on the path. Absolute imports are the clearest, and the style PEP 8 recommends."),
    ),
    part("relative", "Relative imports", 3,
      p("Inside a package, one module can import a sibling with a relative import, which starts with a dot for the current package, and two dots for the parent. It is shorter, and it keeps working if the package is renamed."),
      code(`from . import pricing

def basket_total(items):
    return pricing.total(items)`, undefined, { filename: "shop/basket.py", verify: false, reason: "A companion file, shown for the explanation." }),
      table(["Means"], ["from . import pricing", "A sibling module in the same package"], ["from .pricing import total", "A name from a sibling module"], ["from .. import config", "A module in the parent package"]),
      warn("Relative imports only work inside a package", "Running python shop/basket.py directly fails with an ImportError, because the file is not being run as part of the package. Run it with python -m shop.basket from the project folder, or call it from another module."),
    ),
    part("init", "What __init__.py is for", 3,
      p("__init__.py runs when the package is first imported, and its names become the package’s own. It is often empty. It can also import the useful names from the package’s modules, so that users write less."),
      code(`import shop

print(shop.total([1, 2, 3]))
print(shop.in_stock("milk"))`, `6
True`, { filename: "main.py", files: { "shop/__init__.py": `from .pricing import total, with_tax\nfrom .stock import in_stock\n\n__all__ = ["total", "with_tax", "in_stock"]\n`, "shop/pricing.py": `def total(prices):\n    return sum(prices)\n\n\ndef with_tax(amount, rate=0.2):\n    return amount * (1 + rate)\n`, "shop/stock.py": `def in_stock(item):\n    return item in {"tea", "milk"}\n` }, note: "shop/__init__.py contains: from .pricing import total, with_tax; from .stock import in_stock; and __all__, the list of names that from shop import * would bring in." }),
      p("Keep __init__.py light. Heavy work at import time slows every program that uses the package, and an import loop between modules can fail in confusing ways."),
    ),
  ],
  mistakes: [
    t("Forgetting __init__.py", "It may still import, as a namespace package, but the intent is unclear and some tools fail."),
    t("Running a module inside a package as a script", "Relative imports then fail. Use python -m package.module."),
    t("Circular imports", "Two modules that import each other can fail. Move the shared part into a third module."),
    t("Mixing absolute and relative styles without a reason", "Prefer absolute imports, and relative ones inside a package when it helps."),
    t("Naming a package like a standard module", "Python would find yours first, and break code that expected the real one."),
  ],
  exercises: [
    ex("predict-package", "predict", "Dotted names", "A package pets has a module dogs.py with a function bark(), which returns Woof. What does this print?",
      `from pets import dogs

print(dogs.bark())`, "Woof", ["pets.dogs is the dotted name of the module."],
      `from pets import dogs

print(dogs.bark())`, "from pets import dogs brings in the module dogs from the package pets, and bark is reached through it.", { filename: "e1.py", files: { "pets/__init__.py": "", "pets/dogs.py": `def bark():\n    return "Woof"\n` } }),
    ex("predict-init", "predict", "A tidy front door", "The package tools has an __init__.py that runs from .maths import square. What does this print?",
      `import tools

print(tools.square(7))`, "49", ["Names imported in __init__.py become the package’s names."],
      `import tools

print(tools.square(7))`, "__init__.py imported square from the module maths, so it is available as tools.square.", { filename: "e2.py", files: { "tools/__init__.py": `from .maths import square\n`, "tools/maths.py": `def square(n):\n    return n * n\n` } }),
    ex("fix-relative", "fix", "Run as a module", "Running python shop/basket.py fails because of a relative import. Which command, run from the folder that holds shop, fixes it? Print the command text exactly as written.",
      `# print the command`, "python -m shop.basket", ["The -m option runs a module as part of its package."],
      `print("python -m shop.basket")`, "-m keeps the package context, so the dot in from . import pricing means the shop package.", { filename: "e3.py" }),
    ex("complete-import", "complete", "Import one name", "Replace the underscores with an absolute import of with_tax from the module shop.pricing, so that the program prints 110.00000000000001 rounded to 2 decimals: 110.0.",
      `from ___ import ___

print(round(with_tax(100, 0.1), 2))`, "110.0", ["The module is shop.pricing, and the name is with_tax."],
      `from shop.pricing import with_tax

print(round(with_tax(100, 0.1), 2))`, "An absolute import names the whole path from the top of the package.", { filename: "e4.py", files: { "shop/__init__.py": "", "shop/pricing.py": `def with_tax(amount, rate=0.2):\n    return amount * (1 + rate)\n` } }),
    ex("build-package", "build", "A package of your own", "Make a package called geometry with a module shapes.py that has a function square_area(side), and import it in a program that prints square_area(4). It should print 16. The files are provided here: write the function in your own copy of shapes.py.",
      `from geometry.shapes import square_area

print(square_area(4))`, "16", ["The package folder needs an __init__.py.", "square_area returns side * side."],
      `from geometry.shapes import square_area

print(square_area(4))`, "geometry/shapes.py holds def square_area(side): return side * side, and geometry/__init__.py can be empty.", { filename: "main.py", files: { "geometry/__init__.py": "", "geometry/shapes.py": `def square_area(side):\n    return side * side\n` } }),
    ex("challenge-layout", "challenge", "Plan the layout", "A program has a module for reading files, one for calculations and one for printing reports, all in a package called report. Print the three dotted module names, one per line, in the order read, calc, print_out, in the form report.read.",
      `# three dotted names`, `report.read
report.calc
report.print_out`, ["A dotted name is the package, a dot, and the module."],
      `for name in ["read", "calc", "print_out"]:
    print("report." + name)`, "The dotted name mirrors the folder and file: report/read.py is report.read.", { filename: "e6.py" }),
  ],
  takeaways: ["A package is a folder of modules with an __init__.py, imported with dotted names.", "Absolute imports start at the top of the package and are the clearest.", "Relative imports start with a dot, and work only inside a package. Run such code with python -m.", "__init__.py can re-export names to give the package a tidy front door. Keep it light.", "Avoid circular imports and names that clash with the standard library."],
  next: { id: "m08-pip", connection: "You can organise your own code. Next you learn to use code that other people wrote, installed with pip." },
  references: [{ title: "Python tutorial: packages", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/modules.html#packages", note: "Packages, __init__.py and relative imports." }, { title: "PEP 8: imports", author: "Guido van Rossum, Barry Warsaw and Alyssa Coghlan", url: "https://peps.python.org/pep-0008/#imports", note: "Import style and absolute imports." }],
});
