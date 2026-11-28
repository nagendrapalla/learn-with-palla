// Module 22, Lesson 116: Code objects and bytecode.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m22-bytecode", n: 116, module: 22,
  title: "Code objects and bytecode: what the interpreter really runs",
  subtitle: "Code objects, the dis module, bytecode inspection and the Python virtual machine",
  intro: "A function is not its source text. When Python defines a function, it keeps a code object: the bytecode, and the facts that the bytecode needs, such as the names of the variables and the constants. The virtual machine runs that bytecode with a stack. You can open a code object, list its instructions with the dis module, and see for yourself why some code is faster than other code, and why a variable is local or not.",
  objectives: ["Describe what a code object holds", "Read the main co_ attributes of a function’s code object", "List and read instructions with the dis module", "Explain the stack machine in a few words", "Say why bytecode is an implementation detail that changes between versions"],
  parts: [
    part("code", "A function holds a code object", 3,
      p("Every function has a __code__ attribute. It is an immutable code object, whose attributes start with co_. The function around it adds the things that belong to one particular function object: its defaults, its globals and its closure cells. A code object can be shared, and a function is made by pairing a code object with those."),
      code(`def f(a, b=2, *args, key=None, **kw):
    c = a + b
    return c

co = f.__code__
print(co.co_name, co.co_argcount, co.co_kwonlyargcount)
print(co.co_varnames)
print(co.co_names, co.co_consts)
print(co.co_nlocals, co.co_firstlineno)`, `f 2 1
('a', 'b', 'key', 'args', 'kw', 'c')
() (None,)
6 1`, { filename: "code_demo.py", note: "co_varnames lists the local names, with the plain parameters first, then the keyword-only one, then *args and **kw, and then the other locals. co_names holds the global and attribute names that the code uses, and there are none here. co_consts holds the constants, which are only None in this function." }),
      table(["Holds"], ["co_varnames", "The names of the local variables"], ["co_names", "The names of globals and attributes that the code uses"], ["co_consts", "The constants"], ["co_freevars, co_cellvars", "Names shared with, or from, another function, which is how a closure works"], ["co_code", "The bytecode itself, as bytes"]),
      p("Module 11 showed co_freevars when it explained closures. Here you see where it lives: in the code object, as a list of names that the function borrows from outside."),
    ),
    part("dis", "Reading bytecode with dis", 4,
      p("The dis module disassembles a function into readable instructions. Each line is one instruction: an operation, an optional argument, and a note of what the argument means. The machine that runs them has a stack. LOAD instructions push values, operations such as BINARY_OP take values from the stack and push a result, and RETURN_VALUE takes the top of the stack and returns it."),
      code(`import dis

def add(a, b):
    return a + b

dis.dis(add)`, `  2           RESUME                   0

  3           LOAD_FAST_BORROW_LOAD_FAST_BORROW 1 (a, b)
              BINARY_OP                0 (+)
              RETURN_VALUE`, { filename: "dis_demo.py", outputLabel: "Output on Python 3.14", verify: false, reason: "The instructions differ between Python versions, so this is shown as recorded on one version, and it is not checked on all of them.", note: "Read it from the top: put a and b on the stack, add them, and return the result. The first number on a line is the line of source. The name LOAD_FAST_BORROW_LOAD_FAST_BORROW is a combined instruction that newer versions use as an optimisation, and older versions show two separate LOAD_FAST lines." }),
      p("Because the details change, a program should not depend on exact instructions. You can still ask questions that stay true, such as whether a certain instruction appears."),
      code(`import dis

def add(a, b):
    return a + b

names = {instruction.opname for instruction in dis.get_instructions(add)}
print("BINARY_OP" in names, "RETURN_VALUE" in names)

first = next(dis.get_instructions(add))
print(first.opname, first.offset)`, `True True
RESUME 0`, { filename: "instructions_demo.py", note: "get_instructions gives instruction objects with an opname, an argument and an offset. RESUME is how the code of a function starts, in recent versions." }),
    ),
    part("why", "What bytecode explains", 3,
      p("Seeing the instructions answers questions that source cannot. Why is a local variable faster than a global? A local is read by an instruction that indexes a small array, and a global needs a dictionary lookup. Why does assigning to a name make it local for the whole function? Because the compiler decides, while compiling, which names are local, and gives them slots. That is the UnboundLocalError of Module 11, made visible."),
      code(`import dis

x = 10

def uses_global():
    return x

def uses_local():
    y = 10
    return y

def kinds(function):
    return {i.opname for i in dis.get_instructions(function) if i.opname.startswith("LOAD")}

print("LOAD_GLOBAL" in kinds(uses_global), "LOAD_GLOBAL" in kinds(uses_local))`, "True False", { filename: "global_local.py", note: "The function that reads x loads it as a global. The function with its own y never does." }),
      under("A stack machine in one picture", p("To work out a + b * 2, the machine pushes a, then b, then 2, and the multiplication takes the top two and pushes b * 2. The addition then takes a and that result, and pushes the sum. Every expression is evaluated by pushing and popping, and the compiler’s job is to put the instructions in the right order.")),
    ),
    part("detail", "An implementation detail", 2,
      p("Bytecode is part of CPython and not of the Python language. The documentation of dis says that it makes no promise to keep the bytecode the same between versions. Python 3.11 reorganised it for speed, and later versions have changed it again. Another implementation, such as PyPy, has its own. So use dis to learn and to investigate, and not as something that your program depends on."),
    ),
  ],
  mistakes: [
    t("Depending on exact bytecode", "Instruction names and numbers change between versions. Test for a property, such as whether an instruction is present, if you must."),
    t("Thinking that a function is its source", "The source is only an input to the compiler. What runs is the code object."),
    t("Confusing co_names and co_varnames", "co_varnames is local variables, and co_names is globals and attributes."),
    t("Reading dis output from the bottom", "Instructions run from the top, and the stack grows and shrinks as they go."),
    t("Optimising by counting instructions", "The number of instructions is a poor guide to speed. Measure with timeit and a profiler."),
  ],
  exercises: [
    ex("predict-varnames", "predict", "Which names are local?", "What does this print?",
      `def f(a, b):
    c = a + b
    d = c * 2
    return d

print(f.__code__.co_varnames, f.__code__.co_argcount)`, "('a', 'b', 'c', 'd') 2", ["The parameters come first, and then the other locals in the order they were first assigned."],
      `def f(a, b):
    c = a + b
    d = c * 2
    return d

print(f.__code__.co_varnames, f.__code__.co_argcount)`, "The two parameters are the first two local names, and c and d follow.", { filename: "e1.py" }),
    ex("predict-names", "predict", "Globals and attributes", "What does this print?",
      `import math

def f(x):
    return math.sqrt(x) + len("ab")

print(sorted(f.__code__.co_names))`, "['len', 'math', 'sqrt']", ["co_names holds global names and attribute names."],
      `import math

def f(x):
    return math.sqrt(x) + len("ab")

print(sorted(f.__code__.co_names))`, "math and len are globals or built-ins, and sqrt is an attribute, so all three are in co_names. x is a local.", { filename: "e2.py" }),
    ex("fix-local", "fix", "A faster loop", "This function looks up the global name factor on every pass. Change it so that factor is copied into a local name before the loop, and the program prints [3, 6, 9].",
      `factor = 3

def scale(numbers):
    return [n * factor for n in numbers]

print(scale([1, 2, 3]))`, "[3, 6, 9]", ["Assign the global to a local at the top of the function.", "Use the local name inside the comprehension."],
      `factor = 3

def scale(numbers):
    local_factor = factor
    return [n * local_factor for n in numbers]

print(scale([1, 2, 3]))`, "The global is looked up once, and the local name is used on every pass. For a short list the difference is tiny, and it matters in a very hot loop, which is a reason to measure first.", { filename: "e3.py", verify: false, reason: "Both versions print the same. The change is about speed." }),
    ex("complete-dis", "complete", "Ask for the instructions", "Replace the underscores with the dis function that gives instruction objects. It should print True.",
      `import dis

def f(a):
    return a + 1

print(any(i.opname == "BINARY_OP" for i in dis.___(f)))`, "True", ["It has instructions in its name, and it is not dis.dis."],
      `import dis

def f(a):
    return a + 1

print(any(i.opname == "BINARY_OP" for i in dis.get_instructions(f)))`, "get_instructions yields an object for each instruction, which a program can examine, unlike dis.dis, which only prints.", { filename: "e4.py" }),
    ex("build-count", "build", "Count a kind of instruction", "Write count_loads(function) that returns how many LOAD_GLOBAL instructions the function’s bytecode has. The result depends on how many times the function reads a global, so the test compares only the difference between two functions.",
      `import dis

def count_loads(function):
    ...

x = 1

def two_reads():
    return x + x

def no_reads():
    return 1 + 2

print(count_loads(two_reads) > count_loads(no_reads))`, "True", ["Loop over dis.get_instructions(function), and count those whose opname is LOAD_GLOBAL."],
      `import dis

def count_loads(function):
    """Return the number of LOAD_GLOBAL instructions in function."""
    return sum(1 for i in dis.get_instructions(function) if i.opname == "LOAD_GLOBAL")

x = 1

def two_reads():
    return x + x

def no_reads():
    return 1 + 2

print(count_loads(two_reads) > count_loads(no_reads))`, "Each read of a global needs its own LOAD_GLOBAL, while a function with only constants has none.", { filename: "e5.py", starter: `import dis\n\n\ndef count_loads(function):\n    """Return the number of LOAD_GLOBAL instructions in function."""\n    ...`, tests: `def test_reads_of_globals(self):\n    value = 1\n\n    def reads():\n        return len("a") + len("b")\n\n    def constants():\n        return 1 + 2\n\n    self.assertGreater(ex.count_loads(reads), ex.count_loads(constants))\n\ndef test_constants_only(self):\n    def constants():\n        return 1 + 2\n\n    self.assertEqual(ex.count_loads(constants), 0)` }),
    ex("challenge-recode", "challenge", "Make a new function from a code object", "Write rename_function(function, new_name) that returns a new function with a code object that has the name new_name, using code.replace and types.FunctionType, with the same globals and defaults. The original must be unchanged. After renaming add to total, the new function’s __code__.co_name is total, and it gives the same results.",
      `import types

def rename_function(function, new_name):
    ...

def add(a, b=1):
    return a + b

total = rename_function(add, "total")
print(total.__code__.co_name, add.__code__.co_name, total(2), total(2, 5))`, "total add 3 7", ["function.__code__.replace(co_name=new_name) makes a changed copy of the code object.", "types.FunctionType(code, globals, name, defaults) builds the function."],
      `import types

def rename_function(function, new_name):
    """Return a copy of function whose code object has the name new_name."""
    code = function.__code__.replace(co_name=new_name)
    return types.FunctionType(code, function.__globals__, new_name, function.__defaults__)

def add(a, b=1):
    return a + b

total = rename_function(add, "total")
print(total.__code__.co_name, add.__code__.co_name, total(2), total(2, 5))`, "Code objects cannot be changed, so replace makes a new one. A function is a code object together with its globals and defaults, and FunctionType puts them together again. This is how a decorator library might clone a function.", { filename: "e6.py", starter: `import types\n\n\ndef rename_function(function, new_name):\n    """Return a copy of function whose code object has the name new_name."""\n    ...`, tests: `def test_new_name(self):\n    def add(a, b=1):\n        return a + b\n\n    total = ex.rename_function(add, "total")\n    self.assertEqual(total.__code__.co_name, "total")\n    self.assertEqual(add.__code__.co_name, "add")\n\ndef test_same_behaviour(self):\n    def add(a, b=1):\n        return a + b\n\n    total = ex.rename_function(add, "total")\n    self.assertEqual((total(2), total(2, 5)), (3, 7))\n\ndef test_separate_objects(self):\n    def f():\n        return 1\n\n    self.assertIsNot(ex.rename_function(f, "g"), f)` }),
  ],
  takeaways: ["A function pairs a code object with its defaults, globals and closure, and the code object holds the bytecode and the names that it uses.", "co_varnames, co_names, co_consts and co_freevars say which names are local, global, constant and borrowed.", "dis lists the instructions of a stack machine: LOAD instructions push, operations pop and push, and RETURN_VALUE returns the top.", "The compiler decides which names are local, which explains UnboundLocalError.", "Bytecode belongs to CPython and changes between versions, so use it to learn, and not as something to depend on."],
  next: { id: "m22-frames-namespaces", connection: "Code objects are the plan. Next you see what happens when a function actually runs: frames, namespaces and the way that names are found." },
  references: [{ title: "dis: disassembler for Python bytecode", author: "Python Software Foundation", url: "https://docs.python.org/3/library/dis.html", note: "The instructions, and the warning that bytecode is an implementation detail of CPython." }, { title: "Data model: code objects", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#code-objects", note: "The co_ attributes." }],
});
