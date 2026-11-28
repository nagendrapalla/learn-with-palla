import { review, q, qs } from "./_kit.js";

export default review({
  id: "m32-review", module: 32,
  title: "Module 32 review: check yourself and build a plugin framework",
  intro: "You have finished the four lessons of Module 32. This page pulls them together: a recap, a small plugin framework that uses subclass registration, a protocol, a module loaded from text and injected arguments, a real-world case about annotations in Python 3.14, and a quiz.",
  objectives: ["Recall the main ideas of Module 32 without looking back", "Build a framework that combines registration, protocols, dynamic loading and inspection", "See how Python changed the way that annotations are evaluated, and why", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m32-typing", "m32-metaprogramming", "m32-import-hooks", "m32-c-api"],
  notes: ["Hints are information. Protocols describe shape. Generics keep type relations.", "type(), __init_subclass__, class decorators and inspect.", "import_module, find_spec, finders on sys.meta_path, and modules from text.", "ctypes with declared types, memoryview, and the C API."],
  project: {
    short: "a plugin framework", block: {
      title: "Plugin framework",
      goal: "Write a framework in which plugins register themselves by being defined, are checked against a protocol, can be loaded from text, and in which a function can be called with arguments chosen by name from what is available.",
      requirements: ["Starts with a docstring, and each class and function has one", "A runtime_checkable Protocol named Transform with a run method", "A Plugin base class whose __init_subclass__ registers each subclass, under its lower-case name or a name keyword", "module_from_source builds a module from text, without adding it to sys.modules", "load_text_plugin finds the Plugin subclass in a module built from text", "call_with_injection reads the signature of a function, and calls it with the named arguments, raising TypeError for any it cannot provide", "main prints the registered names, two pipelines, the names after loading from text, and two injected calls"],
      steps: ["Write the Protocol and the Plugin base class.", "Define two plugins, one with a name keyword.", "Write module_from_source and load_text_plugin.", "Write call_with_injection with inspect.signature.", "Write pipeline, and main, and compare with the sample."],
      starter: { filename: "plugins.py", code: `"""..."""\nimport importlib.util\nimport inspect\nfrom typing import Protocol, runtime_checkable\n\n\n@runtime_checkable\nclass Transform(Protocol):\n    ...\n` },
      stretch: ["Refuse plugins that do not fit the Transform protocol, with a clear error.", "Load plugins from a folder of files, using importlib.util.spec_from_file_location.", "Add an allowed list, so that text plugins can only be loaded from approved names."],
      solution: { filename: "plugins.py", output: `registered: ['rev', 'upper']
pipeline: CBA
after loading text: ['exclaim', 'rev', 'upper']
pipeline: HI!
injected: 3 x go
refused: cannot provide ['count']`, code: `"""A small plugin framework: registration, protocol checks, text-loaded plugins and injected arguments."""
import importlib.util
import inspect
from typing import Protocol, runtime_checkable


@runtime_checkable
class Transform(Protocol):
    """Anything with a run method can be used as a transform."""

    def run(self, text: str) -> str: ...


class Plugin:
    """Base class. Each subclass registers itself under its name."""

    registry = {}

    def __init_subclass__(cls, name=None, **kwargs):
        super().__init_subclass__(**kwargs)
        Plugin.registry[name or cls.__name__.lower()] = cls


class Upper(Plugin):
    def run(self, text):
        return text.upper()


class Reverse(Plugin, name="rev"):
    def run(self, text):
        return text[::-1]


def module_from_source(name, source):
    """Build a module from trusted source text, without registering it."""
    spec = importlib.util.spec_from_loader(name, loader=None)
    module = importlib.util.module_from_spec(spec)
    exec(source, module.__dict__)
    return module


def load_text_plugin(source):
    """Load a plugin written as text. Only use text that you trust."""
    module = module_from_source("text_plugin", source)
    for value in vars(module).values():
        if isinstance(value, type) and issubclass(value, Plugin) and value is not Plugin:
            return value


def call_with_injection(function, available):
    """Call function with the arguments it names, taken from the available values."""
    wanted = inspect.signature(function).parameters
    missing = [name for name in wanted if name not in available]
    if missing:
        raise TypeError(f"cannot provide {missing}")
    return function(**{name: available[name] for name in wanted})


def pipeline(names, text):
    for name in names:
        plugin = Plugin.registry[name]()
        assert isinstance(plugin, Transform)
        text = plugin.run(text)
    return text


def main():
    print("registered:", sorted(Plugin.registry))
    print("pipeline:", pipeline(["upper", "rev"], "abc"))

    load_text_plugin("""
from __main__ import Plugin
class Exclaim(Plugin):
    def run(self, text):
        return text + '!'
""")
    print("after loading text:", sorted(Plugin.registry))
    print("pipeline:", pipeline(["exclaim", "upper"], "hi"))

    def report(text, count):
        return f"{count} x {text}"

    print("injected:", call_with_injection(report, {"count": 3, "text": "go", "unused": 0}))
    try:
        call_with_injection(report, {"text": "go"})
    except TypeError as error:
        print("refused:", error)


if __name__ == "__main__":
    main()` },
      solutionNote: "Defining a class is enough to register it, which is the idea behind many plugin systems. The module from text runs trusted source, and the code says so. The injection function is how frameworks decide what to pass to your functions, from their parameter names. There are many correct answers.",
    },
  },
  real: {
    lead: "Type hints began as plain annotations that Python evaluated and stored, and for a long time there were two competing ideas of how to make them cheaper and more flexible. How Python 3.14 settled that shows how a feature of this module evolves. This module helps in four everyday ways.",
    helps: [
      { title: "Reading library code", text: "Frameworks use metaclass-like hooks, protocols and dynamic imports, and you can now follow them." },
      { title: "Better design", text: "You know the light tools, and can avoid the heavy ones." },
      { title: "Typed code", text: "You can describe interfaces precisely, and know what is checked and what is not." },
      { title: "Reaching C", text: "You know the ways across the boundary and their costs." },
    ],
    title: "Annotations become lazy in Python 3.14",
    text: ["Before Python 3.14, an annotation such as x: SomeClass was evaluated when the function was defined, so the name had to exist at that moment. That made forward references awkward, and people wrote them as strings. An earlier proposal, PEP 563, stored all annotations as strings, with a special import at the top of a module.", "PEP 649 took another route, and Python 3.14 implements it, with PEP 749 adding the details. Annotations are not evaluated when the function is defined, but are kept as code that runs when somebody reads them. A name used in an annotation can be defined later, and a program that never reads its annotations does not pay for them. The new annotationlib module reads annotations in several formats, including the source text of the annotation.", "The lesson example shows the effect: a function annotated with a name that does not exist can be defined, and its annotations can be read as strings. It is a change in how a language feature is evaluated, made with great care for the many libraries that read annotations at run time."],
    takeaway: "Annotations are data. How and when they are evaluated matters to every library that reads them, and the language has changed that more than once.",
    tryIt: ["Run the lazy annotations example from Lesson 163 on Python 3.14 or later, and on an earlier version if you have one.", "Read the documentation of annotationlib, and list its formats.", "Look at a library that you use, such as dataclasses, and see how it reads annotations."],
  },
  takeaways: ["Hints are information for checkers, and the interpreter does not enforce them.", "Classes can be made and registered while the program runs, with simple tools.", "Import can be changed, and must be handled with care.", "ctypes and memoryview cross into C and share memory.", "Use these tools last, and hide them from the users of your code."],
  next: { id: "m32-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas." },
  references: [
    { title: "PEP 649: deferred evaluation of annotations using descriptors", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0649/", note: "The design that 3.14 implements." },
    { title: "annotationlib: functionality for introspecting annotations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/annotationlib.html", note: "Reading annotations in several formats." },
  ],
  quiz: [
    q("concept", "Does Python check type hints when a program runs?", ["Yes, always", "No, they are stored only", "Only for functions", "Only in debug mode"], 1, "A checker such as mypy checks them."),
    q("concept", "What does a Protocol describe?", ["A network protocol", "An interface by shape", "A base class that must be inherited", "A metaclass"], 1, "Structural typing."),
    q("concept", "What is def first[T](items: list[T]) -> T?", ["An error", "A generic function, in the syntax of 3.12", "A decorator", "A class"], 1, "T links the argument and the result."),
    q("concept", "What does type('A', (), {}) do?", ["Returns the type of A", "Creates a new class named A", "Raises", "Imports A"], 1, "A class statement in function form."),
    q("concept", "When does __init_subclass__ run?", ["When an instance is made", "When a subclass is defined", "At exit", "When a method is called"], 1, "On the base class."),
    q("concept", "What must you set for a ctypes function?", ["Nothing", "argtypes and restype", "A timeout", "A lock"], 1, "Otherwise integers are assumed."),
    q("concept", "What does slicing a memoryview do?", ["Copies the bytes", "Makes another window, with no copy", "Raises", "Converts to str"], 1, "Writes show in the original."),
    qs("A function needs to call a C function that takes a double and returns a double.", "What should you do?", ["Nothing special", "Set argtypes and restype to c_double", "Use strings", "Use memoryview"], 1, "The default is int."),
    qs("An application should use a library if it is installed, and a plain fallback if not.", "Which tool checks?", ["import and try", "importlib.util.find_spec", "sys.argv", "gc"], 1, "It returns None if missing."),
    qs("A plugin name comes from a web form, and the code calls importlib.import_module on it.", "What is wrong?", ["Nothing", "The user can choose any module to load", "It is slow", "It is not allowed"], 1, "Check against an allowed list."),
    qs("Many classes must register themselves in a table when defined.", "What is the simplest tool?", ["A metaclass", "__init_subclass__ on a base class", "exec", "A global function"], 1, "Less machinery."),
    q("advanced", "What does PEP 649 change in Python 3.14?", ["Annotations are evaluated lazily", "Annotations are removed", "Annotations are enforced", "Annotations become strings always"], 0, "Read with annotationlib."),
    q("advanced", "What must a finder return for a name that is not its own?", ["An error", "None", "An empty module", "True"], 1, "So that other finders can try."),
    q("advanced", "What is the stable ABI?", ["A type checker", "A limited C API that stays compatible across Python versions", "A Python version", "A kind of cache"], 1, "PEP 384."),
    q("advanced", "Which has no build step and calls an existing C library?", ["Cython", "A C extension", "ctypes", "Rust bindings"], 2, "At the cost of declaring the types yourself."),
  ],
});
