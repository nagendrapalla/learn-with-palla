import { review, q, qs } from "./_kit.js";

export default review({
  id: "m22-review", module: 22,
  title: "Module 22 review: check yourself and build a code inspector",
  intro: "You have finished the five lessons of Module 22. This page pulls them together: a recap, a code inspector built on the syntax tree, a real-world case about what the interpreter’s design made possible in Python 3.11, and a quiz.",
  objectives: ["Recall the main ideas of Module 22 without looking back", "Build a tool that reads a program’s structure without running it", "See how knowledge of the execution model leads to a faster interpreter", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m22-execution-pipeline", "m22-ast", "m22-bytecode", "m22-frames-namespaces", "m22-import-system"],
  notes: ["Tokens, tree, bytecode, then the interpreter loop. compile makes, exec runs, eval gives a value, and eval on outside text is dangerous.", "ast.parse gives a tree, NodeVisitor reads it, NodeTransformer rewrites it, and unparse writes it back.", "A code object holds bytecode and names, dis lists the instructions, and bytecode changes between versions.", "A frame is one running call. Names are found local, enclosing, global, built-in, and attributes through data descriptors, the instance, then the class.", "import checks sys.modules, then finders and a loader, and the module’s code runs once."],
  project: {
    short: "a code inspector", block: {
      title: "Code inspector",
      goal: "Write a program that takes the source of a module as text and, without running it, reports its imports, and for every function, including methods, its qualified name, its parameters, its line and the plain functions that it calls.",
      requirements: ["Starts with a docstring, and each class and method has one", "An ast.NodeVisitor subclass with visit_Import, visit_ClassDef and visit_FunctionDef methods", "Methods are reported with the class name before the function name, as in Box.volume", "The calls of a function are the names of plain functions that it calls, found with ast.walk, sorted and without repeats", "Both visit_ClassDef and visit_FunctionDef call generic_visit, so that nested definitions are found", "The program does not import or run the code that it inspects"],
      steps: ["Parse the sample source and print the types of the nodes in its body.", "Write visit_Import and test it.", "Write visit_FunctionDef with the parameters and the line, and then the calls.", "Add the path of class names, so that methods get a qualified name.", "Print the report, and compare with the sample."],
      starter: { filename: "inspector.py", code: `"""..."""\nimport ast\n\nSOURCE = '''\nimport math\n\ndef area(radius):\n    return math.pi * radius ** 2\n\nclass Box:\n    def volume(self, w, h, d):\n        return w * h * d\n'''\n\n\nclass Inspector(ast.NodeVisitor):\n    ...\n` },
      stretch: ["Report the global names that each function reads, found from the Name nodes that are loaded and are not parameters or assigned locals.", "Count the lines of each function, from lineno to end_lineno.", "Use a NodeTransformer to add a print call at the start of every function, and unparse the result."],
      solution: { filename: "inspector.py", output: `imports: ['math']
area(radius) at line 4, calls []
describe(radius) at line 7, calls ['area']
Box.volume(self, w, h, d) at line 12, calls []`, code: `"""A small code inspector, built on the ast module."""
import ast

SOURCE = '''
import math

def area(radius):
    return math.pi * radius ** 2

def describe(radius):
    label = "circle"
    return f"{label} {area(radius):.1f}"

class Box:
    def volume(self, w, h, d):
        return w * h * d
'''


class Inspector(ast.NodeVisitor):
    """Collect the imports and the functions of a module, with the calls that each function makes."""

    def __init__(self):
        self.imports = []
        self.functions = []
        self._path = []

    def visit_Import(self, node):
        self.imports.extend(alias.name for alias in node.names)

    def visit_ClassDef(self, node):
        self._path.append(node.name)
        self.generic_visit(node)
        self._path.pop()

    def visit_FunctionDef(self, node):
        name = ".".join(self._path + [node.name])
        parameters = [arg.arg for arg in node.args.args]
        calls = sorted({
            child.func.id
            for child in ast.walk(node)
            if isinstance(child, ast.Call) and isinstance(child.func, ast.Name)
        })
        self.functions.append((name, parameters, node.lineno, calls))
        self._path.append(node.name)
        self.generic_visit(node)
        self._path.pop()


def main():
    inspector = Inspector()
    inspector.visit(ast.parse(SOURCE))
    print("imports:", inspector.imports)
    for name, parameters, line, calls in inspector.functions:
        print(f"{name}({', '.join(parameters)}) at line {line}, calls {calls}")


if __name__ == "__main__":
    main()` },
      solutionNote: "The tool reads the program as data, which is how linters and documentation generators work. The stack of class names is what turns volume into Box.volume. There are many correct answers.",
    },
  },
  real: {
    lead: "Understanding how the interpreter works is not only an exercise. The people who work on CPython use that understanding to make it faster, and learners benefit when they do. This module helps in four everyday ways.",
    helps: [
      { title: "Reading errors and behaviour", text: "Knowing about frames, namespaces and lookup order explains tracebacks, UnboundLocalError and surprising attribute behaviour." },
      { title: "Tools that read code", text: "The ast module is the base of linters, formatters and many testing tools, and now you can write one." },
      { title: "Flexible programs", text: "Loading modules by name, and making code at run time, make plug-in systems possible." },
      { title: "Informed performance decisions", text: "You know why locals are faster than globals, and which details are implementation choices that may change." },
    ],
    title: "Python 3.11 and a faster interpreter",
    text: ["The release notes for Python 3.11 open with a claim about speed: the version is between 10 and 60 percent faster than Python 3.10, and on average, the authors measured a 1.25 times speedup on the standard benchmark suite. They present it as a result of work on the interpreter itself, and Python code did not have to be changed to benefit.", "That work depended on the structure that you saw in this module. A program is compiled to bytecode, and the virtual machine runs the bytecode, so the machine is where speed can be gained without touching the language. Changes to how bytecode is organised and executed, which Python 3.11 made, are exactly why the documentation of the dis module warns that bytecode is an implementation detail that can change.", "Another consequence is that a page about bytecode, such as the lesson that you read, can show different instructions on different versions. The idea, a stack machine running a code object, stays the same."],
    takeaway: "Because the language and its implementation are separate things, an implementation can get faster while your programs stay the same. Use the internals to understand and to investigate, and do not write programs that depend on them.",
    tryIt: ["Run the same function through dis on two different Python versions, and compare the instructions.", "Write a small NodeVisitor that counts the loops in a file of your own.", "Time a loop that reads a global against one that reads a local, with timeit."],
  },
  takeaways: ["CPython tokenizes, parses, compiles and then interprets bytecode.", "The syntax tree can be read and rewritten, and tools are built on it.", "A frame is a running call, and names and attributes have fixed lookup orders.", "import finds, loads and caches modules, and runs their code once.", "Bytecode is an implementation detail, and the language is separate from CPython."],
  next: { id: "m22-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "What’s New In Python 3.11", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.11.html", note: "The release highlights, with the speed figures quoted above." }, { title: "dis: disassembler for Python bytecode", author: "Python Software Foundation", url: "https://docs.python.org/3/library/dis.html", note: "The warning that bytecode is an implementation detail of CPython." }],
  quiz: [
    q("concept", "What is the first stage of running a Python file?", ["Execution", "Tokenizing the text", "Writing a .pyc", "Importing"], 1, "Then parsing, compiling and executing."),
    q("concept", "What does exec do?", ["Returns the value of an expression", "Runs code for its effects", "Compiles to a file", "Imports a module"], 1, "eval returns the value of one expression."),
    q("concept", "What does ast.parse return?", ["Bytecode", "A tree of nodes", "A string", "A module"], 1, "A Module node, with the program as a tree."),
    q("concept", "What does a NodeTransformer return from a method?", ["Nothing", "A replacement node, or None to delete it", "A string", "A bool"], 1, "Return the node to keep it."),
    q("concept", "What does co_varnames hold?", ["Globals", "The local variable names", "Constants", "Attributes"], 1, "co_names holds globals and attributes."),
    q("concept", "What is sys.modules?", ["A list of folders", "The cache of loaded modules", "A list of functions", "The call stack"], 1, "Imports look there first."),
    q("concept", "In what order is a plain name looked up?", ["Global, local, built-in, enclosing", "Local, enclosing, global, built-in", "Built-in, global, local", "Enclosing, local, global"], 1, "LEGB."),
    qs("A program reads text from a user and passes it to eval to get a number.", "What is the danger?", ["It is slow", "The user can run any Python code", "It only works for integers", "There is none"], 1, "Use ast.literal_eval for literals, or parse the input yourself."),
    qs("A property and an entry of the same name exist in an instance’s __dict__.", "Which does a.name give?", ["The dictionary entry", "The property", "An error", "Both"], 1, "A property is a data descriptor, so it is found first."),
    qs("You import a module twice and its print statement runs only once.", "Why?", ["A bug", "The second import found it in sys.modules", "print is cached", "The module is empty"], 1, "A module’s code runs once, at the first import."),
    qs("A custom module that you named random.py breaks code that uses the standard random.", "Why?", ["Python cannot import two modules", "The script’s folder is first on sys.path, so yours is found first", "random is reserved", "The file is too small"], 1, "Rename your file."),
    q("advanced", "Why should a program not depend on dis output?", ["dis is slow", "Bytecode is a CPython implementation detail that changes between versions", "dis is removed", "It needs a licence"], 1, "The documentation says so."),
    q("advanced", "What does the Python 3.11 release note claim about speed?", ["Nothing", "Between 10 and 60 percent faster than 3.10, with a 1.25x average on the standard benchmark suite", "Ten times faster", "Slower than 3.10"], 1, "The figures are from the release highlights."),
    q("advanced", "What does importlib.reload do?", ["Deletes the module", "Runs the module’s code again in the same module object", "Makes a copy", "Imports a package"], 1, "Names that others took earlier keep the old objects."),
  ],
});
