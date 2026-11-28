import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m32-interview", module: 32,
  title: "Module 32 interview questions: Advanced Python Language Features",
  about: "advanced language features",
  basic: [
    a("Does Python enforce type hints?", "basic", ["No. Annotations are stored on the function or class, and the interpreter does not check them. A tool such as mypy or pyright checks them statically, and a validation library can use them at run time."], code("def add(a: int, b: int) -> int:\n    return a + b\n\nprint(add('x', 'y'))", "xy")),
    a("What is a Protocol?", "basic", ["A class that describes an interface by the methods it needs. Any class that has them fits, without inheriting from it. It is structural typing, the static form of duck typing."]),
    a("What does type(name, bases, namespace) do?", "basic", ["It creates a new class. A class statement is a shorthand for that call."]),
    a("What is ctypes for?", "basic", ["Calling functions in shared C libraries from Python, and describing C structures, without writing or compiling C."]),
    a("What does importlib.import_module do?", "basic", ["It imports a module whose name is a string, for example one read from a configuration file, and returns the module."]),
  ],
  intermediate: [
    a("What is the difference between nominal and structural typing?", "intermediate", ["In nominal typing, a class is a subtype because it declares so, by inheritance. In structural typing it is a subtype because it has the right members. Protocols are structural, and ordinary classes are nominal."]),
    a("What is __init_subclass__, and when is it better than a metaclass?", "intermediate", ["A method called on a base class each time a subclass is defined. It covers common needs, such as registering subclasses or validating them, with less machinery and fewer conflicts than a metaclass."]),
    a("What do argtypes and restype do in ctypes?", "intermediate", ["They tell ctypes the types of the arguments and of the result of a C function. Without them everything is treated as an integer, which gives wrong results or crashes for floats, pointers and 64-bit values."]),
    a("What does a memoryview give you?", "intermediate", ["A window onto the memory of a bytes-like object, with no copy. Slicing a view makes another view, and writes show in the original if it is writable."]),
    a("What does find_spec do, and why is it useful?", "intermediate", ["importlib.util.find_spec(name) returns a spec if a module can be found, and None if not, without importing it. It is how to treat a dependency as optional."]),
  ],
  advanced: [
    a("How does an import hook work?", "advanced", ["Python asks each finder in sys.meta_path for a spec for the name. A finder returns a ModuleSpec with a loader, or None. The loader creates the module with create_module and fills it with exec_module. A finder must return None for names that are not its own."]),
    a("What changed about annotations in Python 3.14?", "advanced", ["They are evaluated lazily, as PEP 649 describes. A name used in an annotation need not exist when the function is defined, and the annotationlib module reads annotations in several formats. Before, annotations were evaluated at definition time unless written as strings."]),
    a("What is an extension module, and what is the stable ABI?", "advanced", ["An extension module is compiled code, in C or another language, that Python imports and that uses the C API. The stable ABI, from PEP 384, is a limited subset of the API that stays compatible across Python versions, so that one compiled module works with several."]),
    a("What are the risks of dynamic imports and exec?", "advanced", ["They run code with the full rights of the program. Never load names or text from an untrusted source, check names against a list of allowed ones, and remove hooks and modules that you added when done."]),
    a("When would you choose ctypes, cffi, Cython or a native extension?", "advanced", ["ctypes for a quick call into an existing C library, cffi for a cleaner interface to C, Cython for speeding up Python-like hot loops, and a native extension for a library with control over everything. First look for an existing package, and profile before any of them."]),
  ],
  takeaways: ["Explain what annotations are, and what a Protocol is.", "Create and register classes dynamically, and say when a metaclass is not needed.", "Write a finder and a loader, with safe handling of names.", "Call C with ctypes, with types declared, and share memory with memoryview.", "Describe the C API and the stable ABI."],
  references: [{ title: "typing", author: "Python Software Foundation", url: "https://docs.python.org/3/library/typing.html", note: "The typing module." }, { title: "The import system", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/import.html", note: "Finders and loaders." }],
});
