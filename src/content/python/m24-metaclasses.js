// Module 24, Lesson 128: Metaclasses and dynamic class creation.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m24-metaclasses", n: 128, module: 24,
  title: "Metaclasses: the classes that make classes",
  subtitle: "Dynamic class creation with type, custom metaclasses, __init_subclass__ and when not to use a metaclass",
  intro: "If everything is an object, then a class is an object too, and it was made by something. That something is its metaclass, and unless you say otherwise it is type. A metaclass lets you take part in the making of a class: add to it, check it, register it. It is the deepest hook in the language, and one that most programs never need. Knowing how it works shows you how classes really are made, and what tools such as enumerations, abstract base classes and many libraries do under the surface.",
  objectives: ["Create a class at run time with type(name, bases, namespace)", "Explain that a class statement calls its metaclass, and write a metaclass that registers or checks classes", "Use __init_subclass__ for the common jobs that need no metaclass", "Describe the roles of __prepare__, __new__, __init__ and __call__ in a metaclass", "Say when a metaclass is the wrong tool"],
  parts: [
    part("type", "type makes classes", 3,
      p("Called with one argument, type(obj) tells you the class of obj. Called with three, type(name, bases, namespace) makes a new class. A class statement is only a convenient way of calling it: Python runs the body of the class to fill a dictionary, and then calls the metaclass with the name, the bases and that dictionary. That means you can build classes from data, at run time."),
      code(`def hello(self):
    return f"hello from {type(self).__name__}"

Dynamic = type("Dynamic", (object,), {"x": 1, "hello": hello})

d = Dynamic()
print(d.hello(), Dynamic.x, Dynamic.__name__)
print(type(Dynamic).__name__, type(type).__name__)

class Static:
    x = 1
    hello = hello

print(type(Static) is type(Dynamic), sorted(set(vars(Dynamic)) & {"x", "hello"}))`, `hello from Dynamic 1 Dynamic
type type
True ['hello', 'x']`, { filename: "type_demo.py", note: "The class made with type has the same kind of attributes as one made with a class statement. The class of a class is type, and the class of type is type itself." }),
    ),
    part("meta", "A metaclass of your own", 4,
      p("A metaclass is a subclass of type. Name it in the class statement with metaclass=, and Python calls it to create the class, and also for every subclass. The methods to know are __new__, which makes the class and may change the namespace first, and __init__, which sets up the class after it exists. A common use is a registry, in which every class that is defined records itself."),
      code(`class Registry(type):
    classes = {}

    def __init__(cls, name, bases, namespace):
        super().__init__(name, bases, namespace)
        Registry.classes[name] = cls

class Plugin(metaclass=Registry):
    pass

class CsvPlugin(Plugin):
    pass

class JsonPlugin(Plugin):
    pass

print(sorted(Registry.classes))
print(type(JsonPlugin).__name__)`, `['CsvPlugin', 'JsonPlugin', 'Plugin']
Registry`, { filename: "registry_meta.py", note: "Defining each class ran Registry.__init__, so the registry filled itself. Subclasses use the metaclass of their parent, so only the base class names it." }),
      code(`class Checked(type):
    def __new__(mcs, name, bases, namespace):
        if name != "Base" and "run" not in namespace:
            raise TypeError(f"{name} must define run")
        namespace["kind"] = name.lower()
        return super().__new__(mcs, name, bases, namespace)

class Base(metaclass=Checked):
    pass

class Job(Base):
    def run(self):
        return "running"

print(Job.kind, Job().run())

try:
    class Broken(Base):
        pass
except TypeError as error:
    print(error)`, `job running
Broken must define run`, { filename: "checked_meta.py", note: "__new__ saw the namespace before the class existed, so it could refuse a class, and add an attribute to it." }),
    ),
    part("hooks", "The other hooks", 3,
      p("A metaclass has two more methods worth knowing. __prepare__ chooses the dictionary that the class body runs in, so that it can be a special mapping, which is how an enumeration could notice the order of its members. And __call__ runs when you call the class, so a metaclass can control how instances are made, as a singleton would: it sits above the __new__ and __init__ of the class itself."),
      code(`class Counting(type):
    def __call__(cls, *args, **kwargs):
        cls.made = getattr(cls, "made", 0) + 1
        return super().__call__(*args, **kwargs)

class Thing(metaclass=Counting):
    def __init__(self):
        pass

Thing()
Thing()
print(Thing.made)`, "2", { filename: "call_meta.py", note: "Each Thing() went through the metaclass’s __call__ first, which counted it, and then through type.__call__, which ran __new__ and __init__ of Thing." }),
    ),
    part("alternatives", "Usually, you do not need one", 4,
      p("A metaclass is heavy, and it has a cost: two classes with different metaclasses may not be combined, and a reader has to understand the whole mechanism. Python gives lighter tools for most of the jobs. __init_subclass__ is called on a parent class every time a subclass is defined, and covers registries and checks. A class decorator changes a class after it is made. A descriptor, with __set_name__, covers attribute rules."),
      code(`class Plugin:
    registry = {}

    def __init_subclass__(cls, /, name=None, **kwargs):
        super().__init_subclass__(**kwargs)
        Plugin.registry[name or cls.__name__.lower()] = cls

class Csv(Plugin):
    pass

class Json(Plugin, name="js"):
    pass

print(sorted(Plugin.registry))
print(type(Json).__name__)`, `['csv', 'js']
type`, { filename: "init_subclass.py", note: "The same registry as before, with no metaclass: the class of Json is still plain type. Keyword arguments in the class statement, such as name=, are passed to __init_subclass__." }),
      note("A rule of thumb", "Reach for __init_subclass__ or a class decorator first. Use a metaclass when you must change how the class itself is built, as in __prepare__ or __new__ with the namespace, or control how instances are created from above."),
    ),
  ],
  mistakes: [
    t("Using a metaclass when __init_subclass__ will do", "The lighter hook is easier to read and does not block other metaclasses."),
    t("Forgetting to call super() in a metaclass method", "Without super().__new__ no class is made, and without super().__init__ the class is not set up."),
    t("Mixing classes with different metaclasses", "Python raises a TypeError about a metaclass conflict. The metaclasses must be related by inheritance."),
    t("Confusing the metaclass with the base class", "The base class is a parent in the hierarchy. The metaclass is the class of the class."),
    t("Changing the namespace in __init__", "By then the class exists. Change the namespace in __new__, or the class with setattr."),
  ],
  exercises: [
    ex("predict-type", "predict", "A class from data", "What does this print?",
      `Point = type("Point", (), {"x": 0, "y": 0, "describe": lambda self: f"({self.x}, {self.y})"})
p = Point()
p.x = 3
print(p.describe(), Point.__name__, type(Point).__name__)`, "(3, 0) Point type", ["The namespace gives the class its attributes."],
      `Point = type("Point", (), {"x": 0, "y": 0, "describe": lambda self: f"({self.x}, {self.y})"})
p = Point()
p.x = 3
print(p.describe(), Point.__name__, type(Point).__name__)`, "The dictionary became the class body. The instance’s x hides the class’s x, and the class of Point is type.", { filename: "e1.py" }),
    ex("predict-meta-order", "predict", "When does a metaclass run?", "What does this print?",
      `class M(type):
    def __init__(cls, name, bases, ns):
        print("making", name)
        super().__init__(name, bases, ns)

class A(metaclass=M):
    print("in A body")

class B(A):
    print("in B body")

print("done")`, "in A body\nmaking A\nin B body\nmaking B\ndone", ["The class body runs first, and then the metaclass is called."],
      `class M(type):
    def __init__(cls, name, bases, ns):
        print("making", name)
        super().__init__(name, bases, ns)

class A(metaclass=M):
    print("in A body")

class B(A):
    print("in B body")

print("done")`, "Python runs the body to build the namespace, then calls the metaclass with it. B inherits the metaclass, so B is made the same way.", { filename: "e2.py" }),
    ex("fix-super", "fix", "A metaclass that makes no class", "This metaclass forgets to call super().__new__, so the class statement gives None. Fix it so that the program prints Thing.",
      `class M(type):
    def __new__(mcs, name, bases, ns):
        ns["tag"] = "x"

class Thing(metaclass=M):
    pass

print(Thing.__name__)`, "Thing", ["__new__ must return the class.", "Call super().__new__ with the same arguments."],
      `class M(type):
    def __new__(mcs, name, bases, ns):
        ns["tag"] = "x"
        return super().__new__(mcs, name, bases, ns)

class Thing(metaclass=M):
    pass

print(Thing.__name__)`, "The metaclass’s __new__ has to return the new class, and type.__new__ is what makes it.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-init-subclass", "complete", "The lighter hook", "Replace the underscores with the special method that a parent class receives each time that a subclass is defined. It should print ['A', 'B'].",
      `class Base:
    names = []

    def ___(cls, **kwargs):
        super().___(**kwargs)
        Base.names.append(cls.__name__)

class A(Base):
    pass

class B(Base):
    pass

print(Base.names)`, "['A', 'B']", ["It has init and subclass in its name. It is a class method implicitly."],
      `class Base:
    names = []

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        Base.names.append(cls.__name__)

class A(Base):
    pass

class B(Base):
    pass

print(Base.names)`, "__init_subclass__ is called on the parent for each new subclass, which makes a registry without a metaclass.", { filename: "e4.py" }),
    ex("build-validator", "build", "Classes that must define certain methods", "Write a base class Interface that uses __init_subclass__ to check that every subclass defines the methods named in a class attribute required, a tuple of names, raising TypeError with the missing name if it does not. A subclass of Shape with required = (\"area\",) must define area.",
      `class Interface:
    required = ()

    ...

class Shape(Interface):
    required = ("area",)

class Square(Shape):
    def area(self):
        return 4

print(Square().area())
try:
    class Bad(Shape):
        pass
except TypeError as error:
    print(error)`, "4\nBad must define area", ["Check each name in cls.required with hasattr, or with a lookup in the class.", "Shape itself defines no area, so only check subclasses of subclasses."],
      `class Interface:
    """Subclasses must define the methods that required lists."""

    required = ()

    def __init_subclass__(cls, **kwargs):
        super().__init_subclass__(**kwargs)
        if "required" in cls.__dict__:
            return
        for name in cls.required:
            if not callable(getattr(cls, name, None)):
                raise TypeError(f"{cls.__name__} must define {name}")

class Shape(Interface):
    required = ("area",)

class Square(Shape):
    def area(self):
        return 4

print(Square().area())
try:
    class Bad(Shape):
        pass
except TypeError as error:
    print(error)`, "A class that sets its own required list is declaring the rule, and is skipped. Every class below it is checked when it is defined, before any instance exists.", { filename: "e5.py", starter: `class Interface:\n    """Subclasses must define the methods that required lists."""\n\n    required = ()\n    ...`, tests: `def test_valid_subclass(self):\n    class Shape(ex.Interface):\n        required = ("area",)\n\n    class Square(Shape):\n        def area(self):\n            return 4\n\n    self.assertEqual(Square().area(), 4)\n\ndef test_missing_method(self):\n    class Shape(ex.Interface):\n        required = ("area",)\n\n    with self.assertRaises(TypeError) as caught:\n        class Bad(Shape):\n            pass\n    self.assertIn("area", str(caught.exception))\n\ndef test_inherited_method_counts(self):\n    class Shape(ex.Interface):\n        required = ("area",)\n\n    class Square(Shape):\n        def area(self):\n            return 1\n\n    class Cube(Square):\n        pass\n\n    self.assertEqual(Cube().area(), 1)` }),
    ex("challenge-singleton-meta", "challenge", "A singleton metaclass", "Write a metaclass Singleton whose classes make only one instance: calling the class again returns the first instance, and __init__ runs only the first time. The demonstration counts the calls to __init__.",
      `class Singleton(type):
    ...

class Config(metaclass=Singleton):
    inits = 0

    def __init__(self):
        Config.inits += 1

a = Config()
b = Config()
print(a is b, Config.inits)`, "True 1", ["Keep a dictionary of instances on the metaclass, keyed by class.", "__call__ checks it before calling super().__call__."],
      `class Singleton(type):
    """A metaclass whose classes have a single instance."""

    _instances = {}

    def __call__(cls, *args, **kwargs):
        if cls not in Singleton._instances:
            Singleton._instances[cls] = super().__call__(*args, **kwargs)
        return Singleton._instances[cls]

class Config(metaclass=Singleton):
    inits = 0

    def __init__(self):
        Config.inits += 1

a = Config()
b = Config()
print(a is b, Config.inits)`, "Because the metaclass’s __call__ runs before __new__ and __init__, it can skip both. A __new__-based singleton cannot stop __init__ running again, which is the difference.", { filename: "e6.py", starter: `class Singleton(type):\n    """A metaclass whose classes have a single instance."""\n    ...`, tests: `def test_one_instance_and_one_init(self):\n    class Config(metaclass=ex.Singleton):\n        inits = 0\n\n        def __init__(self):\n            Config.inits += 1\n\n    a, b = Config(), Config()\n    self.assertIs(a, b)\n    self.assertEqual(Config.inits, 1)\n\ndef test_separate_classes_have_separate_instances(self):\n    class A(metaclass=ex.Singleton):\n        pass\n\n    class B(metaclass=ex.Singleton):\n        pass\n\n    self.assertIsNot(A(), B())\n    self.assertIs(A(), A())` }),
  ],
  takeaways: ["type(name, bases, namespace) makes a class, and a class statement is a way of calling the metaclass with the body’s namespace.", "A metaclass is a subclass of type. Its __new__ makes the class, its __init__ sets it up, __prepare__ chooses the namespace, and __call__ controls instance creation.", "A metaclass is inherited by subclasses, and two metaclasses must be related to be combined.", "__init_subclass__ and class decorators do most of the jobs that metaclasses were used for, with less machinery.", "Use a metaclass only when you must change how a class is built or called from above."],
  next: { id: "m24-abc-dataclass-internals", connection: "The last lesson shows two tools that you have used, abstract base classes and dataclasses, and how they work inside." },
  references: [{ title: "Data model: customizing class creation", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#customizing-class-creation", note: "Metaclasses, __prepare__ and __init_subclass__." }, { title: "type", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#type", note: "The three-argument form that creates classes." }],
});
