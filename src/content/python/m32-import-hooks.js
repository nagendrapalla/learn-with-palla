// Module 32, Lesson 165: Import hooks and dynamic loading.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m32-import-hooks", n: 165, module: 32,
  title: "Import hooks: finders, loaders and loading code on demand",
  subtitle: "importlib, import_module, find_spec, sys.meta_path, writing a finder and a loader, plugin discovery and the risks",
  intro: "In Module 22 you saw that import is a sequence of steps: find the module, load it, put it in sys.modules. Each step is open to change. importlib lets you import by a name that you computed, and a hook on sys.meta_path lets you decide where modules come from, so that they can come from a database, a zip file, an archive, or from nowhere at all. This is how plugin systems and many tools work. It is also a place where you must be careful about what you load.",
  objectives: ["Import a module by name with importlib.import_module", "Check whether a module exists with importlib.util.find_spec", "Write a finder and a loader and install them on sys.meta_path", "Build a module object from source text", "Describe the risks of loading code dynamically"],
  parts: [
    part("dynamic", "Importing by name, and checking first", 4,
      p("importlib.import_module(name) imports a module whose name is a string, which is what a plugin system needs: the name comes from a configuration file. importlib.util.find_spec(name) says whether a module can be found, without importing it, and returns None if it cannot. It is the clean way to treat a dependency as optional."),
      code(`import importlib
import importlib.util

module = importlib.import_module("json")
print(module.__name__, module.dumps([1]))

spec = importlib.util.find_spec("json")
print(spec.name, spec.origin.endswith("__init__.py"))

print(importlib.util.find_spec("no_such_module_xyz"))

def optional(name):
    return importlib.import_module(name) if importlib.util.find_spec(name) else None

print(optional("no_such_module_xyz"), optional("math").pi > 3)`, `json [1]
json True
None
None True`, { filename: "dynamic_import.py", note: "find_spec returned None for a module that does not exist, without raising. The optional helper imports only what is available." }),
    ),
    part("hook", "A finder and a loader", 4,
      p("When you write import name, Python asks each finder in sys.meta_path to find the module. A finder has find_spec(name, path, target), and returns a ModuleSpec if it can provide the module, or None to let the next finder try. The spec names a loader, which makes the module object with create_module, and fills it with exec_module. The finder below provides a module that exists only in memory."),
      code(`import importlib.abc
import importlib.machinery
import sys

SOURCES = {"virtual_math": "def triple(n):\\n    return n * 3\\n"}

class MemoryFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def find_spec(self, name, path, target=None):
        if name in SOURCES:
            return importlib.machinery.ModuleSpec(name, self)
        return None

    def create_module(self, spec):
        return None

    def exec_module(self, module):
        exec(SOURCES[module.__name__], module.__dict__)

finder = MemoryFinder()
sys.meta_path.insert(0, finder)
try:
    import virtual_math
    print(virtual_math.triple(5), virtual_math.__spec__.name)
finally:
    sys.meta_path.remove(finder)
    sys.modules.pop("virtual_math", None)

try:
    import virtual_math
except ModuleNotFoundError:
    print("gone again")`, `15 virtual_math
gone again`, { filename: "finder_demo.py", note: "The finder claimed a name that no file has, and the loader ran the source text inside the new module. create_module returning None means that the default module object is used. The hook was removed in finally, so that it does not outlive the demonstration." }),
    ),
    part("risks", "Modules from text, and the risks", 4,
      p("You can also build a module object by hand. importlib.util.spec_from_loader and module_from_spec make an empty module, and exec fills it. This is how a program can load a user’s script as a module, or generate a module from a template. All of these run code with the full rights of your program, so only load code from sources that you trust, and never from a name that a user chose without checking it against a list of what is allowed."),
      code(`import importlib.util

spec = importlib.util.spec_from_loader("generated", loader=None)
module = importlib.util.module_from_spec(spec)
exec("VALUE = 6 * 7\\ndef describe():\\n    return f'value is {VALUE}'", module.__dict__)
print(module.VALUE, module.describe())

ALLOWED = {"json", "csv"}

def load_plugin(name):
    if name not in ALLOWED:
        raise ValueError(f"plugin {name!r} is not allowed")
    return importlib.import_module(name)

print(load_plugin("csv").__name__)
try:
    load_plugin("os")
except ValueError as error:
    print(error)`, `42 value is 42
csv
plugin 'os' is not allowed`, { filename: "module_from_text.py", note: "A module made from text has its own namespace, and is not in sys.modules unless you put it there. The plugin loader accepts only names from a fixed list." }),
      ul(
        t("Dynamic imports run code", "Importing a module executes its top-level statements."),
        t("Never import a name from untrusted input", "An attacker could pick a module with side effects, or one that they placed on the path."),
        t("Hooks are global", "A finder on sys.meta_path affects every import, in every thread. Remove it when you are done, and keep it narrow."),
        t("Prefer the standard tools", "Entry points, importlib.metadata and plain configuration make plugin systems that other people can follow."),
      ),
    ),
  ],
  mistakes: [
    t("Using __import__ or exec for plugins", "import_module is clearer, and find_spec checks first."),
    t("A finder that handles too many names", "Return None for everything that is not yours, so that other finders work."),
    t("Forgetting to clean up sys.modules and sys.meta_path in tests", "State leaks into other tests."),
    t("Importing user-chosen names", "Check against an allowed list."),
    t("Making import hooks too clever", "They are hard to debug. Use them when nothing simpler works."),
  ],
  exercises: [
    ex("predict-find-spec", "predict", "Does it exist?", "What does this print?",
      `import importlib.util

print(importlib.util.find_spec("math") is not None, importlib.util.find_spec("surely_not_a_module") is None)`, "True True", ["None means not found."],
      `import importlib.util

print(importlib.util.find_spec("math") is not None, importlib.util.find_spec("surely_not_a_module") is None)`, "find_spec returns a spec for a module that exists, and None when it does not.", { filename: "e1.py" }),
    ex("predict-cache", "predict", "Imports are cached", "What does this print?",
      `import importlib
import sys

a = importlib.import_module("json")
b = importlib.import_module("json")
print(a is b, sys.modules["json"] is a)`, "True True", ["sys.modules holds each module once."],
      `import importlib
import sys

a = importlib.import_module("json")
b = importlib.import_module("json")
print(a is b, sys.modules["json"] is a)`, "The first import stored the module in sys.modules, and the second found it there.", { filename: "e2.py" }),
    ex("fix-optional", "fix", "An optional dependency", "This crashes when the module is missing. Use find_spec to check first, so that it prints without fancy.",
      `import importlib

fancy = importlib.import_module("surely_not_a_module")
print("with fancy")`, "without fancy", ["Test with find_spec before importing."],
      `import importlib
import importlib.util

if importlib.util.find_spec("surely_not_a_module"):
    fancy = importlib.import_module("surely_not_a_module")
    print("with fancy")
else:
    print("without fancy")`, "Checking first makes the dependency optional, with a plain fallback.", { filename: "e3.py", verify: false, reason: "The starting code raises ModuleNotFoundError." }),
    ex("complete-import-module", "complete", "Import by name", "Replace the underscores with the importlib function that imports a module from its name as a string. It should print 3.0.",
      `import importlib

math = importlib.___("math")
print(math.sqrt(9))`, "3.0", ["It is the same as an import statement, as a function."],
      `import importlib

math = importlib.import_module("math")
print(math.sqrt(9))`, "import_module gives the module object, just as the import statement would.", { filename: "e4.py" }),
    ex("build-from-text", "build", "A module from source text", "Write module_from_source(name, source) that builds and returns a new module object with the given name, with the source executed in its namespace, without adding it to sys.modules. module_from_source(\"m\", \"X = 2\\ndef f():\\n    return X * 5\").f() is 10.",
      `import importlib.util

def module_from_source(name, source):
    ...

m = module_from_source("m", "X = 2\\ndef f():\\n    return X * 5")
print(m.f(), m.__name__)`, "10 m", ["spec_from_loader with loader=None, then module_from_spec.", "exec with module.__dict__."],
      `import importlib.util

def module_from_source(name, source):
    """Make a module object from source text, without registering it."""
    spec = importlib.util.spec_from_loader(name, loader=None)
    module = importlib.util.module_from_spec(spec)
    exec(source, module.__dict__)
    return module

m = module_from_source("m", "X = 2\\ndef f():\\n    return X * 5")
print(m.f(), m.__name__)`, "The module has its own namespace, so its names cannot clash with yours. Only run source that you trust.", { filename: "e5.py", starter: `import importlib.util\n\n\ndef module_from_source(name, source):\n    """Make a module object from source text, without registering it."""\n    ...`, tests: `def test_function_works(self):\n    m = ex.module_from_source("m", "X = 2\\ndef f():\\n    return X * 5")\n    self.assertEqual(m.f(), 10)\n    self.assertEqual(m.__name__, "m")\n\ndef test_not_registered(self):\n    import sys\n    ex.module_from_source("never_registered_mod", "A = 1")\n    self.assertNotIn("never_registered_mod", sys.modules)\n\ndef test_separate_namespaces(self):\n    a = ex.module_from_source("a", "V = 1")\n    b = ex.module_from_source("b", "V = 2")\n    self.assertEqual((a.V, b.V), (1, 2))` }),
    ex("challenge-finder", "challenge", "A finder for templates", "Write a class TemplateFinder (a MetaPathFinder and Loader) that provides modules whose names start with config_ from a dictionary TEMPLATES of name to dictionary, by setting each key as an attribute of the module. Provide a function use(templates) that installs the finder, imports config_dev, reads its DEBUG value, removes the finder and the module, and returns the value. With {\"config_dev\": {\"DEBUG\": True}} it returns True.",
      `import importlib
import importlib.abc
import importlib.machinery
import sys

class TemplateFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def __init__(self, templates):
        self.templates = templates

    def find_spec(self, name, path, target=None):
        ...

    def create_module(self, spec):
        return None

    def exec_module(self, module):
        ...

def use(templates):
    ...

print(use({"config_dev": {"DEBUG": True}}))`, "True", ["Return a ModuleSpec(name, self) for names in templates, and None otherwise.", "In exec_module, vars(module).update(...)."],
      `import importlib
import importlib.abc
import importlib.machinery
import sys

class TemplateFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    """Provides modules named config_* from a dictionary."""

    def __init__(self, templates):
        self.templates = templates

    def find_spec(self, name, path, target=None):
        if name in self.templates:
            return importlib.machinery.ModuleSpec(name, self)
        return None

    def create_module(self, spec):
        return None

    def exec_module(self, module):
        vars(module).update(self.templates[module.__name__])

def use(templates):
    """Install the finder, import config_dev, read DEBUG, and clean up."""
    finder = TemplateFinder(templates)
    sys.meta_path.insert(0, finder)
    try:
        module = importlib.import_module("config_dev")
        return module.DEBUG
    finally:
        sys.meta_path.remove(finder)
        sys.modules.pop("config_dev", None)

print(use({"config_dev": {"DEBUG": True}}))`, "The finder claimed only the names in its dictionary, and returned None for everything else. The finally block removes both the finder and the module, so nothing leaks.", { filename: "e6.py", starter: `import importlib\nimport importlib.abc\nimport importlib.machinery\nimport sys\n\n\nclass TemplateFinder(importlib.abc.MetaPathFinder, importlib.abc.Loader):\n    """Provides modules named config_* from a dictionary."""\n\n    def __init__(self, templates):\n        self.templates = templates\n\n    def find_spec(self, name, path, target=None):\n        ...\n\n    def create_module(self, spec):\n        return None\n\n    def exec_module(self, module):\n        ...\n\n\ndef use(templates):\n    """Install the finder, import config_dev, read DEBUG, and clean up."""\n    ...`, tests: `def test_use(self):\n    self.assertIs(ex.use({"config_dev": {"DEBUG": True}}), True)\n\ndef test_cleans_up(self):\n    import sys\n    before = list(sys.meta_path)\n    ex.use({"config_dev": {"DEBUG": False}})\n    self.assertEqual(list(sys.meta_path), before)\n    self.assertNotIn("config_dev", sys.modules)\n\ndef test_other_names_untouched(self):\n    f = ex.TemplateFinder({"config_dev": {}})\n    self.assertIsNone(f.find_spec("json", None))\n    self.assertIsNotNone(f.find_spec("config_dev", None))` }),
  ],
  takeaways: ["import_module imports by a string name, and find_spec checks whether a module exists without importing it.", "A finder on sys.meta_path answers find_spec with a ModuleSpec, and a loader makes and fills the module.", "A finder must return None for names that are not its own, and be removed when its job is done.", "A module can be built from text with spec_from_loader, module_from_spec and exec.", "Dynamic imports run code, so load only from trusted sources, and check names against a list."],
  next: { id: "m32-c-api", connection: "The last lesson of the module looks across the boundary to C: calling C libraries, sharing memory, and what an extension module is." },
  references: [{ title: "importlib: the implementation of import", author: "Python Software Foundation", url: "https://docs.python.org/3/library/importlib.html", note: "import_module, finders, loaders and specs." }, { title: "The import system", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/import.html", note: "How import works, and sys.meta_path." }],
});
