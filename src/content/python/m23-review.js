import { review, q, qs } from "./_kit.js";

export default review({
  id: "m23-review", module: 23,
  title: "Module 23 review: check yourself and build a memory report",
  intro: "You have finished the five lessons of Module 23. This page pulls them together: a recap, a small program that measures and compares memory use, a real-world case about how Python changed the rules for objects in cycles, and a quiz.",
  objectives: ["Recall the main ideas of Module 23 without looking back", "Measure the peak memory of different ways of holding data", "See how finalizers in cycles were fixed in Python 3.4", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m23-refcounting", "m23-garbage-collection", "m23-weakrefs-lifecycle", "m23-sizes-interning", "m23-tracemalloc-leaks"],
  notes: ["Counts rise and fall, and an object dies at zero on CPython. __del__ timing is a detail, so use with.", "Cycles need the collector. It watches containers, by generation, and gc controls it.", "A weak reference gives None once the target is gone. Weak collections and finalize use them.", "getsizeof leaves out what an object refers to. __slots__, interning and caching save memory, and == compares values.", "tracemalloc finds where memory grew. Unbounded caches and global lists are the usual leaks."],
  project: {
    short: "a memory report", block: {
      title: "Memory report",
      goal: "Write a small program that measures and compares memory: a generator against a list for the same sum, slotted objects against plain ones, a weak cache that forgets, and a reference cycle that is freed by the collector.",
      requirements: ["Starts with a docstring, and each function has one", "peak_memory(build) starts tracemalloc, runs build, reads the peak, and always stops tracing, even after an error", "A Plain class and a Slotted class with two attributes, and a function that makes five thousand of one class in a list", "A weak cache built with WeakValueDictionary that reports its length before and after the only strong reference is deleted", "A cycle of two objects, made with the collector switched off, whose weak reference shows alive and then freed after gc.collect, with the collector switched on again in a finally block", "The program prints four lines of comparisons, and not raw byte counts"],
      steps: ["Write peak_memory, and try it on a function that makes a big list.", "Write the two sums, and compare their peaks.", "Write the two classes, and compare them.", "Write the weak cache and the cycle functions.", "Print the four lines, and compare with the sample."],
      starter: { filename: "memory_report.py", code: `"""..."""\nimport gc\nimport tracemalloc\nimport weakref\n\n\ndef peak_memory(build):\n    ...\n` },
      stretch: ["Print the sizes too, rounded to the nearest kilobyte, and see how they change between runs.", "Add a leaky function with an unbounded cache, and use a snapshot comparison to find its line.", "Compare a list of tuples, of named tuples and of slotted objects for the same data."],
      solution: { filename: "memory_report.py", output: `generator peak < list peak: True
slotted objects < plain objects: True
weak cache before and after: (1, 0)
cycle alive, then freed by gc: (True, True)`, code: `"""Compare how much memory different ways of holding the same data use."""
import gc
import tracemalloc
import weakref


def peak_memory(build):
    """Run build() under tracemalloc, and return the peak memory in bytes."""
    tracemalloc.start()
    try:
        result = build()
        _, peak = tracemalloc.get_traced_memory()
        del result
        return peak
    finally:
        tracemalloc.stop()


class Plain:
    def __init__(self, x, y):
        self.x = x
        self.y = y


class Slotted:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x = x
        self.y = y


def sum_with_list():
    return sum([n * n for n in range(100_000)])


def sum_with_generator():
    return sum(n * n for n in range(100_000))


def many(cls):
    return [cls(1, 2) for _ in range(5000)]


class Doc:
    pass


def weak_cache_forgets():
    cache = weakref.WeakValueDictionary()
    doc = Doc()
    cache["d"] = doc
    before = len(cache)
    del doc
    return before, len(cache)


def cycle_is_freed():
    gc.disable()
    try:
        a, b = Doc(), Doc()
        a.other, b.other = b, a
        watcher = weakref.ref(a)
        del a, b
        alive = watcher() is not None
        gc.collect()
        return alive, watcher() is None
    finally:
        gc.enable()


def main():
    print("generator peak < list peak:", peak_memory(sum_with_generator) < peak_memory(sum_with_list))
    print("slotted objects < plain objects:", peak_memory(lambda: many(Slotted)) < peak_memory(lambda: many(Plain)))
    print("weak cache before and after:", weak_cache_forgets())
    print("cycle alive, then freed by gc:", cycle_is_freed())


if __name__ == "__main__":
    main()` },
      solutionNote: "The program prints comparisons and not bytes, because the numbers differ between versions and machines and the relationships do not. try and finally keep tracing and the collector in the right state, whatever happens. There are many correct answers.",
    },
  },
  real: {
    lead: "Rules about memory change as people find out what goes wrong. Python’s handling of finalizers in cycles is a good example of a rule that was relaxed after careful design. This module helps in four everyday ways.",
    helps: [
      { title: "Fewer surprises in long-running programs", text: "Knowing what keeps an object alive explains why memory grows, and where to look." },
      { title: "Safer clean-up", text: "Context managers and finalize release resources at known moments, and do not depend on the collector." },
      { title: "Smaller programs", text: "Generators, slots, interning and weak caches reduce memory for big data." },
      { title: "Evidence in place of guessing", text: "tracemalloc shows where memory went, and whether a change helped." },
    ],
    title: "How Python learned to finalize objects in cycles",
    text: ["PEP 442, written for Python 3.4, begins with a limitation. An object with a __del__ method, a finalizer, was not reliably finalized when it was part of a reference cycle. The PEP records the guideline that existed, which was that objects with a __del__ method should not be part of a reference cycle, and says that such cycles were not finalized and ended up in gc.garbage.", "The PEP changed the design. Types gained a new slot for finalization, and __del__ uses it. When the collector finds a group of unreachable objects, it now calls the finalizers of all of them, and checks again whether the group is still unreachable, because a finalizer might have made one of the objects reachable. If it is, the collection is stopped. Each finalizer is called only once. The PEP says that it makes the old guideline obsolete.", "The documentation of the gc module records the result: following PEP 442, objects with a __del__ method no longer end up in gc.garbage. That is the behaviour that the lesson on the collector showed, with both finalizers running."],
    takeaway: "Language rules about memory are not fixed. A restriction that was once good advice can be removed when the machinery improves. Read the documentation for your version, and do not carry old rules of thumb forever.",
    tryIt: ["Write two objects with __del__ that refer to each other, delete them, and run gc.collect, to see both finalizers run.", "Check gc.garbage after your own program has run, and see that it is empty.", "Replace one __del__ in your code with weakref.finalize or a with statement."],
  },
  takeaways: ["Reference counting and the cyclic collector work together, and tracemalloc shows where memory went.", "Weak references avoid cycles and leaks, and finalize runs clean-up reliably.", "getsizeof, __slots__, interning and generators are tools for smaller programs, and each should be measured.", "A leak is memory that is still referenced, and the causes are few.", "Memory rules change with the version, so read the documentation."],
  next: { id: "m23-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "PEP 442: safe object finalization", author: "Python Enhancement Proposals", url: "https://peps.python.org/pep-0442/", note: "The motivation and the design for finalizers in cycles." }, { title: "gc: garbage collector interface", author: "Python Software Foundation", url: "https://docs.python.org/3/library/gc.html", note: "The note that objects with __del__ no longer end up in gc.garbage." }],
  quiz: [
    q("concept", "When does CPython destroy an object?", ["At the end of the program", "When its reference count reaches zero", "Every second", "When gc.collect is called"], 1, "Counting frees most objects at once."),
    q("concept", "What can the cyclic collector free that counting cannot?", ["Numbers", "Groups of objects that refer only to each other", "Open files", "Modules"], 1, "A cycle keeps every count above zero."),
    q("concept", "What does a weak reference return after its target is destroyed?", ["An error", "None", "The old value", "0"], 1, "Always check for None."),
    q("concept", "What does sys.getsizeof leave out?", ["The header", "The objects that the object refers to", "The type", "The id"], 1, "It measures only the object itself."),
    q("concept", "What does __slots__ remove from instances?", ["Methods", "The __dict__", "The class", "The type"], 1, "Attributes are stored in fixed places."),
    q("concept", "What does tracemalloc.take_snapshot do?", ["Stops tracing", "Records the current allocations", "Frees memory", "Runs the collector"], 1, "Two snapshots can be compared."),
    q("concept", "Which operator should compare two numbers for equality?", ["is", "==", "in", "=>"], 1, "is compares identity."),
    qs("A cache dictionary holds every result for a server that runs for weeks, and memory grows.", "What is the likely fix?", ["Add more memory", "Bound the cache, or hold values weakly", "Use is", "Disable the collector"], 1, "An unbounded cache is a leak."),
    qs("A class stores a reference to a function that uses the class’s instance, in a global list, so instances are never freed.", "How would you find out what holds one?", ["gc.get_referrers on the object", "sys.getsizeof", "tracemalloc.stop", "dis"], 0, "get_referrers lists the objects that refer to it."),
    qs("A __del__ closes a file, and in another Python the file stays open for a long time.", "Why?", ["A bug in the file", "The timing of __del__ is not promised by the language", "Files never close", "The file is interned"], 1, "Use with."),
    qs("A child node points to its parent, and a big tree takes a long time to free.", "What would avoid the cycles?", ["A weak reference to the parent", "A bigger list", "__slots__", "Interning"], 0, "Then counting alone frees the tree."),
    q("advanced", "What did PEP 442 change?", ["It added the gc module", "It let finalizers run for objects in reference cycles, so they no longer end up in gc.garbage", "It removed reference counting", "It made integers immortal"], 1, "It arrived in Python 3.4."),
    q("advanced", "Why can freed memory stay with a process?", ["It cannot", "pymalloc keeps freed blocks in pools, and an arena is only returned when all its pools are empty", "The collector is off", "Strings are interned"], 1, "It is called fragmentation."),
    q("advanced", "What are immortal objects?", ["Objects in cycles", "Objects such as None and small integers whose count never changes", "Objects with __del__", "Weak references"], 1, "Since Python 3.12."),
  ],
});
