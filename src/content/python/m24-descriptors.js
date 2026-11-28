// Module 24, Lesson 125: Descriptors and property internals.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, sh, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m24-descriptors", n: 125, module: 24,
  title: "Descriptors: the machinery behind attributes",
  subtitle: "The descriptor protocol, data and non-data descriptors, how property and methods work, and __set_name__",
  intro: "Module 22 told you that when you read obj.attr, a data descriptor on the class beats the instance’s dictionary, and that a method does not. You can now see why. A descriptor is any object that defines __get__, __set__ or __delete__, and that is stored as a class attribute. Python calls those methods when the attribute is read, written or deleted. Properties, methods, class methods, static methods and slots are all descriptors, and writing your own gives you reusable attribute behaviour.",
  objectives: ["State the descriptor protocol, and the difference between data and non-data descriptors", "Write a descriptor that validates a value, and reuse it across classes", "Use __set_name__ so that a descriptor knows its attribute name", "Explain how functions become bound methods", "Write your own simple version of property"],
  parts: [
    part("protocol", "The protocol", 3,
      p("A descriptor is an object with at least one of three methods. __get__(self, obj, owner) is called when the attribute is read, with obj the instance, or None when the attribute is read from the class. __set__(self, obj, value) is called when it is assigned, and __delete__(self, obj) when it is deleted. An object with __set__ or __delete__ is a data descriptor, and takes priority over the instance dictionary. An object with only __get__ is a non-data descriptor, and the instance dictionary wins over it."),
      code(`class Loud:
    """A data descriptor that reports what happens."""

    def __get__(self, obj, owner=None):
        print("get", "from class" if obj is None else "from instance")
        return 42

    def __set__(self, obj, value):
        print("set", value)

class C:
    x = Loud()

c = C()
c.x
c.x = 7
C.x
print(vars(c))`, `get from instance
set 7
get from class
{}`, { filename: "protocol_demo.py", note: "Assigning c.x called __set__, and put nothing in the instance dictionary. Reading from the class passed obj as None." }),
    ),
    part("validated", "A reusable validated attribute", 4,
      p("The use that makes descriptors worth the effort is a rule that you want on several attributes. A property would repeat its code for each one, and a descriptor writes it once. The descriptor needs a place to keep each instance’s value, and a name for it. __set_name__(self, owner, name), which Python calls when the class is created, hands the descriptor the name of the attribute that it was assigned to."),
      code(`class Positive:
    def __set_name__(self, owner, name):
        self.private = "_" + name

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        return getattr(obj, self.private)

    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError("must be positive")
        setattr(obj, self.private, value)

class Rectangle:
    width = Positive()
    height = Positive()

    def __init__(self, width, height):
        self.width = width
        self.height = height

r = Rectangle(3, 4)
print(r.width * r.height, vars(r))

try:
    r.height = -1
except ValueError as error:
    print("rejected:", error)`, `12 {'_width': 3, '_height': 4}
rejected: must be positive`, { filename: "validated_demo.py", note: "One descriptor class guards two attributes. The values are kept in the instance under _width and _height, which __set_name__ worked out from the names in the class body." }),
    ),
    part("property", "property is a descriptor", 3,
      p("The built-in property is written in C, but it is a descriptor with the same three methods, plus the getter, setter and deleter functions that you give it. Here is a version in Python, which behaves the same for the cases that you have used."),
      code(`class MyProperty:
    def __init__(self, fget=None, fset=None):
        self.fget = fget
        self.fset = fset

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        if self.fget is None:
            raise AttributeError("unreadable attribute")
        return self.fget(obj)

    def __set__(self, obj, value):
        if self.fset is None:
            raise AttributeError("read-only attribute")
        self.fset(obj, value)

    def setter(self, fset):
        return MyProperty(self.fget, fset)

class Temperature:
    def __init__(self, celsius):
        self._celsius = celsius

    @MyProperty
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        self._celsius = value

    @MyProperty
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32

t = Temperature(100)
print(t.celsius, t.fahrenheit)
t.celsius = 0
print(t.fahrenheit)

try:
    t.fahrenheit = 50
except AttributeError as error:
    print(error)`, `100 212.0
32.0
read-only attribute`, { filename: "my_property.py", note: "@MyProperty applied the descriptor to the function, and @celsius.setter made a new descriptor with both functions. A property with no setter is read-only because __set__ raises an error, and that is also why it beats an entry in the instance dictionary." }),
    ),
    part("methods", "Functions are descriptors too", 3,
      p("A function defined in a class is a non-data descriptor. Its __get__ is what turns a function into a bound method: when you read obj.method, the function’s __get__ returns an object that remembers obj, and passes it as the first argument when called. That is the whole secret of self. Reading the function from the class returns it unchanged."),
      code(`class Greeter:
    def hello(self, name):
        return f"hello {name} from {type(self).__name__}"

g = Greeter()
bound = g.hello
print(bound("Asha"))
print(bound.__self__ is g, bound.__func__ is Greeter.hello)

function = Greeter.__dict__["hello"]
print(type(function).__name__, type(bound).__name__)
print(function.__get__(g, Greeter)("Ravi"))`, `hello Asha from Greeter
True True
function method
hello Ravi from Greeter`, { filename: "methods_demo.py", note: "function.__get__(g, Greeter) did by hand what g.hello does. classmethod and staticmethod are descriptors too, with a __get__ that binds the class, or binds nothing." }),
      under("Why a function in the instance dictionary is not bound", p("A function stored in an instance’s dictionary is not found through the descriptor path, so it is returned as it is, and does not receive self. That is the other side of the rule that you saw in Module 22: the descriptor machinery only works for attributes that are found on the class.")),
    ),
  ],
  mistakes: [
    t("Storing the value on the descriptor", "The descriptor is shared by all instances. Keep each instance’s value on the instance, as in the example."),
    t("Forgetting the obj-is-None case in __get__", "Reading the attribute from the class passes None. Return the descriptor itself, or handle it."),
    t("Using the same name for the private value and the attribute", "setattr(obj, \"x\", ...) would call __set__ again, forever. Use a different name, such as an underscore."),
    t("Expecting a descriptor to work on an instance attribute", "Descriptors are only active when they are class attributes."),
    t("Writing a descriptor when a property will do", "For one attribute in one class, a property is shorter. Use a descriptor to reuse the logic."),
  ],
  exercises: [
    ex("predict-data", "predict", "Data or non-data?", "What does this print?",
      `class D:
    def __get__(self, obj, owner=None):
        return "descriptor"

class C:
    x = D()

c = C()
c.__dict__["x"] = "instance"
print(c.x)`, "instance", ["D has only __get__, so it is a non-data descriptor."],
      `class D:
    def __get__(self, obj, owner=None):
        return "descriptor"

class C:
    x = D()

c = C()
c.__dict__["x"] = "instance"
print(c.x)`, "A non-data descriptor loses to the instance dictionary. Adding a __set__ method would make it win.", { filename: "e1.py" }),
    ex("predict-bound", "predict", "What does a bound method remember?", "What does this print?",
      `class A:
    def f(self):
        return self

a = A()
m = a.f
print(m() is a, m.__func__ is A.f, A.f(a) is a)`, "True True True", ["A bound method holds the instance and the function."],
      `class A:
    def f(self):
        return self

a = A()
m = a.f
print(m() is a, m.__func__ is A.f, A.f(a) is a)`, "The bound method stores a and the plain function. Calling it passes a as self, which is what A.f(a) does by hand.", { filename: "e2.py" }),
    ex("fix-private-name", "fix", "A descriptor that calls itself", "This descriptor stores the value under its own attribute name, so assigning recurses forever. Fix it so that it stores the value under a name with an underscore, and the program prints 5.",
      `class Num:
    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, obj, owner=None):
        return getattr(obj, self.name)

    def __set__(self, obj, value):
        setattr(obj, self.name, value)

class C:
    n = Num()

c = C()
c.n = 5
print(c.n)`, "5", ["setattr(obj, self.name, ...) goes through __set__ again.", "Keep the value in obj under \"_\" + name."],
      `class Num:
    def __set_name__(self, owner, name):
        self.name = "_" + name

    def __get__(self, obj, owner=None):
        return getattr(obj, self.name)

    def __set__(self, obj, value):
        setattr(obj, self.name, value)

class C:
    n = Num()

c = C()
c.n = 5
print(c.n)`, "The value lives in _n, which is an ordinary instance attribute, and so the descriptor for n is not triggered again.", { filename: "e3.py", verify: false, reason: "The starting code recurses until it fails." }),
    ex("complete-setname", "complete", "Learn the attribute name", "Replace the underscores with the method that Python calls on a descriptor, when the class is created, to tell it its attribute name. It should print age.",
      `class Field:
    def ___(self, owner, name):
        self.name = name

class Person:
    age = Field()

print(Person.age.name)`, "age", ["It has set and name in it."],
      `class Field:
    def __set_name__(self, owner, name):
        self.name = name

class Person:
    age = Field()

print(Person.age.name)`, "__set_name__ is called once for each descriptor in the class body, with the name that it was assigned to.", { filename: "e4.py" }),
    ex("build-typed", "build", "A descriptor that checks the type", "Write a descriptor Typed(kind) that only accepts values of that type, and raises TypeError otherwise, storing the value in the instance. Use it as name = Typed(str) and age = Typed(int) in a class Person. Person(\"Asha\", 30) works, and Person(\"Asha\", \"thirty\") raises TypeError.",
      `class Typed:
    ...

class Person:
    name = Typed(str)
    age = Typed(int)

    def __init__(self, name, age):
        self.name = name
        self.age = age

p = Person("Asha", 30)
print(p.name, p.age)
try:
    Person("Asha", "thirty")
except TypeError as error:
    print("TypeError")`, "Asha 30\nTypeError", ["Store the kind in __init__, the private name in __set_name__.", "isinstance checks the type in __set__."],
      `class Typed:
    """A descriptor that only accepts values of one type."""

    def __init__(self, kind):
        self.kind = kind

    def __set_name__(self, owner, name):
        self.private = "_" + name

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        return getattr(obj, self.private)

    def __set__(self, obj, value):
        if not isinstance(value, self.kind):
            raise TypeError(f"expected {self.kind.__name__}, got {type(value).__name__}")
        setattr(obj, self.private, value)

class Person:
    name = Typed(str)
    age = Typed(int)

    def __init__(self, name, age):
        self.name = name
        self.age = age

p = Person("Asha", 30)
print(p.name, p.age)
try:
    Person("Asha", "thirty")
except TypeError as error:
    print("TypeError")`, "The descriptor is the same for every attribute, and each attribute gets its own type and its own private name.", { filename: "e5.py", starter: `class Typed:\n    """A descriptor that only accepts values of one type."""\n    ...\n\n\nclass Person:\n    name = Typed(str)\n    age = Typed(int)\n\n    def __init__(self, name, age):\n        self.name = name\n        self.age = age`, tests: `def test_accepts_the_right_types(self):\n    p = ex.Person("Asha", 30)\n    self.assertEqual((p.name, p.age), ("Asha", 30))\n\ndef test_rejects_wrong_types(self):\n    with self.assertRaises(TypeError):\n        ex.Person("Asha", "thirty")\n    with self.assertRaises(TypeError):\n        ex.Person(5, 30)\n\ndef test_separate_instances(self):\n    a, b = ex.Person("A", 1), ex.Person("B", 2)\n    self.assertEqual((a.name, b.name), ("A", "B"))\n\ndef test_class_access_gives_the_descriptor(self):\n    self.assertIsInstance(ex.Person.name, ex.Typed)` }),
    ex("challenge-cached", "challenge", "A cached property of your own", "Write a non-data descriptor CachedProperty that wraps a method, computes it the first time, and stores the result in the instance’s dictionary under the same name, so that later reads find it there without calling the method again, because a non-data descriptor loses to the instance dictionary. The demonstration counts the calls.",
      `class CachedProperty:
    ...

class Circle:
    calls = 0

    def __init__(self, r):
        self.r = r

    @CachedProperty
    def area(self):
        Circle.calls += 1
        return 3 * self.r ** 2

c = Circle(2)
print(c.area, c.area, Circle.calls)`, "12 12 1", ["__set_name__ gives the attribute name.", "In __get__, compute the value and put it in obj.__dict__[name]. Do not define __set__."],
      `class CachedProperty:
    """A non-data descriptor that computes a value once, and keeps it in the instance."""

    def __init__(self, function):
        self.function = function

    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        value = self.function(obj)
        obj.__dict__[self.name] = value
        return value

class Circle:
    calls = 0

    def __init__(self, r):
        self.r = r

    @CachedProperty
    def area(self):
        Circle.calls += 1
        return 3 * self.r ** 2

c = Circle(2)
print(c.area, c.area, Circle.calls)`, "The first read ran __get__, which stored the value in the instance dictionary. After that, the lookup finds the dictionary entry before it reaches the non-data descriptor, so the method is not called again. This is how functools.cached_property works.", { filename: "e6.py", starter: `class CachedProperty:\n    """A non-data descriptor that computes a value once, and keeps it in the instance."""\n    ...`, tests: `def test_computes_once(self):\n    class Thing:\n        calls = 0\n\n        @ex.CachedProperty\n        def value(self):\n            Thing.calls += 1\n            return 42\n\n    t = Thing()\n    self.assertEqual((t.value, t.value), (42, 42))\n    self.assertEqual(Thing.calls, 1)\n\ndef test_each_instance_has_its_own(self):\n    class Thing:\n        def __init__(self, n):\n            self.n = n\n\n        @ex.CachedProperty\n        def double(self):\n            return self.n * 2\n\n    self.assertEqual((Thing(1).double, Thing(5).double), (2, 10))\n\ndef test_stored_in_instance_dict(self):\n    class Thing:\n        @ex.CachedProperty\n        def value(self):\n            return 1\n\n    t = Thing()\n    t.value\n    self.assertIn("value", vars(t))` }),
  ],
  takeaways: ["A descriptor is a class attribute with __get__, __set__ or __delete__, which Python calls for reading, writing and deleting.", "With __set__ or __delete__ it is a data descriptor and beats the instance dictionary. With only __get__ it loses to it.", "__set_name__ tells a descriptor its attribute name, so that it can keep each instance’s value on the instance.", "property, methods, classmethod, staticmethod and slots are all descriptors, and a function’s __get__ makes a bound method.", "Write a descriptor to reuse attribute behaviour across classes, and a property for a single attribute."],
  next: { id: "m24-new-init-slots", connection: "Descriptors control attributes. Next you look at how an object is made: __new__ and __init__, and how classes, with slots and the MRO, are laid out." },
  references: [{ title: "Descriptor HowTo Guide", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/descriptor.html", note: "The protocol, with Python equivalents of property, methods and slots." }, { title: "Data model: implementing descriptors", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#implementing-descriptors", note: "The exact rules for __get__, __set__ and __delete__." }],
});
