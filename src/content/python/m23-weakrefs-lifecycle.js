// Module 23, Lesson 121: Weak references and finalizers.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m23-weakrefs-lifecycle", n: 121, module: 23,
  title: "Weak references: pointing at an object without keeping it alive",
  subtitle: "Weak references, weak collections, finalize callbacks and breaking cycles",
  intro: "Every ordinary reference keeps its target alive. Sometimes that is exactly wrong. A cache that holds on to every object that it has ever seen never lets any of them go. A child that points to its parent makes a cycle. A list of listeners that keeps each listener alive makes it impossible for a listener to disappear. A weak reference solves all three: it lets you reach an object while it exists, without being a reason for it to exist. This lesson shows weak references, the collections that are built from them, and finalize, the reliable way to run clean-up code.",
  objectives: ["Make a weak reference, and read what it points to, or find out that the object has gone", "Use WeakValueDictionary and WeakSet for caches and registries", "Use weakref.finalize to run clean-up when an object is destroyed", "Say which objects cannot have weak references, and how to allow them in your own classes", "Use a weak reference to break a parent-child cycle"],
  parts: [
    part("ref", "A reference that does not count", 3,
      p("weakref.ref(obj) makes a weak reference. Calling it gives back the object, if it is still alive, and None if it has been destroyed. The weak reference is not counted when Python decides whether the object is still needed."),
      code(`import weakref

class Big:
    def __init__(self, size):
        self.size = size

thing = Big(100)
ref = weakref.ref(thing)
print(ref() is thing, ref().size)

del thing
print(ref())`, `True 100
None`, { filename: "weakref_demo.py", note: "After del, the only remaining reference was the weak one, so the object was destroyed, and calling the weak reference gave None. This timing is how CPython behaves, and in a program you should always be ready for None." }),
      p("Because the object may be gone at any moment, the pattern is always the same: call the weak reference, check the result for None, and use the object only through the name that you have just got."),
    ),
    part("collections", "Weak collections: caches and registries", 4,
      p("The weakref module has dictionaries and sets whose entries vanish when the objects vanish. A WeakValueDictionary holds its values weakly, so it makes a cache that does not keep objects alive, and a WeakSet makes a registry of objects, such as a list of listeners, which forgets each one when it is destroyed."),
      code(`import weakref

class Big:
    def __init__(self, n):
        self.n = n

cache = weakref.WeakValueDictionary()
item = Big(2)
cache["k"] = item
print(len(cache), cache["k"].n)
del item
print(len(cache))

listeners = weakref.WeakSet()
one = Big(3)
listeners.add(one)
print(len(listeners))
del one
print(len(listeners))`, `1 2
0
1
0`, { filename: "weak_collections.py", note: "As soon as the last ordinary reference to an object was deleted, its entry disappeared from the collection. There is also a WeakKeyDictionary, which holds its keys weakly, and is useful for attaching extra data to objects that you do not own." }),
      p("A cache of this kind is a good fit when an object is expensive to build and several parts of a program may want it. As long as some part is using it, it is found in the cache. When nobody is, it is freed, and the next request builds it again."),
    ),
    part("finalize", "finalize: clean-up without __del__", 4,
      p("weakref.finalize(obj, function, *args) registers a function to be called when obj is destroyed. It has none of the problems of __del__: it works in cycles, it cannot be called twice, and it also runs, if you ask, when the program exits. The function must not refer to the object, because that would keep it alive."),
      code(`import weakref

class Resource:
    pass

log = []
res = Resource()
finalizer = weakref.finalize(res, log.append, "released")
print(finalizer.alive)

del res
print(log, finalizer.alive)

other = Resource()
second = weakref.finalize(other, log.append, "never")
second.detach()
del other
print(log)`, `True
['released'] False
['released']`, { filename: "finalize_demo.py", note: "The function and its argument were stored in the finalizer, and called when the object was destroyed. detach cancels a finalizer, and so the second message never appeared." }),
      p("Use finalize for resources that an object owns, such as a temporary file or a connection, when you cannot rely on the owner to be closed explicitly. Better still is a context manager, with finalize as the safety net."),
    ),
    part("limits", "What can have a weak reference", 3,
      p("Instances of ordinary classes can. The built-in types int, str, tuple, list and dict cannot, though subclasses of list and dict can. A class that defines __slots__ has no slot for weak references unless you add one called __weakref__."),
      code(`import weakref

for value in (5, "text", [1], {}):
    try:
        weakref.ref(value)
        print(type(value).__name__, "ok")
    except TypeError:
        print(type(value).__name__, "no")

class Slotted:
    __slots__ = ("x",)

class SlottedWeak:
    __slots__ = ("x", "__weakref__")

for cls in (Slotted, SlottedWeak):
    try:
        weakref.ref(cls())
        print(cls.__name__, "ok")
    except TypeError:
        print(cls.__name__, "no")`, `int no
str no
list no
dict no
Slotted no
SlottedWeak ok`, { filename: "limits_demo.py", note: "Adding __weakref__ to the slots gives each instance a place to keep its weak references." }),
      under("Breaking a parent-child cycle", p("A child that holds its parent strongly makes a cycle, which the collector must clean up. If the child holds a weak reference to its parent, the parent’s count reflects only the real owners, and the whole tree is freed as soon as the root is dropped, by counting alone. The cost is that the child must handle a parent that has gone, by checking for None.")),
    ),
  ],
  mistakes: [
    t("Using the result of a weak reference without checking", "ref() can be None. Test it, and use the object through a local name."),
    t("Making a weak reference to an int, a str or a list", "They cannot be weakly referenced, and you get a TypeError. Wrap the value in a small class if you must."),
    t("A finalize callback that refers to the object", "That keeps it alive, so the callback never runs. Pass only what the clean-up needs, such as a file name."),
    t("Expecting the weak collection to be stable", "An entry can vanish between two lines. Take a strong reference, with ordinary assignment, before you use it."),
    t("Relying on the exact moment of removal", "It happens at once on CPython and may be later elsewhere."),
  ],
  exercises: [
    ex("predict-weak", "predict", "Alive or gone?", "What does this print?",
      `import weakref

class C:
    pass

a = C()
r = weakref.ref(a)
b = a
del a
print(r() is b)
del b
print(r())`, "True\nNone", ["b is still a strong reference."],
      `import weakref

class C:
    pass

a = C()
r = weakref.ref(a)
b = a
del a
print(r() is b)
del b
print(r())`, "After the first del, b still kept the object alive. After the second, nothing did, so the weak reference gave None.", { filename: "e1.py" }),
    ex("predict-finalize", "predict", "Which finalizers ran?", "What does this print?",
      `import weakref

class C:
    pass

log = []
a, b = C(), C()
weakref.finalize(a, log.append, "a")
weakref.finalize(b, log.append, "b")
del b
print(log)
del a
print(log)`, "['b']\n['b', 'a']", ["Each finalizer runs when its own object goes."],
      `import weakref

class C:
    pass

log = []
a, b = C(), C()
weakref.finalize(a, log.append, "a")
weakref.finalize(b, log.append, "b")
del b
print(log)
del a
print(log)`, "Deleting b destroyed it first, so its finalizer ran first.", { filename: "e2.py" }),
    ex("fix-cache", "fix", "A cache that keeps everything alive", "This cache is a plain dictionary, so the objects in it never go away. Change it so that an entry disappears when its object does, and the program prints 1 and then 0.",
      `class Doc:
    pass

cache = {}
doc = Doc()
cache["d"] = doc
print(len(cache))
del doc
print(len(cache))`, "1\n0", ["The module weakref has a dictionary that holds its values weakly.", "Use WeakValueDictionary."],
      `import weakref

class Doc:
    pass

cache = weakref.WeakValueDictionary()
doc = Doc()
cache["d"] = doc
print(len(cache))
del doc
print(len(cache))`, "The dictionary held its values weakly, so deleting the last strong reference let the object go, and its entry went with it.", { filename: "e3.py", verify: false, reason: "The starting code prints 1 and then 1 on purpose." }),
    ex("complete-finalize", "complete", "Register the clean-up", "Replace the underscores with the weakref function that registers a function to call when an object is destroyed. It should print cleaned.",
      `import weakref

class R:
    pass

r = R()
weakref.___(r, print, "cleaned")
del r`, "cleaned", ["It means: to bring to an end."],
      `import weakref

class R:
    pass

r = R()
weakref.finalize(r, print, "cleaned")
del r`, "finalize stores the function and its arguments, and calls it when the object is destroyed.", { filename: "e4.py" }),
    ex("build-registry", "build", "A registry that forgets", "Write a class Registry with add(obj), which remembers an object without keeping it alive, and count(), which gives the number of objects still alive. Use a WeakSet. After adding two objects and deleting one, count() is 1.",
      `import weakref

class Registry:
    ...

class Thing:
    pass

registry = Registry()
a, b = Thing(), Thing()
registry.add(a)
registry.add(b)
del a
print(registry.count())`, "1", ["WeakSet drops dead objects by itself."],
      `import weakref

class Registry:
    """Remembers objects without keeping them alive."""

    def __init__(self):
        self._items = weakref.WeakSet()

    def add(self, obj):
        self._items.add(obj)

    def count(self):
        return len(self._items)

class Thing:
    pass

registry = Registry()
a, b = Thing(), Thing()
registry.add(a)
registry.add(b)
del a
print(registry.count())`, "This is the shape of an observer list that cannot cause a leak: a listener that is no longer used elsewhere disappears from it by itself.", { filename: "e5.py", starter: `import weakref\n\n\nclass Registry:\n    """Remembers objects without keeping them alive."""\n    ...`, tests: `def test_counts_live_objects(self):\n    class Thing:\n        pass\n\n    registry = ex.Registry()\n    a, b = Thing(), Thing()\n    registry.add(a)\n    registry.add(b)\n    self.assertEqual(registry.count(), 2)\n    del a\n    self.assertEqual(registry.count(), 1)\n\ndef test_empty(self):\n    self.assertEqual(ex.Registry().count(), 0)` }),
    ex("challenge-parent-weak", "challenge", "Parents held weakly", "Write a class Node with a name, a list of children, and a parent property that stores a weak reference to its parent and returns the parent, or None if it has gone or was never set. add_child sets the child’s parent. After the root is deleted, a child’s parent is None, and the root is freed by reference counting alone, with the cyclic collector switched off.",
      `import gc
import weakref

class Node:
    ...

gc.disable()
root = Node("root")
child = Node("child")
root.add_child(child)
print(child.parent.name)
ref = weakref.ref(root)
del root
print(ref() is None, child.parent)
gc.enable()`, "root\nTrue None", ["Store weakref.ref(parent) in a private attribute.", "The property calls it, and returns None if there is no reference."],
      `import gc
import weakref

class Node:
    """A tree node that holds its parent weakly."""

    def __init__(self, name):
        self.name = name
        self.children = []
        self._parent = None

    @property
    def parent(self):
        return self._parent() if self._parent is not None else None

    def add_child(self, child):
        child._parent = weakref.ref(self)
        self.children.append(child)

gc.disable()
root = Node("root")
child = Node("child")
root.add_child(child)
print(child.parent.name)
ref = weakref.ref(root)
del root
print(ref() is None, child.parent)
gc.enable()`, "The parent holds the child, and the child holds the parent weakly, so there is no cycle. Dropping the root frees it at once, and the child sees None.", { filename: "e6.py", starter: `import weakref\n\n\nclass Node:\n    """A tree node that holds its parent weakly."""\n    ...`, tests: `def test_parent_is_available(self):\n    root = ex.Node("root")\n    child = ex.Node("child")\n    root.add_child(child)\n    self.assertIs(child.parent, root)\n    self.assertIsNone(root.parent)\n\ndef test_parent_is_gone_after_delete(self):\n    import gc\n    gc.disable()\n    try:\n        root = ex.Node("root")\n        child = ex.Node("child")\n        root.add_child(child)\n        del root\n        self.assertIsNone(child.parent)\n    finally:\n        gc.enable()` }),
  ],
  takeaways: ["A weak reference reaches an object without keeping it alive, and gives None once the object is gone.", "WeakValueDictionary, WeakKeyDictionary and WeakSet make caches and registries that forget dead objects.", "weakref.finalize runs clean-up when an object is destroyed, and works where __del__ does not.", "int, str, list and dict cannot be weakly referenced, and a class with __slots__ needs __weakref__.", "A weak parent reference breaks a parent-child cycle."],
  next: { id: "m23-sizes-interning", connection: "You know when objects go. Next you look at how big they are, and at the tricks that Python plays to share some of them." },
  references: [{ title: "weakref: weak references", author: "Python Software Foundation", url: "https://docs.python.org/3/library/weakref.html", note: "ref, the weak collections and finalize." }],
});
