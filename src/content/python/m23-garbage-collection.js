// Module 23, Lesson 120: Cycles and the garbage collector.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m23-garbage-collection", n: 120, module: 23,
  title: "Reference cycles and the cyclic garbage collector",
  subtitle: "Garbage collection, cyclic garbage, generations, the gc module and the memory manager",
  intro: "Reference counting has one weakness. If object A refers to object B and B refers to A, each keeps the other’s count above zero, even when nothing else in the program can reach either of them. They are garbage that counting can never free. CPython solves this with a second mechanism, a cyclic garbage collector, which runs now and then, finds groups of objects that are only kept alive by each other, and frees them. This lesson shows the problem, the collector and the gc module that controls it, and where all of this memory comes from.",
  objectives: ["Explain how a reference cycle defeats reference counting", "Describe what the cyclic collector does, and which objects it looks at", "Explain generations, and why young objects are examined more often", "Use the gc module to collect, inspect and tune", "Describe how CPython’s memory manager hands out memory for small objects"],
  parts: [
    part("cycle", "A cycle that counting cannot free", 3,
      p("Here two objects point at each other. After the program deletes its own names for them, each still has one reference, from the other. Nothing else can reach them, and their counts will never reach zero. With the collector switched off for the demonstration, they stay alive, and a weak reference, which does not keep its target alive, shows it."),
      code(`import gc
import weakref

class Node:
    pass

gc.disable()
a = Node()
b = Node()
a.other = b
b.other = a
watcher = weakref.ref(a)

del a, b
print("after del:", watcher() is not None)

found = gc.collect()
print("after collect:", watcher() is None, found >= 2)
gc.enable()`, `after del: True
after collect: True True`, { filename: "cycle_demo.py", note: "After del, the nodes were unreachable but alive, because each held the other. gc.collect found the group, and freed it. The number that it returns counts the unreachable objects that it found." }),
      p("In normal operation the collector runs by itself, so you will rarely see this. The cases that matter are programs that make a great many cycles, such as trees whose nodes point to their parents, and objects that hold references to each other, as in some graph or event systems."),
    ),
    part("how", "How the collector works", 4,
      p("The cyclic collector only looks at container objects, those that can hold references to other objects, such as lists, dictionaries, sets and instances of classes. Numbers and strings cannot take part in a cycle, so they are left out. For a set of containers it works out how many of the references to each come from inside the set. An object whose count is entirely made up of references from inside the set is not reachable from outside, and is garbage."),
      code(`import gc

print(gc.is_tracked([]), gc.is_tracked({}))
print(gc.is_tracked(1), gc.is_tracked("text"))
print(len(gc.get_threshold()), len(gc.get_count()))`, `True True
False False
3 3`, { filename: "tracked_demo.py", note: "Lists and dictionaries are tracked. Numbers and strings are not.  Whether a tuple is tracked depends on what it holds, and on the version. get_threshold and get_count each give three numbers, one for each generation." }),
      p("Looking at every object each time would be slow, so the collector uses generations. A new object starts in generation 0. Each time the collector examines a generation and an object survives, it moves up to an older one. Objects that live long are likely to go on living, so the older generations are collected much less often. The thresholds, which gc.get_threshold shows, decide how many new allocations, or how many collections of a younger generation, trigger the next run."),
      note("Details differ by version", "The numbers and the exact algorithm of the collector have changed between Python versions. The idea of generations is stable. Treat the thresholds as tuning knobs and read the documentation of your version before changing them."),
    ),
    part("module", "The gc module", 3,
      p("The gc module lets you run a collection with collect, switch the collector on or off, change the thresholds, and ask which objects refer to an object with get_referrers, which is a good way to find what is keeping something alive. Finalizers, the __del__ methods of the last lesson, used to make cycles uncollectable. Since Python 3.4 the collector can run them, and objects in a cycle with a __del__ are freed like any others."),
      code(`import gc

class WithFinalizer:
    def __del__(self):
        print("finalized")

x = WithFinalizer()
y = WithFinalizer()
x.other = y
y.other = x
del x, y

print("before collect")
print(gc.collect() >= 2)
print(isinstance(gc.garbage, list), gc.garbage == [])`, `before collect
finalized
finalized
True
True True`, { filename: "finalizer_cycle.py", note: "Both finalizers ran during the collection. gc.garbage is a list of objects that the collector found and could not free, and it is empty here." }),
      p("A program that has a latency requirement, and that knows that it creates no cycles, can switch the collector off, or freeze the objects that exist after start-up with gc.freeze so that the collector skips them. Do it only after measuring, because a program that does make cycles will then leak."),
    ),
    part("manager", "Where the memory comes from", 3,
      p("Every object needs memory, and asking the operating system for every small request would be slow. CPython has its own memory manager for small objects. It asks the system for large blocks, called arenas, divides them into pools of one size each, and hands out and takes back small pieces from them. This allocator is known as pymalloc. Objects larger than a limit go straight to the system’s allocator. Memory that is freed goes back to a pool and not to the system, which is why the memory use of a Python process does not always fall when you delete a lot of objects."),
      code(`import sys

print(isinstance(sys.getallocatedblocks(), int))
before = sys.getallocatedblocks()
data = [object() for _ in range(1000)]
print(sys.getallocatedblocks() > before)
del data
print(sys.getallocatedblocks() < before + 1000)`, `True
True
True`, { filename: "blocks_demo.py", note: "sys.getallocatedblocks counts the memory blocks that Python has handed out. It rose by about a thousand when the objects were made, and fell when they were freed. The example prints checks that hold on any version, and not the numbers." }),
      p("Because blocks of different sizes sit in different pools, and a pool can only be returned when all its blocks are free, a few survivors can keep a pool in use. This is called fragmentation, and it is one reason why a long-running program’s memory can stay high after a peak."),
    ),
  ],
  mistakes: [
    t("Switching the collector off to go faster", "A program that makes cycles will then leak. Measure first, and freeze or tune before disabling."),
    t("Thinking that gc.collect() is needed all the time", "Counting frees most objects at once, and the collector runs by itself. Calling collect is for tests, and for the end of a big phase."),
    t("Relying on __del__ in a cycle", "It does run in modern Python, but the order is not defined. Avoid depending on it."),
    t("Expecting memory to return to the system at once", "Freed memory goes back to pools, and often stays with the process."),
    t("Making cycles without needing them", "A child that points to its parent makes a cycle. A weak reference, in the next lesson, avoids it."),
  ],
  exercises: [
    ex("predict-cycle", "predict", "Alive after del?", "What does this print?",
      `import gc
import weakref

class A:
    pass

gc.disable()
x = A()
x.self = x
ref = weakref.ref(x)
del x
print(ref() is not None)
gc.collect()
print(ref() is None)
gc.enable()`, "True\nTrue", ["An object that refers to itself keeps its own count above zero."],
      `import gc
import weakref

class A:
    pass

gc.disable()
x = A()
x.self = x
ref = weakref.ref(x)
del x
print(ref() is not None)
gc.collect()
print(ref() is None)
gc.enable()`, "The object refers to itself, so deleting the name leaves a count of one. The collector finds it and frees it.", { filename: "e1.py" }),
    ex("predict-tracked", "predict", "Which objects does the collector watch?", "What does this print?",
      `import gc

print(gc.is_tracked([]), gc.is_tracked(5), gc.is_tracked("abc"), gc.is_tracked({}))`, "True False False True", ["Only containers can hold references."],
      `import gc

print(gc.is_tracked([]), gc.is_tracked(5), gc.is_tracked("abc"), gc.is_tracked({}))`, "Lists and dictionaries are containers. Numbers and strings are not, so the collector ignores them.", { filename: "e2.py" }),
    ex("fix-collect", "fix", "Free the cycle before measuring", "This program makes a cycle and then checks that the object is gone, but it prints False. Add the call that frees the cycle, without changing the other lines, so that it prints True.",
      `import gc
import weakref

class A:
    pass

gc.disable()
a = A()
b = A()
a.b, b.a = b, a
ref = weakref.ref(a)
del a, b
print(ref() is None)`, "True", ["Cycles are freed by the collector, not by counting.", "Run a collection before the check."],
      `import gc
import weakref

class A:
    pass

gc.disable()
a = A()
b = A()
a.b, b.a = b, a
ref = weakref.ref(a)
del a, b
gc.collect()
print(ref() is None)`, "gc.collect runs the cyclic collector at once, which finds and frees the two objects.", { filename: "e3.py", verify: false, reason: "The starting code prints False on purpose." }),
    ex("complete-gc", "complete", "Run a collection", "Replace the underscores with the gc function that runs a full collection and returns the number of unreachable objects found. It should print True.",
      `import gc

print(gc.___() >= 0)`, "True", ["It is the verb that means gather."],
      `import gc

print(gc.collect() >= 0)`, "collect returns the number of unreachable objects that it found, which may be zero.", { filename: "e4.py" }),
    ex("build-cycle-count", "build", "How many objects did a collection free?", "Write cycles_freed(n) that makes n pairs of objects that refer to each other, drops them, and returns how many objects the collector reports, with the collector switched off while the pairs are made, and switched on again afterwards. For n of 10 the answer is at least 20.",
      `import gc

def cycles_freed(n):
    ...

print(cycles_freed(10) >= 20)`, "True", ["Make the objects in a loop, and delete the names.", "Call gc.collect, and return its result, after gc.disable()."],
      `import gc

class Pair:
    pass

def cycles_freed(n):
    """Make n reference cycles of two objects, and return what collect finds."""
    gc.collect()
    gc.disable()
    try:
        a = b = None
        for _ in range(n):
            a, b = Pair(), Pair()
            a.other, b.other = b, a
        a = b = None
        return gc.collect()
    finally:
        gc.enable()

print(cycles_freed(10) >= 20)`, "The try and finally make sure that the collector is switched on again, whatever happens. Each pair has two objects, so ten pairs give at least twenty.", { filename: "e5.py", starter: `import gc\n\n\nclass Pair:\n    pass\n\n\ndef cycles_freed(n):\n    """Make n reference cycles of two objects, and return what collect finds."""\n    ...`, tests: `def test_counts_the_objects(self):\n    self.assertGreaterEqual(ex.cycles_freed(10), 20)\n\ndef test_collector_is_left_on(self):\n    import gc\n    ex.cycles_freed(3)\n    self.assertTrue(gc.isenabled())\n\ndef test_zero_pairs(self):\n    self.assertGreaterEqual(ex.cycles_freed(0), 0)` }),
    ex("challenge-parent", "challenge", "A tree whose nodes know their parents", "Write a class TreeNode with a name, a list of children and a parent. add_child(child) sets the child’s parent to self, which makes a cycle. Write is_freed_after_collect(root) that drops the tree, runs the collector, and says whether a weak reference to the root is dead. The demonstration builds a root with two children and prints True.",
      `import gc
import weakref

class TreeNode:
    ...

def is_freed_after_collect():
    ...

print(is_freed_after_collect())`, "True", ["The child’s parent is the node that holds the child, so a cycle exists.", "Keep the collector off while you build and drop the tree, and use weakref.ref(root)."],
      `import gc
import weakref

class TreeNode:
    """A tree node that knows its children and its parent."""

    def __init__(self, name):
        self.name = name
        self.children = []
        self.parent = None

    def add_child(self, child):
        child.parent = self
        self.children.append(child)

def is_freed_after_collect():
    """Build a tree, drop it, collect, and say whether the root is gone."""
    gc.collect()
    gc.disable()
    try:
        root = TreeNode("root")
        root.add_child(TreeNode("a"))
        root.add_child(TreeNode("b"))
        ref = weakref.ref(root)
        del root
        alive_before = ref() is not None
        gc.collect()
        return alive_before and ref() is None
    finally:
        gc.enable()

print(is_freed_after_collect())`, "Because each child points back at its parent, the tree is a set of cycles, and reference counting cannot free it. The cyclic collector can, which is why trees with parent links are safe in Python, if a little slower than trees without them.", { filename: "e6.py", starter: `import gc\nimport weakref\n\n\nclass TreeNode:\n    """A tree node that knows its children and its parent."""\n    ...\n\n\ndef is_freed_after_collect():\n    """Build a tree, drop it, collect, and say whether the root is gone."""\n    ...`, tests: `def test_parent_links(self):\n    root = ex.TreeNode("root")\n    child = ex.TreeNode("c")\n    root.add_child(child)\n    self.assertIs(child.parent, root)\n    self.assertEqual(root.children, [child])\n\ndef test_freed_by_the_collector(self):\n    self.assertTrue(ex.is_freed_after_collect())` }),
  ],
  takeaways: ["Reference counting cannot free objects that keep each other alive, so CPython has a cyclic collector as well.", "The collector looks only at container objects, groups them by generation, and examines young ones more often.", "gc.collect runs a collection, gc.get_referrers finds who holds an object, and gc.disable and gc.freeze are tools for tuning after measuring.", "Since Python 3.4, objects with __del__ in a cycle can be collected.", "Small objects are served from arenas and pools by pymalloc, and freed memory usually stays with the process."],
  next: { id: "m23-weakrefs-lifecycle", connection: "Sometimes you want to refer to an object without keeping it alive. Next you meet weak references." },
  references: [{ title: "gc: garbage collector interface", author: "Python Software Foundation", url: "https://docs.python.org/3/library/gc.html", note: "collect, thresholds, get_referrers, freeze and garbage." }, { title: "Garbage collector design", author: "Python Developer’s Guide", url: "https://devguide.python.org/internals/garbage-collector/", note: "How the collector works, for those who want the details." }],
});
