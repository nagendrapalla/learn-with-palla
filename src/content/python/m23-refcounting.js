// Module 23, Lesson 119: The memory model and reference counting.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m23-refcounting", n: 119, module: 23,
  title: "The memory model and reference counting",
  subtitle: "Python’s memory model, object references, reference counting and the life of an object",
  intro: "In Python you never free memory by hand. Objects appear when you make them, and disappear when nothing needs them any more. The rule behind that is simple, and CPython’s main way of applying it is reference counting. Knowing the rule explains when a file is closed, when a destructor runs, why a list can keep a huge object alive, and why a cycle needs extra help, which the next lesson provides.",
  objectives: ["Describe Python’s memory model: names refer to objects, and objects live on a heap", "Explain reference counting, and what raises and lowers a count", "Use sys.getrefcount, and read its result correctly", "Say when an object is destroyed in CPython, and what a finalizer is", "Recognise that this timing is a CPython detail, and not a promise of the language"],
  parts: [
    part("model", "Names refer to objects", 3,
      p("Module 2 told you that a name is a label for an object, and that assignment never copies. Here is the memory model that follows. Every object lives in memory managed by the interpreter, on a heap, and has an identity, a type and a value. A name, a list item, a dictionary value and an attribute are all references that point to an object. An object stays alive as long as at least one reference points to it, and not a moment longer."),
      code(`a = [1, 2, 3]
b = a
c = list(a)

print(a is b, a is c, a == c)
print(id(a) == id(b), id(a) == id(c))`, `True False True
True False`, { filename: "references_demo.py", note: "b is another name for the same list, so a is b. c is a new list with the same contents, which is equal but not identical." }),
    ),
    part("counting", "Reference counting", 4,
      p("Every object in CPython carries a count of the references to it. Making a new reference adds one, and dropping a reference takes one off. When the count reaches zero, the object is destroyed at once, and its memory is returned. sys.getrefcount shows the count. Its absolute value is not dependable, because passing the object as an argument may itself add a temporary reference, depending on the version of Python, so compare counts before and after a change."),
      code(`import sys

x = []
before = sys.getrefcount(x)

y = x
holder = [x]
print(sys.getrefcount(x) - before)

del y
del holder
print(sys.getrefcount(x) - before)
`, `2
0`, { filename: "refcount_demo.py", note: "y and the list holder each added a reference, so the count went up by two, and it came back down when they were deleted. Do not rely on the exact numbers in your programs, only on the idea that they rise and fall." }),
      table(["Removes a reference"], ["Assigning to a name", "del name, or the name is rebound"], ["Putting the object in a list, dictionary or attribute", "Removing it from the container, or the container is destroyed"], ["Passing it as an argument", "The call returns, and the parameter ends"]),
      p("When the count of a container reaches zero, the container is destroyed, which lowers the counts of everything in it, and so a whole structure can fall away in a chain."),
    ),
    part("lifecycle", "The life of an object, and finalizers", 4,
      p("An object is created, is used, and is destroyed when its count reaches zero. A class can define __del__, a finalizer that runs just before the object is destroyed. In CPython this happens at the moment of the last del, which makes the timing easy to see."),
      code(`class Noisy:
    def __init__(self, name):
        self.name = name
        print("created", name)

    def __del__(self):
        print("destroyed", self.name)

a = Noisy("first")
b = a
del a
print("a is gone, but the object lives")
del b
print("now it is gone")`, `created first
a is gone, but the object lives
destroyed first
now it is gone`, { filename: "lifecycle_demo.py", note: "Deleting a lowered the count from two to one, and the object stayed. Deleting b took it to zero, and __del__ ran immediately." }),
      warn("Do not count on the timing", "The immediate destruction is how CPython behaves, and it is not part of the Python language. Other implementations, such as PyPy, collect memory at other times, so a __del__ may run much later, or at exit. Never rely on it to release a resource, such as a file or a lock, that must be released at a certain moment. Use a with statement, as Module 15 taught."),
      p("There are further reasons to avoid __del__. If it raises an error, the error cannot be handled by the code that triggered it, and Python only prints a warning. And in a cycle of objects it makes cleaning up harder."),
    ),
    part("immortal", "Objects that are never destroyed", 2,
      p("Some objects live for the whole run, so counting their references would be wasted work. Since Python 3.12, None, True, False and the small integers are immortal: their count is fixed at a huge number, and does not change. That is why sys.getrefcount(None) gives a very large result."),
      code(`import sys

print(sys.getrefcount(None) > 1000)
print(sys.getrefcount([]) < 10)`, `True
True`, { filename: "immortal_demo.py", since: "3.12", note: "A freshly made list has a tiny count, and None has a huge one. The example prints checks that hold on every version that has immortal objects, and not the numbers." }),
    ),
  ],
  mistakes: [
    t("Reading getrefcount literally", "The result may include a temporary reference made by the call itself, depending on the version. Compare counts before and after a change, and do not rely on absolute numbers."),
    t("Relying on __del__ to close a resource", "The timing is a CPython detail, and the method may not run at all at exit. Use a with statement or an explicit close."),
    t("Keeping an object alive by accident", "A reference in a list, a cache, a global or a closure keeps the object alive. If memory grows, look for who still points to it."),
    t("Thinking that del frees memory", "del removes a name, or an item. The object is freed only if that was its last reference."),
    t("Expecting a cycle to be freed by counting alone", "Objects that refer to each other never reach zero. The next lesson shows how Python finds them."),
  ],
  exercises: [
    ex("predict-refs", "predict", "Up and down", "What does this print?",
      `import sys

x = object()
base = sys.getrefcount(x)
a = x
b = [x, x]
print(sys.getrefcount(x) - base)
del a, b
print(sys.getrefcount(x) - base)`, "3\n0", ["The list holds two references, and a holds one."],
      `import sys

x = object()
base = sys.getrefcount(x)
a = x
b = [x, x]
print(sys.getrefcount(x) - base)
del a, b
print(sys.getrefcount(x) - base)`, "a added one reference, and the two items of the list added two more. Deleting a and the list removed all three.", { filename: "e1.py" }),
    ex("predict-del", "predict", "When is it destroyed?", "What does this print on CPython?",
      `class T:
    def __del__(self):
        print("gone")

t1 = T()
t2 = t1
print("start")
del t1
print("middle")
t2 = None
print("end")`, "start\nmiddle\ngone\nend", ["The object has two names, and is destroyed when the second goes."],
      `class T:
    def __del__(self):
        print("gone")

t1 = T()
t2 = t1
print("start")
del t1
print("middle")
t2 = None
print("end")`, "Rebinding t2 to None dropped the last reference, so __del__ ran before the next print.", { filename: "e2.py" }),
    ex("fix-resource", "fix", "A resource that waits for the destructor", "This class prints closed in __del__, which is unreliable. Make it a context manager instead, so that closed is printed when the with block ends, and the program prints open then closed.",
      `class Resource:
    def __init__(self):
        print("open")

    def __del__(self):
        print("closed")

r = Resource()
del r`, "open\nclosed", ["Add __enter__ and __exit__, and use a with statement.", "__exit__ prints closed."],
      `class Resource:
    def __enter__(self):
        print("open")
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        print("closed")

with Resource():
    pass`, "A with block closes at a known moment on every implementation, and does not depend on when objects are destroyed.", { filename: "e3.py", verify: false, reason: "The starting code works on CPython. The point is that it depends on CPython." }),
    ex("complete-getrefcount", "complete", "Read the count", "Replace the underscores with the function that returns the number of references to an object. It should print True.",
      `import sys

x = []
print(sys.___(x) >= 1)`, "True", ["It has the words ref and count in its name."],
      `import sys

x = []
print(sys.getrefcount(x) >= 2)`, "The name x is at least one reference, so the count is at least one.", { filename: "e4.py" }),
    ex("build-tracker", "build", "Count the live objects", "Write a class Tracked that counts how many instances are alive. A class attribute alive goes up in __init__ and down in __del__. After making two objects and deleting one, Tracked.alive is 1. This relies on CPython destroying objects at once.",
      `class Tracked:
    ...

a = Tracked()
b = Tracked()
del a
print(Tracked.alive)`, "1", ["Start alive at 0 in the class body.", "__del__ takes one off."],
      `class Tracked:
    """Counts how many of its instances are alive."""

    alive = 0

    def __init__(self):
        Tracked.alive += 1

    def __del__(self):
        Tracked.alive -= 1

a = Tracked()
b = Tracked()
del a
print(Tracked.alive)`, "This is a handy way to check for a leak in a test: if the count is not what you expect, something is still holding references.", { filename: "e5.py", starter: `class Tracked:\n    """Counts how many of its instances are alive."""\n    ...`, tests: `def test_counts_live_objects(self):\n    before = ex.Tracked.alive\n    a = ex.Tracked()\n    b = ex.Tracked()\n    self.assertEqual(ex.Tracked.alive, before + 2)\n    del a\n    self.assertEqual(ex.Tracked.alive, before + 1)\n    del b\n    self.assertEqual(ex.Tracked.alive, before)` }),
    ex("challenge-leak", "challenge", "Who added a reference?", "Write refcount_change(obj, action) that returns how much the reference count of obj changed by calling action(obj), and keeping whatever it returns alive until the second reading. refcount_change(thing, keep.append) is 1, because the list now holds it, and refcount_change(thing, lambda o: None) is 0.",
      `import sys

def refcount_change(obj, action):
    ...

thing = object()
keep = []
print(refcount_change(thing, keep.append))
print(refcount_change(thing, lambda o: None))`, "1\n0", ["Read sys.getrefcount before and after.", "Store the result of the action in a variable until after the second reading."],
      `import sys

def refcount_change(obj, action):
    """Return how much calling action(obj) changed the reference count of obj."""
    before = sys.getrefcount(obj)
    result = action(obj)
    after = sys.getrefcount(obj)
    del result
    return after - before

thing = object()
keep = []
print(refcount_change(thing, keep.append))
print(refcount_change(thing, lambda o: None))`, "Comparing two readings cancels the temporary references. append stored a reference, so the count went up by one, and the lambda kept nothing.", { filename: "e6.py", starter: `import sys\n\n\ndef refcount_change(obj, action):\n    """Return how much calling action(obj) changed the reference count of obj."""\n    ...`, tests: `def test_stored(self):\n    thing = object()\n    keep = []\n    self.assertEqual(ex.refcount_change(thing, keep.append), 1)\n\ndef test_not_stored(self):\n    thing = object()\n    self.assertEqual(ex.refcount_change(thing, lambda o: None), 0)\n\ndef test_stored_twice(self):\n    thing = object()\n    keep = []\n    self.assertEqual(ex.refcount_change(thing, lambda o: keep.extend([o, o])), 2)` }),
  ],
  takeaways: ["Names, items and attributes are references to objects, and an object lives while at least one reference exists.", "CPython counts references, and destroys an object the moment its count reaches zero.", "sys.getrefcount may count its own argument, so compare before and after, and do not rely on absolute numbers.", "__del__ runs just before destruction on CPython, but its timing is not a promise of the language, so use with for resources.", "None, True, False and small integers are immortal since Python 3.12."],
  next: { id: "m23-garbage-collection", connection: "Counting cannot free objects that point to each other. Next you see the second mechanism that does." },
  references: [{ title: "sys.getrefcount", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sys.html#sys.getrefcount", note: "What the function returns, and why it is one higher." }, { title: "Data model: object.__del__", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#object.__del__", note: "Finalizers, and the warnings about relying on them." }],
});
