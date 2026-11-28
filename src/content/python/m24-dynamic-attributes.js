// Module 24, Lesson 127: Dynamic attributes.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m24-dynamic-attributes", n: 127, module: 24,
  title: "Dynamic attributes: __getattr__, __getattribute__ and friends",
  subtitle: "Dynamic attributes, __getattr__, __getattribute__, __setattr__, __delattr__, proxies and delegation",
  intro: "So far an attribute was either there or it raised an AttributeError. Python lets a class change that: it can supply attributes that do not exist, intercept every read and write, and forward access to another object. These hooks are what make proxies, lazy objects, wrappers and many libraries’ clever interfaces possible. They are also easy to get wrong, because an attribute hook that touches an attribute can call itself without end.",
  objectives: ["Use __getattr__ to supply attributes that are not found", "Use __getattribute__ to intercept every read, and avoid infinite recursion", "Use __setattr__ and __delattr__ to control writing and deleting", "Build a proxy that forwards attribute access to another object", "Choose between these hooks, properties and descriptors"],
  parts: [
    part("getattr", "__getattr__: when nothing is found", 3,
      p("__getattr__(self, name) is called only after the normal lookup has failed. It is the hook for computed or default attributes: return a value, or raise AttributeError for names that you do not want to supply. It is safe from recursion because it is not called for attributes that exist."),
      code(`class Config:
    def __init__(self, **values):
        self._values = values

    def __getattr__(self, name):
        try:
            return self._values[name]
        except KeyError:
            raise AttributeError(name) from None

c = Config(host="localhost", port=8080)
print(c.host, c.port)

try:
    c.timeout
except AttributeError:
    print("AttributeError")

print(getattr(c, "timeout", "default"), hasattr(c, "port"))`, `localhost 8080
AttributeError
default True`, { filename: "getattr_demo.py", note: "Reading c.host found nothing in the normal lookup, so __getattr__ looked in the dictionary. Raising AttributeError for a missing name is what lets getattr with a default and hasattr work correctly." }),
    ),
    part("getattribute", "__getattribute__: every read", 4,
      p("__getattribute__(self, name) is called for every attribute read, before the normal lookup. It is powerful, and dangerous: inside it, reading self.anything calls __getattribute__ again. To reach attributes without recursion, call object.__getattribute__(self, name), or super().__getattribute__(name)."),
      code(`class Logged:
    def __init__(self):
        self.value = 1

    def __getattribute__(self, name):
        if not name.startswith("__"):
            print("reading", name)
        return super().__getattribute__(name)

x = Logged()
print(x.value)

class Hidden:
    def __init__(self):
        self.public = 1
        self._private = 2

    def __getattribute__(self, name):
        if name.startswith("_") and not name.startswith("__"):
            raise AttributeError(name)
        return super().__getattribute__(name)

h = Hidden()
print(h.public, getattr(h, "_private", "hidden"))`, `reading value
1
1 hidden`, { filename: "getattribute_demo.py", note: "Calling super().__getattribute__ is the way to do the normal lookup from inside the hook. __getattr__ is called after the normal lookup fails, and __getattribute__ before it starts. If __getattribute__ raises AttributeError, Python then calls __getattr__, if there is one." }),
      warn("The infinite-recursion trap", "Writing return self.other inside __getattribute__ calls __getattribute__ for other, which does the same again. Always go through super() or object.__getattribute__ for the attributes of the object itself."),
    ),
    part("setattr", "Controlling writes and deletes", 3,
      p("__setattr__(self, name, value) is called for every assignment, and __delattr__(self, name) for every del. Inside __setattr__, assign with super().__setattr__ or object.__setattr__, and not with self.name = value, which would call the hook again. This is how a class can make itself read-only, or record every change."),
      code(`class Frozen:
    def __init__(self, **values):
        for name, value in values.items():
            object.__setattr__(self, name, value)

    def __setattr__(self, name, value):
        raise AttributeError("this object is read-only")

    def __delattr__(self, name):
        raise AttributeError("this object is read-only")

f = Frozen(a=1)
print(f.a)

for action in (lambda: setattr(f, "a", 2), lambda: delattr(f, "a")):
    try:
        action()
    except AttributeError as error:
        print(error)`, `1
this object is read-only
this object is read-only`, { filename: "setattr_demo.py", note: "__init__ used object.__setattr__ to get past the class’s own block. Compare the frozen dataclass of Module 19, which works in a similar way." }),
    ),
    part("proxy", "A proxy that forwards everything", 4,
      p("A proxy stands in for another object, and forwards what is asked of it, perhaps adding something on the way, such as logging, access checks or lazy loading. __getattr__ is the natural tool, because it is called only for the names that the proxy itself does not have, and so it can pass those on."),
      code(`class LoggingProxy:
    def __init__(self, target):
        self._target = target
        self.log = []

    def __getattr__(self, name):
        value = getattr(self._target, name)
        if callable(value):
            def wrapper(*args, **kwargs):
                self.log.append(name)
                return value(*args, **kwargs)
            return wrapper
        return value

proxy = LoggingProxy([3, 1, 2])
proxy.append(0)
proxy.sort()
print(proxy.count(1), proxy.log)
print(proxy._target)`, `1 ['append', 'sort', 'count']
[0, 1, 2, 3]`, { filename: "proxy_demo.py", note: "append, sort and count are not attributes of the proxy, so each went to __getattr__, which looked it up on the list and wrapped the method. Special methods such as len(proxy) are looked up on the type, and are not forwarded by __getattr__, so a full proxy defines them too." }),
      table(["Use it for"], ["__getattr__", "Missing names: defaults, computed attributes, forwarding"], ["__getattribute__", "Every read: access control and logging, with care"], ["__setattr__, __delattr__", "Every write and delete: read-only objects, change tracking"], ["A property or a descriptor", "A known attribute with its own rule. Prefer it when you can name the attributes"]),
    ),
  ],
  mistakes: [
    t("Infinite recursion in __getattribute__ or __setattr__", "Use super() or object.__getattribute__ and object.__setattr__ for the object’s own attributes."),
    t("A __getattr__ that returns None for everything", "hasattr is then always true, and typos go unnoticed. Raise AttributeError for names that you do not support."),
    t("Forgetting that special methods are not forwarded", "len(proxy) and proxy + 1 look on the type. Define the special methods that you need."),
    t("Using __getattribute__ when __getattr__ is enough", "It runs for every read, and is slower and riskier."),
    t("Hiding attributes with __getattr__", "It is only called for missing names. To hide an existing one, use __getattribute__."),
  ],
  exercises: [
    ex("predict-getattr", "predict", "Which hook runs?", "What does this print?",
      `class A:
    x = 1

    def __getattr__(self, name):
        return f"missing {name}"

a = A()
print(a.x, a.y)`, "1 missing y", ["__getattr__ is only called when the normal lookup fails."],
      `class A:
    x = 1

    def __getattr__(self, name):
        return f"missing {name}"

a = A()
print(a.x, a.y)`, "x was found on the class, so __getattr__ was not involved. y was not found anywhere.", { filename: "e1.py" }),
    ex("predict-setattr", "predict", "Who sets the attribute?", "What does this print?",
      `class A:
    def __setattr__(self, name, value):
        super().__setattr__(name, value * 2)

a = A()
a.n = 5
print(a.n, vars(a))`, "10 {'n': 10}", ["Every assignment goes through __setattr__."],
      `class A:
    def __setattr__(self, name, value):
        super().__setattr__(name, value * 2)

a = A()
a.n = 5
print(a.n, vars(a))`, "The hook doubled the value before storing it, through super().__setattr__.", { filename: "e2.py" }),
    ex("fix-recursion", "fix", "A hook that calls itself", "This __setattr__ stores the value with setattr, which calls __setattr__ again, until Python gives up with a RecursionError. Fix it so that the program prints set n and then 5.",
      `class A:
    def __setattr__(self, name, value):
        print("set", name)
        setattr(self, name, value)

a = A()
a.n = 5
print(a.n)`, "set n\n5", ["setattr(self, ...) goes through __setattr__ again.", "Store through the parent’s implementation."],
      `class A:
    def __setattr__(self, name, value):
        print("set", name)
        super().__setattr__(name, value)

a = A()
a.n = 5
print(a.n)`, "super().__setattr__ does the normal store without calling the hook again.", { filename: "e3.py", verify: false, reason: "The starting code fails with a RecursionError on purpose." }),
    ex("complete-getattribute", "complete", "The normal lookup", "Replace the underscores with the call that does the normal attribute lookup from inside __getattribute__. It should print 7.",
      `class A:
    def __init__(self):
        self.v = 7

    def __getattribute__(self, name):
        return ___().__getattribute__(name)

print(A().v)`, "7", ["The same built-in as for methods of a parent class."],
      `class A:
    def __init__(self):
        self.v = 7

    def __getattribute__(self, name):
        return super().__getattribute__(name)

print(A().v)`, "super().__getattribute__ performs the standard lookup, and so does not recurse.", { filename: "e4.py" }),
    ex("build-defaults", "build", "Attributes with defaults", "Write a class Settings, built from keyword arguments, whose missing attributes give 0 when their name ends with _count, and raise AttributeError otherwise. Settings(a=1).a is 1, Settings().hits_count is 0, and Settings().other raises AttributeError.",
      `class Settings:
    ...

s = Settings(a=1)
print(s.a, s.hits_count, getattr(s, "other", "none"))`, "1 0 none", ["Store the keyword arguments as attributes with setattr.", "__getattr__ is only called for missing names."],
      `class Settings:
    """Settings with a default of zero for names that end in _count."""

    def __init__(self, **values):
        for name, value in values.items():
            setattr(self, name, value)

    def __getattr__(self, name):
        if name.endswith("_count"):
            return 0
        raise AttributeError(name)

s = Settings(a=1)
print(s.a, s.hits_count, getattr(s, "other", "none"))`, "Names that exist are found normally. Missing names reach __getattr__, which supplies a default for one pattern and refuses the rest.", { filename: "e5.py", starter: `class Settings:\n    """Settings with a default of zero for names that end in _count."""\n    ...`, tests: `def test_existing(self):\n    self.assertEqual(ex.Settings(a=1).a, 1)\n\ndef test_default_count(self):\n    self.assertEqual(ex.Settings().hits_count, 0)\n    self.assertEqual(ex.Settings(hits_count=5).hits_count, 5)\n\ndef test_unknown_raises(self):\n    with self.assertRaises(AttributeError):\n        ex.Settings().other\n    self.assertFalse(hasattr(ex.Settings(), "other"))` }),
    ex("challenge-proxy", "challenge", "A read-only proxy", "Write ReadOnly(target), a proxy that lets you read the target’s attributes and call its methods that do not change it, but refuses any attempt to set or delete an attribute through the proxy, with AttributeError. Reading is forwarded with __getattr__. The demonstration wraps an object with a count attribute.",
      `class ReadOnly:
    ...

class Counter:
    def __init__(self):
        self.count = 3

    def double(self):
        return self.count * 2

view = ReadOnly(Counter())
print(view.count, view.double())
try:
    view.count = 10
except AttributeError:
    print("read-only")`, "3 6\nread-only", ["Store the target with object.__setattr__, since __setattr__ is blocked.", "__getattr__ forwards names that the proxy does not have."],
      `class ReadOnly:
    """A view of an object that can be read but not changed."""

    def __init__(self, target):
        object.__setattr__(self, "_target", target)

    def __getattr__(self, name):
        return getattr(object.__getattribute__(self, "_target"), name)

    def __setattr__(self, name, value):
        raise AttributeError("read-only view")

    def __delattr__(self, name):
        raise AttributeError("read-only view")

class Counter:
    def __init__(self):
        self.count = 3

    def double(self):
        return self.count * 2

view = ReadOnly(Counter())
print(view.count, view.double())
try:
    view.count = 10
except AttributeError:
    print("read-only")`, "The proxy blocks writes with __setattr__, and forwards reads with __getattr__. It does not stop methods of the target from changing the target, because they run on the target itself, so it is a convenience and not a security feature.", { filename: "e6.py", starter: `class ReadOnly:\n    """A view of an object that can be read but not changed."""\n    ...`, tests: `def test_forwards_reads_and_calls(self):\n    class C:\n        def __init__(self):\n            self.count = 3\n\n        def double(self):\n            return self.count * 2\n\n    view = ex.ReadOnly(C())\n    self.assertEqual((view.count, view.double()), (3, 6))\n\ndef test_refuses_writes_and_deletes(self):\n    class C:\n        count = 1\n\n    view = ex.ReadOnly(C())\n    with self.assertRaises(AttributeError):\n        view.count = 5\n    with self.assertRaises(AttributeError):\n        del view.count\n\ndef test_missing_attribute(self):\n    with self.assertRaises(AttributeError):\n        ex.ReadOnly(object()).nothing` }),
  ],
  takeaways: ["__getattr__ runs only when the normal lookup fails, and is the hook for defaults, computed names and forwarding.", "__getattribute__ runs for every read, and must reach the object’s own attributes through super() or object.__getattribute__.", "__setattr__ and __delattr__ control every write and delete, and must store through super() or object.__setattr__.", "A proxy forwards unknown names with __getattr__, but special methods are looked up on the type and need their own definitions.", "Prefer a property or a descriptor when the attribute names are known in advance."],
  next: { id: "m24-metaclasses", connection: "You can control objects. Next you control the classes that make them, with metaclasses." },
  references: [{ title: "Data model: customizing attribute access", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#customizing-attribute-access", note: "__getattr__, __getattribute__, __setattr__ and __delattr__." }],
});
