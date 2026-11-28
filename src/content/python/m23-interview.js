import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m23-interview", module: 23,
  title: "Module 23 interview questions: Memory Management and Garbage Collection",
  about: "memory management",
  basic: [
    a("How does Python manage memory?", "basic", ["CPython counts the references to each object, and frees the object the moment the count reaches zero. A cyclic garbage collector also finds groups of objects that refer only to each other, and frees them. Small objects come from the interpreter’s own allocator, pymalloc."]),
    a("What is a reference cycle?", "basic", ["Objects that refer to each other, directly or through others, so that their counts never reach zero. Reference counting cannot free them, and the cyclic collector does."]),
    a("What is a memory leak in Python?", "basic", ["Memory that something still references, so that it cannot be freed, although the program no longer needs it. Common causes are unbounded caches, global lists, stored tracebacks and unclosed resources."]),
    a("What does the gc module do?", "basic", ["It controls the cyclic collector: collect runs it, enable and disable switch it, get_threshold and set_threshold tune it, and get_referrers shows what holds an object."]),
    a("What is __slots__?", "basic", ["A class attribute that lists the instance attributes in advance, so that instances store them in fixed places with no __dict__. It saves memory for very many small objects, and forbids other attributes."], code("class P:\n    __slots__ = ('x', 'y')\n\nprint(hasattr(P(), '__dict__'))", "False")),
  ],
  intermediate: [
    a("What is a weak reference, and when would you use one?", "intermediate", ["A reference that does not keep its target alive, and gives None once the target is gone. Use it for caches, for registries such as lists of listeners, and for back-links from a child to its parent, so that these do not keep objects alive or make cycles."]),
    a("Why is __del__ unreliable for clean-up?", "intermediate", ["When it runs depends on the implementation and on references, and it may not run at exit. Errors in it are only printed. Use a with statement, or weakref.finalize as a safety net."]),
    a("How does the generational design help the collector?", "intermediate", ["Most objects die young, so new objects are examined often, in generation zero, and those that survive move to older generations that are examined less often. This keeps the cost of collection low."]),
    a("How do you find a memory leak?", "intermediate", ["Use tracemalloc: take a snapshot before and after the code that you suspect, and compare them by line number. The lines at the top of the difference allocated the growing data. Then find out what holds the references, with gc.get_referrers."]),
    a("Why does a list’s size grow in jumps?", "intermediate", ["Lists over-allocate, so that a long run of appends does not copy the array each time. Appending to a full list makes room for several more items at once."]),
    a("What is interning?", "intermediate", ["Keeping one shared object for equal values. CPython does it for small integers and for strings that look like identifiers, and sys.intern does it for any string. It saves memory and makes comparisons of names fast, and it is an implementation detail."]),
  ],
  advanced: [
    a("Why must you not use is to compare numbers or strings?", "advanced", ["Whether equal values are the same object depends on caching and interning, which differ between versions and contexts. is asks about identity. Use == for values, and is only for None, True and False."]),
    a("How do objects with __del__ in a cycle behave in modern Python?", "advanced", ["Since Python 3.4, following PEP 442, the collector can call their finalizers and then free them. Before that, such objects were put in gc.garbage and never freed."]),
    a("Why might a process’s memory stay high after you free many objects?", "advanced", ["pymalloc returns freed blocks to pools and arenas, and an arena can only be given back to the system when all its pools are empty, so survivors can keep it in use. This is fragmentation, and it is not necessarily a leak."]),
    a("What are immortal objects?", "advanced", ["Since Python 3.12, objects such as None, True, False and small integers have a reference count that never changes, so counting them costs nothing and they are never destroyed."]),
    a("How would you reduce the memory of a program with millions of small objects?", "advanced", ["Measure first. Then consider __slots__, tuples or named tuples, arrays and compact types, generators in place of lists, interning repeated strings, and a different data layout, such as columns in place of objects."]),
  ],
  takeaways: ["Explain reference counting and the cyclic collector together.", "Say what a leak is in Python, and how tracemalloc finds one.", "Know when to use weak references and finalize.", "Explain why is is not equality.", "Give ways to reduce memory, after measuring."],
  references: [{ title: "gc: garbage collector interface", author: "Python Software Foundation", url: "https://docs.python.org/3/library/gc.html", note: "The collector and its controls." }, { title: "PEP 442: safe object finalization", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0442/", note: "Finalizers in reference cycles." }],
});
