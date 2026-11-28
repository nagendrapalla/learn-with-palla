import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m22-interview", module: 22,
  title: "Module 22 interview questions: Python Internals and Execution Model",
  about: "Python internals",
  basic: [
    a("What happens when you run a Python file?", "basic", ["CPython tokenizes the text, parses it into an abstract syntax tree, compiles the tree to bytecode in a code object, and a virtual machine loop executes the bytecode. For imported modules, the bytecode is cached in a .pyc file."]),
    a("Is Python compiled or interpreted?", "basic", ["Both. The source is compiled to bytecode, and the bytecode is interpreted by a virtual machine. Bytecode is not machine code, and is specific to CPython and its version."]),
    a("What do compile, exec and eval do?", "basic", ["compile turns text into a code object. exec runs code for its effects, and eval works out one expression and returns it. Never use exec or eval on text from outside; ast.literal_eval reads literals safely."], code("import ast\n\nprint(ast.literal_eval('[1, 2]'))", "[1, 2]")),
    a("What is a frame?", "basic", ["The record of one running call: its code, current line, local variables and a link to the caller’s frame. The chain of frames is the call stack, and a traceback is a description of it."]),
    a("What does sys.modules do?", "basic", ["It is the cache of loaded modules. An import first looks there, so a module’s code runs only once. Deleting an entry makes the next import load it again."]),
  ],
  intermediate: [
    a("What is the abstract syntax tree used for?", "intermediate", ["It is the tree that the parser makes and the compiler reads. The ast module exposes it, so tools such as linters, formatters and test frameworks can analyse and rewrite code without running it."]),
    a("How does dis help you, and why not rely on its output?", "intermediate", ["It lists the bytecode of a function, which shows, for example, whether a name is a local or a global. Bytecode is an implementation detail of CPython and changes between versions, so a program should not depend on it."]),
    a("What is a code object, and how is it related to a function?", "intermediate", ["An immutable object holding bytecode, constants and the names that it uses. A function pairs a code object with its globals, defaults and closure cells. Many functions can share one code object."]),
    a("In what order does Python look up a name, and an attribute?", "intermediate", ["A name: local, enclosing functions, global, built-in. An attribute: data descriptors in the class and its parents, then the instance dictionary, then the class again for other attributes such as methods."]),
    a("What happens when you import a module that is already imported?", "intermediate", ["Python finds it in sys.modules and binds it, without running its code. importlib.reload runs it again in the same module object, but names that other modules already took keep the old objects."]),
    a("How would you load a plug-in whose name is only known at run time?", "intermediate", ["importlib.import_module(name) with the name as a string, or spec_from_file_location with module_from_spec and exec_module for a file at a given path."]),
  ],
  advanced: [
    a("Why does a property win over an entry in an instance’s __dict__?", "advanced", ["A property is a data descriptor, because it defines __set__. Attribute lookup checks for data descriptors on the class first, so they take priority over the instance dictionary. A method is a non-data descriptor, so the instance dictionary wins over it."]),
    a("What does the compiler decide that explains UnboundLocalError?", "advanced", ["Which names are local. Any name that is assigned in a function is local for the whole function, and gets a local slot, so a read before the assignment fails. A name that is only read is looked up in the enclosing scopes and globals."]),
    a("What is a circular import problem, and how do you solve it?", "advanced", ["Two modules import each other, so the second finds the first partly loaded in sys.modules, and a name that it needs may not exist yet. Move shared code to a third module, or import inside the function that needs it."]),
    a("What is a stack machine?", "advanced", ["A design in which instructions work on a stack of values: loads push values, operations pop their operands and push the result. CPython’s bytecode works this way, so a + b becomes push a, push b, add."]),
    a("Why is it dangerous to keep references to frames?", "advanced", ["A frame holds all its local variables, so keeping it alive keeps those objects alive, which can leak memory and make cycles. Debuggers and tracebacks hold frames, and code should drop references to them when finished."]),
  ],
  takeaways: ["Describe the five stages from text to execution.", "Explain what the ast module and dis are for, and why bytecode details must not be relied upon.", "State the lookup order for names and attributes.", "Explain how import finds, loads and caches a module.", "Say what a frame and a code object are."],
  references: [{ title: "The import system", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/import.html", note: "The full description of import." }, { title: "dis: disassembler for Python bytecode", author: "Python Software Foundation", url: "https://docs.python.org/3/library/dis.html", note: "Bytecode and its status as an implementation detail." }],
});
