// Module 22, Lesson 117: Frames, namespaces, name resolution and attribute lookup.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m22-frames-namespaces", n: 117, module: 22,
  title: "Frames, namespaces and the way that Python finds names",
  subtitle: "Frame objects, the call stack, global and local namespaces, name resolution, attribute lookup and the object model",
  intro: "Every time a function is called, Python makes a frame: a record of that call, with its own local variables, its place in the code and a link to the frame that called it. The frames form the call stack. Names are looked up in dictionaries called namespaces, and so are attributes. This lesson shows frames and namespaces as real objects that you can inspect, and spells out the exact order in which Python looks for a name and for an attribute.",
  objectives: ["Describe a frame and the call stack, and walk the stack from Python", "Say what a namespace is, and find the global and local ones", "State the order of name resolution, and the order of attribute lookup", "Explain why a data descriptor such as a property beats the instance dictionary", "Describe Python’s object model: everything is an object, and every object has a type"],
  parts: [
    part("frames", "Frames and the call stack", 4,
      p("A frame holds the state of one running call. It knows its code object, the line that it has reached, its local variables, and f_back, the frame of the caller. The chain of f_back links is the call stack. The inspect module gives access to it, and the traceback that Python prints when an error is not handled is simply a description of this chain."),
      code(`import inspect

def inner():
    frame = inspect.currentframe()
    return frame.f_code.co_name, frame.f_back.f_code.co_name

def outer():
    return inner()

print(outer())

def stack_names():
    names = []
    frame = inspect.currentframe()
    while frame:
        names.append(frame.f_code.co_name)
        frame = frame.f_back
    return names

def a():
    return stack_names()

def b():
    return a()

print(b()[:3])`, `('inner', 'outer')
['stack_names', 'a', 'b']`, { filename: "frames_demo.py", note: "Walking f_back from the innermost frame lists the active calls from the newest to the oldest. The last of them is the module itself. A frame for a function exists only while the function runs, and is discarded when it returns, unless something such as a closure or a traceback keeps it." }),
      code(`import inspect

def f(a):
    b = a * 2
    return dict(inspect.currentframe().f_locals)

print(f(1))`, "{'a': 1, 'b': 2}", { filename: "locals_demo.py", note: "f_locals shows the local variables of the frame at that moment, which is what a debugger such as pdb shows when you type p a." }),
      p("The size of the stack is limited, and that is the recursion limit of Module 11. Each call adds a frame, and when the limit is reached, Python raises a RecursionError."),
    ),
    part("namespaces", "Namespaces", 3,
      p("A namespace is a mapping from names to objects, and most namespaces are dictionaries. There is one for the globals of each module, one for the locals of each call, one for each class body, and one for each instance. globals() gives the dictionary of the module that you are in, and it is the same object as the module’s __dict__."),
      code(`import sys

x = 10
print(globals() is sys.modules[__name__].__dict__)
print("x" in globals(), globals()["x"])

def f():
    y = 1
    return "y" in locals(), "x" in locals()

print(f())

class A:
    kind = "class"

    def __init__(self):
        self.name = "instance"

a = A()
print(vars(a), "kind" in vars(A))`, `True
True 10
(True, False)
{'name': 'instance'} True`, { filename: "namespaces_demo.py", note: "Inside the function, locals() has y and does not have x, because x lives in the module’s namespace. vars of an object is its instance dictionary, which holds name and not kind, because kind belongs to the class." }),
    ),
    part("lookup", "The order of lookup", 4,
      p("For a plain name, Python searches the local namespace, then the namespaces of any enclosing functions, then the module’s globals, then the built-ins. That is the LEGB rule of Module 11. For an attribute, as in obj.name, the order is different, and it is the key to the object model. Python first looks in the class, and its parents, for a data descriptor, which is an object with a __set__ or a __delete__ method, such as a property. If there is none, it looks in the instance’s own dictionary. Then it looks in the class again for anything else, such as a method or a plain value."),
      code(`class A:
    kind = "class"

    @property
    def v(self):
        return "property"

    def m(self):
        return "method"

a = A()
print(a.kind)
a.kind = "instance"
print(a.kind, A.kind)

a.__dict__["v"] = "in the instance"
print(a.v)

a.__dict__["m"] = "in the instance"
print(a.m)`, `class
instance class
property
in the instance`, { filename: "lookup_demo.py", note: "Assigning a.kind put an entry in the instance dictionary, which hides the class value for this one object. A property is a data descriptor, so it wins over the instance dictionary. A method is not, so an entry in the instance dictionary wins over it." }),
      table(["Searched, in order"], ["A name", "Local, enclosing functions, global, built-in"], ["An attribute", "Data descriptors in the class and its parents, then the instance dictionary, then the class and its parents again for anything else"]),
      p("Module 24 returns to descriptors and shows how __getattr__ and __getattribute__ change this order."),
    ),
    part("model", "The object model", 3,
      p("Python’s object model has two rules. Everything is an object, with an identity, a type and a value. And every object has a type, which is itself an object. The type of 5 is int, the type of int is type, and the type of type is type itself, which is where the chain ends."),
      code(`print(type(5).__name__, type(int).__name__, type(type).__name__)
print(isinstance(int, object), isinstance(type, type))
print(type(print).__name__, type(len).__name__, type(lambda: 0).__name__)
print(int.__mro__)`, `int type type
True True
builtin_function_or_method builtin_function_or_method function
(<class 'int'>, <class 'object'>)`, { filename: "object_model.py", note: "Functions, classes and modules are objects like any other. That is why you can pass a function to another function, or put a class in a list." }),
    ),
  ],
  mistakes: [
    t("Treating locals() as a way to change variables", "Writing to the dictionary that locals() gives inside a function does not change the variables. Use ordinary assignment."),
    t("Keeping frames alive", "A frame that is stored, for instance in a global list, keeps all its local variables alive. Delete the reference when you are done."),
    t("Expecting the instance dictionary to win over a property", "A data descriptor is found first, so a property cannot be hidden by an entry in __dict__."),
    t("Mixing up name lookup and attribute lookup", "LEGB is for plain names. Attribute lookup follows the class, the descriptors and the instance."),
    t("Looking for the global of another module in globals()", "globals() is the namespace of the module in which the function was defined, and not of the caller."),
  ],
  exercises: [
    ex("predict-lookup", "predict", "Where is the attribute found?", "What does this print?",
      `class C:
    value = 1

c = C()
d = C()
c.value = 2
C.value = 3
print(c.value, d.value)`, "2 3", ["c has its own value. d does not."],
      `class C:
    value = 1

c = C()
d = C()
c.value = 2
C.value = 3
print(c.value, d.value)`, "c has an entry in its instance dictionary, which wins. d finds the class value, which was changed to 3.", { filename: "e1.py" }),
    ex("predict-property", "predict", "Property or instance?", "What does this print?",
      `class P:
    @property
    def name(self):
        return "from the property"

p = P()
p.__dict__["name"] = "from the dictionary"
print(p.name, p.__dict__["name"])`, "from the property from the dictionary", ["A property is a data descriptor."],
      `class P:
    @property
    def name(self):
        return "from the property"

p = P()
p.__dict__["name"] = "from the dictionary"
print(p.name, p.__dict__["name"])`, "The property is found first, and the entry in the instance dictionary is ignored, though it is still there.", { filename: "e2.py" }),
    ex("fix-locals", "fix", "Changing a variable through locals()", "This tries to set total through locals(), and fails. Fix it with an ordinary assignment, so that it prints 5.",
      `def f():
    total = 0
    locals()["total"] = 5
    return total

print(f())`, "5", ["Assign to the name directly."],
      `def f():
    total = 0
    total = 5
    return total

print(f())`, "locals() gives a snapshot or a proxy, and writing to it does not change the real variable of the function.", { filename: "e3.py", verify: false, reason: "The starting code prints 0 on purpose." }),
    ex("complete-caller", "complete", "Who called me?", "Replace the underscores with the frame attribute that links to the caller’s frame. It should print caller.",
      `import inspect

def callee():
    return inspect.currentframe().___.f_code.co_name

def caller():
    return callee()

print(caller())`, "caller", ["The attribute name means: back."],
      `import inspect

def callee():
    return inspect.currentframe().f_back.f_code.co_name

def caller():
    return callee()

print(caller())`, "f_back is the frame of the code that made the call.", { filename: "e4.py" }),
    ex("build-depth", "build", "How deep is the stack?", "Write stack_depth() that returns the number of frames from the current one, counting the function itself, up to the module. In a function called directly from the module level, stack_depth() is 2.",
      `import inspect

def stack_depth():
    ...

def level_one():
    return stack_depth()

def level_two():
    return level_one()

print(level_one(), level_two())`, "3 4", ["Start from the frame of stack_depth, and follow f_back until there is none.", "The module frame counts."],
      `import inspect

def stack_depth():
    """Return the number of frames on the stack, including this one."""
    depth = 0
    frame = inspect.currentframe()
    while frame:
        depth += 1
        frame = frame.f_back
    return depth

def level_one():
    return stack_depth()

def level_two():
    return level_one()

print(level_one(), level_two())`, "From inside stack_depth the frames are stack_depth, level_one and the module, which is three. Calling through level_two adds one more.", { filename: "e5.py", starter: `import inspect\n\n\ndef stack_depth():\n    """Return the number of frames on the stack, including this one."""\n    ...`, tests: `def test_difference_per_call(self):\n    def one():\n        return ex.stack_depth()\n\n    def two():\n        return one()\n\n    self.assertEqual(two(), one() + 1)\n\ndef test_positive(self):\n    self.assertGreaterEqual(ex.stack_depth(), 1)` }),
    ex("challenge-where", "challenge", "Name the calling function", "Write trace() that returns the names of the three frames that called it, nearest first, using frames. When f calls trace(), g calls f and h calls g, trace() returns ['f', 'g', 'h'].",
      `import inspect

def trace():
    ...

def h():
    return g()

def g():
    return f()

def f():
    return trace()

print(h())`, "['f', 'g', 'h']", ["trace’s caller is f, whose caller is g, and then h.", "Start at the frame of trace, go back once to reach f."],
      `import inspect

def trace():
    """Return the names of the three frames that called trace, nearest first."""
    names = []
    frame = inspect.currentframe().f_back
    while frame and len(names) < 3:
        names.append(frame.f_code.co_name)
        frame = frame.f_back
    return names

def h():
    return g()

def g():
    return f()

def f():
    return trace()

print(h())`, "Walking back from the caller of trace gives f, g and h, and stops after three names.", { filename: "e6.py", starter: `import inspect\n\n\ndef trace():\n    """Return the names of the three frames that called trace, nearest first."""\n    ...`, tests: `def test_three_callers(self):\n    def h():\n        return g()\n\n    def g():\n        return f()\n\n    def f():\n        return ex.trace()\n\n    self.assertEqual(h(), ["f", "g", "h"])\n\ndef test_returns_at_most_three(self):\n    def a():\n        return ex.trace()\n\n    self.assertLessEqual(len(a()), 3)` }),
  ],
  takeaways: ["A frame records one running call: its code, its line, its locals and the frame of its caller, and the chain of frames is the call stack.", "Namespaces are mappings from names to objects: one for each module, call, class body and instance.", "A name is looked up locally, in enclosing functions, globally and then in the built-ins.", "An attribute is looked up through data descriptors first, then the instance dictionary, then the class again.", "Everything is an object with a type, the type is also an object, and the chain ends at type."],
  next: { id: "m22-import-system", connection: "Every module is an object too, found and loaded by the import system. The last lesson of the module opens that up." },
  references: [{ title: "inspect: inspect live objects", author: "Python Software Foundation", url: "https://docs.python.org/3/library/inspect.html", note: "currentframe and the frame attributes." }, { title: "Data model: customizing attribute access", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#invoking-descriptors", note: "The order in which attributes are found." }],
});
