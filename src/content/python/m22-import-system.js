// Module 22, Lesson 118: The import system.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m22-import-system", n: 118, module: 22,
  title: "The import system: how a module is found, loaded and cached",
  subtitle: "Import system fundamentals: sys.modules, sys.path, finders, loaders, module specs and reloading",
  intro: "An import statement looks innocent, and does a good deal. Python checks whether it already has the module. If not, it asks a series of finders where the module is, a loader reads and executes it, and the result is stored so that the next import costs nothing. Each of those steps is an object that you can inspect and, as the last module of this level shows, replace. This lesson follows one import from start to finish.",
  objectives: ["Explain what happens when a module is imported", "Use sys.modules to see the cache, and sys.path to see where Python searches", "Read a module spec, and name the finder and the loader that made it", "Import a module by name at run time with importlib", "Say why importing runs the module’s code exactly once, and how to reload it"],
  parts: [
    part("steps", "What import does", 3,
      p("When you write import name, Python does four things. It looks in sys.modules, a dictionary of the modules already loaded, and if the name is there, it uses that and stops. If not, it asks each finder in sys.meta_path to find the module, and the first one that knows it returns a module spec: a description of where it is and how to load it. The loader named in the spec creates the module object and executes its code, to fill its namespace. And the module is stored in sys.modules, and bound to a name in the importing code."),
      code(`import importlib.util
import sys

print("json" in sys.modules)
import json
print("json" in sys.modules, sys.modules["json"] is json)

spec = importlib.util.find_spec("json")
print(spec.name, spec.origin.endswith("__init__.py"))
print(type(spec.loader).__name__, spec.submodule_search_locations is not None)
print("PathFinder" in [getattr(finder, "__name__", type(finder).__name__) for finder in sys.meta_path])`, `False
True True
json True
SourceFileLoader True
True`, { filename: "spec_demo.py", note: "The json module was not loaded until the import statement. The spec says that it is the file __init__.py of a package, which is what submodule_search_locations being set means, and that the loader reads Python source files. The finders in sys.meta_path include one that searches sys.path, called PathFinder." }),
    ),
    part("path", "Where Python searches", 3,
      p("The finder that searches the file system looks through the folders listed in sys.path, in order. The first is the folder of the script that you ran, then the folders in the PYTHONPATH environment variable, then the standard library and the site-packages of the environment. The first match wins, which is why a file of your own called random.py hides the real random, as Module 20 warned. Here is a module made on the spot in a temporary folder, to show the whole sequence."),
      code(`import importlib
import sys
import tempfile
from pathlib import Path

with tempfile.TemporaryDirectory() as folder:
    Path(folder, "hello_mod.py").write_text("print('loading hello_mod')\\nVALUE = 42\\n")
    sys.path.insert(0, folder)

    import hello_mod
    import hello_mod as again
    print(hello_mod.VALUE, again is hello_mod, "hello_mod" in sys.modules)

    importlib.reload(hello_mod)
    sys.path.remove(folder)

del sys.modules["hello_mod"]`, `loading hello_mod
42 True True
loading hello_mod`, { filename: "import_once.py", note: "The message appeared when the module was first imported, and not for the second import, which found it in sys.modules. importlib.reload ran the module’s code again, in the same module object." }),
      p("That is the rule: importing a module runs its code once. Whatever the code does at the top level, such as defining names or printing, happens at the first import, and later imports only get the finished module."),
    ),
    part("dynamic", "Importing by name, and making modules", 4,
      p("The import statement needs a name that you write in the source. importlib.import_module takes the name as a string, which is how plug-in systems load modules that they were told about at run time. And a module is only an object, so you can make one with types.ModuleType, fill it in and put it in sys.modules, and then import it like any other."),
      code(`import importlib
import sys
import types

math_module = importlib.import_module("math")
print(math_module.sqrt(16), math_module is sys.modules["math"])

virtual = types.ModuleType("virtual")
virtual.GREETING = "made at run time"
sys.modules["virtual"] = virtual

import virtual as v
print(v.GREETING, v.__name__)`, `4.0 True
made at run time virtual`, { filename: "dynamic_demo.py", note: "The second import found virtual in sys.modules and never looked on disk. A module is a namespace with a name, and nothing more is needed." }),
      under("Attributes of every module", p("A module has __name__, the name it was imported under, which is __main__ for the script that you run. It has __spec__, the spec that loaded it, and __file__, if it came from a file. The if __name__ == \"__main__\" test of Module 8 is a test of the first of these, and it works because the script that you run is registered in sys.modules under the name __main__.")),
    ),
    part("next", "Why it matters", 2,
      ul(
        t("Start-up time", "Every import at the top of a program runs that module’s code. Importing a heavy module only inside the function that needs it can speed up a tool’s start."),
        t("Circular imports", "If two modules import each other, the second finds the first half-loaded in sys.modules, and may find that a name is not there yet. Move the shared part into a third module."),
        t("Testing and plug-ins", "Replacing an entry in sys.modules, or loading by name, lets tests and plug-in systems control what code is used."),
      ),
    ),
  ],
  mistakes: [
    t("Expecting a second import to run the code again", "It finds the module in sys.modules. Use importlib.reload to run it again, with care."),
    t("Changing sys.path and not restoring it", "A folder that you add stays on the path for the rest of the program. Remove it when you are done."),
    t("Naming your file after a module that you need", "The folder of your script is first on sys.path, so your file hides the real one."),
    t("Doing slow work at the top level of a module", "It runs for everyone who imports the module. Put it in a function."),
    t("Relying on reload to update other modules", "Names that other modules took earlier with from module import name keep the old objects."),
  ],
  exercises: [
    ex("predict-cache", "predict", "A module that was never on disk", "What does this print?",
      `import sys
import types

made = types.ModuleType("m1")
sys.modules["m1"] = made

import m1

print(m1 is made, "m1" in sys.modules)
del sys.modules["m1"]
print("m1" in sys.modules)`, "True True\nFalse", ["import looks in sys.modules first."],
      `import sys
import types

made = types.ModuleType("m1")
sys.modules["m1"] = made

import m1

print(m1 is made, "m1" in sys.modules)
del sys.modules["m1"]
print("m1" in sys.modules)`, "The import found the entry in sys.modules and bound it, without looking on disk. Deleting the entry makes the next import search again.", { filename: "e1.py" }),
    ex("predict-name", "predict", "What is __name__?", "What does this print when it is run as a script?",
      `import json

print(__name__, json.__name__)`, "__main__ json", ["The script that you run is named __main__."],
      `import json

print(__name__, json.__name__)`, "The running script is registered as __main__, and an imported module has its own name.", { filename: "e2.py" }),
    ex("fix-lazy", "fix", "A heavy import used once", "The module statistics is imported at the top, but used only in one function. Move the import inside the function, so that the program prints 2.5 and statistics is not loaded until it is needed. Run in a fresh process, it should print False and then 2.5.",
      `import statistics
import sys

def middle(numbers):
    return statistics.median(numbers)

print("statistics" in sys.modules)
print(middle([1, 2, 3, 4]))`, "False\n2.5", ["Move the import line into the function."],
      `import sys

def middle(numbers):
    import statistics
    return statistics.median(numbers)

print("statistics" in sys.modules)
print(middle([1, 2, 3, 4]))`, "An import inside a function runs when the function first runs. Later calls find the module in sys.modules, and cost very little.", { filename: "e3.py", verify: false, reason: "Other modules may have loaded statistics already in some setups, so the first line is not guaranteed." }),
    ex("complete-import", "complete", "Import by name", "Replace the underscores with the importlib function that imports a module from its name as text. It should print 3.0.",
      `import importlib

module = importlib.___("math")
print(module.sqrt(9))`, "3.0", ["It has the words import and module in its name."],
      `import importlib

module = importlib.import_module("math")
print(module.sqrt(9))`, "import_module takes the name as a string, so the name can come from data.", { filename: "e4.py" }),
    ex("build-loader", "build", "Call a function by its dotted path", "Write call_by_path(path, *args) that takes a text such as math.sqrt, imports the module part with importlib, finds the function in it and calls it with the arguments. call_by_path(\"math.sqrt\", 16) is 4.0.",
      `import importlib

def call_by_path(path, *args):
    ...

print(call_by_path("math.sqrt", 16), call_by_path("os.path.join", "a", "b"))`, "4.0 a/b", ["rpartition(\".\") splits the module path from the function name.", "os.path.join gives a/b on Linux and macOS, and a\\\\b on Windows, so compare with os.path.join in tests."],
      `import importlib

def call_by_path(path, *args):
    """Import the module part of a dotted path, and call the function in it."""
    module_name, _, function_name = path.rpartition(".")
    function = getattr(importlib.import_module(module_name), function_name)
    return function(*args)

print(call_by_path("math.sqrt", 16), call_by_path("os.path.join", "a", "b"))`, "A plug-in system works like this: it is given the name of a function as text, in a settings file perhaps, and loads it when it is needed.", { filename: "e5.py", verify: false, reason: "The second result depends on the operating system.", starter: `import importlib\n\n\ndef call_by_path(path, *args):\n    """Import the module part of a dotted path, and call the function in it."""\n    ...`, tests: `def test_math(self):\n    self.assertEqual(ex.call_by_path("math.sqrt", 16), 4.0)\n\ndef test_nested_module(self):\n    import os\n    self.assertEqual(ex.call_by_path("os.path.join", "a", "b"), os.path.join("a", "b"))\n\ndef test_unknown_module(self):\n    with self.assertRaises(ModuleNotFoundError):\n        ex.call_by_path("no_such_module_xyz.f")` }),
    ex("challenge-temp-module", "challenge", "Load a module from a file", "Write load_module(path) that loads a Python file as a module without putting its folder on sys.path, using importlib.util.spec_from_file_location and module_from_spec, and returns the module. The module’s name is the file’s stem. For a file greeting.py that contains MESSAGE = 'hi', load_module(path).MESSAGE is hi. The demonstration makes the file in a temporary folder.",
      `import importlib.util
import tempfile
from pathlib import Path

def load_module(path):
    ...

with tempfile.TemporaryDirectory() as folder:
    file = Path(folder, "greeting.py")
    file.write_text("MESSAGE = 'hi'\\n")
    module = load_module(file)
    print(module.MESSAGE, module.__name__)`, "hi greeting", ["spec_from_file_location(name, path) makes the spec.", "module_from_spec makes the module, and spec.loader.exec_module(module) runs its code."],
      `import importlib.util
import tempfile
from pathlib import Path

def load_module(path):
    """Load the Python file at path as a module, and return it."""
    path = Path(path)
    spec = importlib.util.spec_from_file_location(path.stem, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

with tempfile.TemporaryDirectory() as folder:
    file = Path(folder, "greeting.py")
    file.write_text("MESSAGE = 'hi'\\n")
    module = load_module(file)
    print(module.MESSAGE, module.__name__)`, "These are the three steps that the import system performs: find a spec, create the module, and execute it. Doing them by hand loads a file from anywhere, and leaves sys.modules alone, so that nothing else sees the module.", { filename: "e6.py", starter: `import importlib.util\nfrom pathlib import Path\n\n\ndef load_module(path):\n    """Load the Python file at path as a module, and return it."""\n    ...`, tests: `def test_loads_a_file(self):\n    import tempfile\n    from pathlib import Path\n    with tempfile.TemporaryDirectory() as folder:\n        file = Path(folder, "tmp_mod_for_test.py")\n        file.write_text("MESSAGE = 'hi'\\n")\n        module = ex.load_module(file)\n        self.assertEqual((module.MESSAGE, module.__name__), ("hi", "tmp_mod_for_test"))\n\ndef test_not_in_sys_modules(self):\n    import sys\n    import tempfile\n    from pathlib import Path\n    with tempfile.TemporaryDirectory() as folder:\n        file = Path(folder, "tmp_mod_hidden.py")\n        file.write_text("X = 1\\n")\n        ex.load_module(file)\n        self.assertNotIn("tmp_mod_hidden", sys.modules)` }),
  ],
  takeaways: ["import checks sys.modules, then asks the finders in sys.meta_path for a spec, a loader runs the module’s code, and the module is cached.", "The file finder searches sys.path in order, and the first match wins.", "A module’s code runs once, at the first import. importlib.reload runs it again.", "importlib.import_module imports by name from a string, and a module can be made by hand and put in sys.modules.", "A module spec records the name, the origin and the loader, and spec_from_file_location with module_from_spec loads a file without touching sys.path."],
  next: { id: "m22-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "The import system", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/import.html", note: "Finders, loaders, specs, sys.modules and sys.path." }, { title: "importlib: the implementation of import", author: "Python Software Foundation", url: "https://docs.python.org/3/library/importlib.html", note: "import_module, reload and the utilities for specs." }],
});
