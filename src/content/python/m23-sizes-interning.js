// Module 23, Lesson 122: Object sizes, __slots__, small-integer caching and interning.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m23-sizes-interning", n: 122, module: 23,
  title: "How big are objects, and which ones are shared?",
  subtitle: "Object sizes, list over-allocation, __slots__, small-integer caching and string interning",
  intro: "Python objects carry overhead that surprises people who come from other languages: even an empty object has a header, and a list does not hold its items but pointers to them. This lesson shows how to measure size, what makes some objects smaller, and the two ways that CPython saves memory and time by sharing objects: caching small integers and interning strings. It ends with a warning about is, which these tricks make look more reliable than it is.",
  objectives: ["Measure an object with sys.getsizeof, and know what the number leaves out", "Explain why a list over-allocates", "Shrink many small instances with __slots__", "Describe small-integer caching and string interning, and use sys.intern", "Say why is must not be used to compare values"],
  parts: [
    part("size", "Measuring size", 4,
      p("sys.getsizeof(obj) returns the memory that the object itself uses, in bytes. It does not include the objects that it refers to. A list of a million strings reports the size of the list’s array of pointers, and not of the strings. The exact numbers depend on the version and the platform, so compare sizes, and do not memorise them."),
      code(`import sys

print(sys.getsizeof([]) < sys.getsizeof(list(range(100))))
print(sys.getsizeof("") < sys.getsizeof("a" * 100))
print(sys.getsizeof(1) < sys.getsizeof(2 ** 100))

numbers = tuple(range(10))
print(sys.getsizeof(numbers) < sys.getsizeof(list(numbers)))

squares = (n * n for n in range(1_000_000))
print(sys.getsizeof(squares) < sys.getsizeof(list(range(1000))))`, `True
True
True
True
True`, { filename: "sizes_demo.py", note: "A longer string and a bigger integer take more memory. A tuple is smaller than a list of the same items, because a list keeps room to grow. A generator, however many items it will produce, is tiny, because it holds only its state, which is the point of Module 14." }),
      p("Lists over-allocate on purpose. When you append to a full list, Python does not grow it by one slot. It grows it by a proportion, so that a long run of appends takes a steady amount of work in total. The size therefore changes in jumps, and not at every append."),
      code(`import sys

numbers = []
sizes = []
for i in range(30):
    numbers.append(i)
    sizes.append(sys.getsizeof(numbers))

print(len(set(sizes)) < 30)
print(sizes[0] < sizes[-1])`, `True
True`, { filename: "overallocation.py", note: "Thirty appends produced fewer than thirty different sizes, because several appends fitted in the room that was already there." }),
    ),
    part("slots", "__slots__ for many small objects", 4,
      p("An ordinary instance keeps its attributes in a dictionary of its own, which is flexible and costs memory. A class that defines __slots__ lists its attributes in advance, and stores them in fixed positions with no dictionary. For a program with hundreds of thousands of small objects, the saving can be large. The price is that the instances cannot gain other attributes, and, as Lesson 121 showed, they need __weakref__ in the slots if they are to be weakly referenced."),
      code(`import tracemalloc

class Plain:
    def __init__(self, x, y):
        self.x = x
        self.y = y

class Slotted:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x = x
        self.y = y

def memory_for(cls):
    tracemalloc.start()
    objects = [cls(1, 2) for _ in range(10000)]
    current, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return current

print(memory_for(Slotted) < memory_for(Plain))
print(hasattr(Slotted(1, 2), "__dict__"), hasattr(Plain(1, 2), "__dict__"))

try:
    Slotted(1, 2).z = 3
except AttributeError:
    print("no new attributes")`, `True
False True
no new attributes`, { filename: "slots_demo.py", note: "tracemalloc, which the next lesson explains, measured the memory of ten thousand objects of each kind. The slotted ones used less, had no __dict__, and refused a new attribute." }),
      note("Measure first", "On recent versions of Python, ordinary instances are already stored compactly, and the saving from __slots__ is smaller than it once was. Use it when a measurement shows that it helps, and not by habit."),
    ),
    part("sharing", "Sharing: small integers and interned strings", 4,
      p("CPython keeps one object for each small integer, from minus five to 256, and hands out that same object every time. Strings that look like identifiers are interned too: Python keeps one copy of each, which makes dictionary lookups on attribute names fast, since two equal names are then the same object, and can be compared by identity. You can intern a string yourself with sys.intern."),
      code(`import sys

a = int("256")
b = int("256")
print(a is b, a == b)

s1 = "".join(["a", "b"])
s2 = "ab"
print(s1 == s2, s1 is s2)
print(sys.intern(s1) is sys.intern(s2), sys.intern(s1) is s2)`, `True True
True False
True True`, { filename: "sharing_demo.py", note: "Both integers are the one cached 256. The first string was built at run time, so it is a separate object that happens to be equal to the literal. Interning it gave the shared copy." }),
      p("Interning is worth doing by hand when a program holds a great many equal strings that it read from data, such as the names in a big file, because the copies can then be shared."),
    ),
    part("is", "Why is is not equality", 2,
      p("The caching above makes is appear to work as equality, for small integers and short strings, and that is the trap. Where the sharing happens is a detail of the implementation, and it differs between versions. Use == to compare values. Use is only to compare with None, True and False, or to ask whether two names refer to one object."),
      code(`x = 1000
y = 1000
print(x == y)

items = [1, 2]
other = [1, 2]
print(items == other, items is other)`, `True
True False`, { filename: "is_demo.py", note: "Whether x is y is true or false for large integers depends on how the code was compiled and which version runs it, and so it is not shown. Equality is always the right question for values." }),
    ),
  ],
  mistakes: [
    t("Treating getsizeof as the total memory", "It leaves out everything that the object refers to. Use tracemalloc for a true measure, or add up the parts."),
    t("Using is to compare numbers or strings", "It works for cached objects and fails for others, and changes between versions. Use ==."),
    t("Adding __slots__ everywhere", "It costs flexibility, and the saving may be small. Measure."),
    t("Interning every string", "Interned strings may live as long as the program. Intern only where many equal copies exist."),
    t("Assuming a list grows by one slot", "It over-allocates, so its size jumps."),
  ],
  exercises: [
    ex("predict-sizes", "predict", "Which is bigger?", "What does this print?",
      `import sys

print(sys.getsizeof((1, 2, 3)) < sys.getsizeof([1, 2, 3]))
print(sys.getsizeof("hello") < sys.getsizeof("hello" * 10))`, "True\nTrue", ["A list needs room to grow, and a longer text needs more bytes."],
      `import sys

print(sys.getsizeof((1, 2, 3)) < sys.getsizeof([1, 2, 3]))
print(sys.getsizeof("hello") < sys.getsizeof("hello" * 10))`, "The tuple is fixed, so it needs less than a list. The longer string has more characters to store.", { filename: "e1.py" }),
    ex("predict-intern", "predict", "Equal or the same?", "What does this print?",
      `import sys

a = "".join(["py", "thon"])
b = "python"
print(a == b, a is b, sys.intern(a) is sys.intern(b))`, "True False True", ["A string built at run time is a new object."],
      `import sys

a = "".join(["py", "thon"])
b = "python"
print(a == b, a is b, sys.intern(a) is sys.intern(b))`, "The built string is equal but not identical to the literal. After interning, both are the one shared copy.", { filename: "e2.py" }),
    ex("fix-is", "fix", "Comparing with the wrong operator", "This function should say whether two numbers read from text are equal, but it uses is. Fix it so that it prints True twice.",
      `def same(a, b):
    return a is b

print(same(int("1000"), int("1000")))
print(same(float("2.5"), float("2.5")))`, "True\nTrue", ["Two equal values are not always the same object.", "Use the equality operator."],
      `def same(a, b):
    return a == b

print(same(int("1000"), int("1000")))
print(same(float("2.5"), float("2.5")))`, "== asks whether the values are equal, which is what the function is for. is asks about identity, which depends on the implementation.", { filename: "e3.py", verify: false, reason: "The starting code gives a result that depends on the version." }),
    ex("complete-slots", "complete", "Fix the attributes", "Replace the underscore so that the class has fixed attributes and no instance dictionary. It should print False.",
      `class P:
    ___ = ("x", "y")

    def __init__(self, x, y):
        self.x = x
        self.y = y

print(hasattr(P(1, 2), "__dict__"))`, "False", ["It is a dunder name that means the places for attributes."],
      `class P:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x = x
        self.y = y

print(hasattr(P(1, 2), "__dict__"))`, "With __slots__, the attributes live in fixed places, and the instance has no dictionary.", { filename: "e4.py" }),
    ex("build-compare-memory", "build", "Compare two classes", "Write smaller_class(a, b, count=2000) that returns the one of two classes whose count instances, each made with two arguments 1 and 2, use less memory according to tracemalloc. With one plain class and one slotted, it returns the slotted one.",
      `import tracemalloc

def smaller_class(a, b, count=2000):
    ...

class Plain:
    def __init__(self, x, y):
        self.x, self.y = x, y

class Slotted:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x, self.y = x, y

print(smaller_class(Plain, Slotted).__name__)`, "Slotted", ["Write a helper that measures one class: start tracemalloc, make the objects, read the current memory, stop.", "Return the class with the smaller number."],
      `import tracemalloc

def measure(cls, count):
    tracemalloc.start()
    objects = [cls(1, 2) for _ in range(count)]
    current, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return current

def smaller_class(a, b, count=2000):
    """Return the class whose instances use less memory."""
    return a if measure(a, count) <= measure(b, count) else b

class Plain:
    def __init__(self, x, y):
        self.x, self.y = x, y

class Slotted:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x, self.y = x, y

print(smaller_class(Plain, Slotted).__name__)`, "tracemalloc counts the memory that Python allocates while it is running, so it measures what the instances cost, including their dictionaries.", { filename: "e5.py", starter: `import tracemalloc\n\n\ndef smaller_class(a, b, count=2000):\n    """Return the class whose instances use less memory."""\n    ...`, tests: `def test_slots_are_smaller(self):\n    class Plain:\n        def __init__(self, x, y):\n            self.x, self.y = x, y\n\n    class Slotted:\n        __slots__ = ("x", "y")\n\n        def __init__(self, x, y):\n            self.x, self.y = x, y\n\n    self.assertIs(ex.smaller_class(Plain, Slotted), Slotted)\n\ndef test_returns_one_of_the_two(self):\n    class A:\n        def __init__(self, x, y):\n            pass\n\n    class B:\n        def __init__(self, x, y):\n            pass\n\n    self.assertIn(ex.smaller_class(A, B), (A, B))` }),
    ex("challenge-intern", "challenge", "Share the repeated strings", "Write dedupe(strings) that returns a list of the same strings in the same order, but with equal strings made into one shared object, using sys.intern. In the result, any two equal strings are the same object, which you can check with is. The demonstration builds four equal strings at run time and prints whether they are all the same object, before and after.",
      `import sys

def dedupe(strings):
    ...

words = ["".join(["a", "b"]) for _ in range(4)]
print(len({id(w) for w in words}) == 1)
shared = dedupe(words)
print(len({id(w) for w in shared}) == 1, shared == words)`, "False\nTrue True", ["sys.intern returns the one shared copy for equal strings."],
      `import sys

def dedupe(strings):
    """Return the strings, with equal ones turned into one shared object."""
    return [sys.intern(s) for s in strings]

words = ["".join(["a", "b"]) for _ in range(4)]
print(len({id(w) for w in words}) == 1)
shared = dedupe(words)
print(len({id(w) for w in shared}) == 1, shared == words)`, "Each built string was a separate object. After interning, they all refer to the one interned copy, so the others can be freed.", { filename: "e6.py", starter: `import sys\n\n\ndef dedupe(strings):\n    """Return the strings, with equal ones turned into one shared object."""\n    ...`, tests: `def test_equal_strings_become_one_object(self):\n    words = ["".join(["x", "y"]) for _ in range(4)]\n    shared = ex.dedupe(words)\n    self.assertEqual(shared, words)\n    self.assertEqual(len({id(w) for w in shared}), 1)\n\ndef test_different_strings_stay_different(self):\n    self.assertEqual(ex.dedupe(["a", "b", "a"]), ["a", "b", "a"])\n\ndef test_order_is_kept(self):\n    self.assertEqual(ex.dedupe(["z", "y"]), ["z", "y"])` }),
  ],
  takeaways: ["sys.getsizeof gives the size of the object itself, and not of what it refers to.", "A list over-allocates, so its size grows in jumps. A tuple and a generator are smaller.", "__slots__ stores attributes in fixed places with no dictionary, which saves memory for very many small objects, and should be measured.", "CPython shares small integers, and interns identifier-like strings. sys.intern shares others.", "Use == to compare values. The cases in which is happens to work are implementation details."],
  next: { id: "m23-tracemalloc-leaks", connection: "Now you can reason about memory. The last lesson gives you the tools to measure it, and to find a leak." },
  references: [{ title: "sys.getsizeof and sys.intern", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sys.html#sys.getsizeof", note: "What the size includes, and interning." }, { title: "Data model: __slots__", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#slots", note: "How slots work, and their limits." }],
});
