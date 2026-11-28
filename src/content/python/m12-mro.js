// Module 12, Lesson 70: Multiple inheritance and the method resolution order.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-mro", n: 70, module: 12,
  title: "Multiple inheritance and the method resolution order",
  subtitle: "Multiple inheritance, MRO, cooperative super() and mixins",
  intro: "A class can have more than one parent. That is powerful, and it raises a question: if two parents both define a method, which one is used? Python answers with a fixed, predictable order called the method resolution order, or MRO. Once you can read it, multiple inheritance stops being mysterious, and you can use its safest form, the mixin.",
  objectives: ["Write a class with several parents", "Read a class’s MRO, and say what it means", "Predict which method runs in a diamond-shaped hierarchy", "Explain how super() follows the MRO and not just the direct parent", "Write a small mixin that adds one ability"],
  parts: [
    part("multiple", "More than one parent", 3,
      p("List the parents in brackets, separated by commas. The new class inherits from all of them."),
      code(`class Swimmer:
    def swim(self):
        return "swimming"

class Flyer:
    def fly(self):
        return "flying"

class Duck(Swimmer, Flyer):
    pass

d = Duck()
print(d.swim(), d.fly())`, "swimming flying", { filename: "multiple.py" }),
      p("When the parents have no methods in common, nothing needs deciding. The trouble starts when they share a method name, or share a common ancestor."),
    ),
    part("mro", "The method resolution order", 4,
      p("Every class has an MRO, a list of classes that Python searches, in order, for an attribute. It begins with the class itself, never puts a class ahead of its own parents, and keeps the order in which you listed the parents. You can print it with the class attribute __mro__."),
      code(`class A:
    def hello(self):
        return "A"

class B(A):
    def hello(self):
        return "B" + super().hello()

class C(A):
    def hello(self):
        return "C" + super().hello()

class D(B, C):
    def hello(self):
        return "D" + super().hello()

print([cls.__name__ for cls in D.__mro__])
print(D().hello())`, `['D', 'B', 'C', 'A', 'object']
DBCA`, { filename: "diamond.py", note: "The four classes form a diamond with A at the bottom. A is searched last, after both B and C, and every class appears once." }),
      p("The surprise is in super(). It does not mean “my parent”. It means “the next class in the MRO of the object’s class”. When D().hello() reaches B, super() goes to C, not to A, because C comes next in D’s MRO. That is why each class in the chain gets to run exactly once, which is called cooperative inheritance. For it to work, every method in the chain should call super()."),
      under("The rule behind the order", p("Python uses an algorithm called C3 linearization, which was adopted in Python 2.3. It guarantees a rule called monotonicity: if one class comes before another in a class’s MRO, it also comes before it in the MRO of every subclass. Reading the order is almost always enough, and you rarely need to work it out by hand.")),
    ),
    part("conflict", "When the order is impossible", 3,
      p("Sometimes your list of parents cannot be satisfied. If you list a class before one of its own subclasses, there is no consistent order, and Python refuses at once."),
      code(`class A:
    pass

class B(A):
    pass

try:
    class C(A, B):
        pass
except TypeError:
    print("inconsistent MRO")`, "inconsistent MRO", { filename: "conflict.py", note: "A must come after B, since B is a subclass of A, but C’s parent list says A first." }),
      p("The fix is to list the more specific class first: class C(B, A). In general, list parents from the most specific to the most general."),
    ),
    part("mixin", "Mixins: small abilities to add to a class", 3,
      p("The safest use of multiple inheritance is the mixin: a small class that provides one ability, is not meant to stand alone, and has no __init__ of its own. You add it to a class to give it that ability."),
      code(`import json

class JsonMixin:
    def to_json(self):
        return json.dumps(vars(self), sort_keys=True)

class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

class JsonPoint(JsonMixin, Point):
    pass

print(JsonPoint(1, 2).to_json())`, '{"x": 1, "y": 2}', { filename: "mixin.py", note: "The mixin uses only vars(self), so it works with any class. Putting it first in the list lets it override parent methods if it needs to." }),
      note("Prefer a clear design", "Multiple inheritance is easy to overuse. A hierarchy with several parents and a diamond is hard to read and debug. If a mixin or two cannot solve it, composition (the next lesson) usually can."),
    ),
  ],
  mistakes: [
    t("Assuming super() means the direct parent", "It follows the MRO of the object’s class, so it may reach a sibling. Read __mro__ when the order matters."),
    t("A method in the chain that does not call super()", "The chain stops there, and the classes after it never run."),
    t("Listing parents in the wrong order", "Put the more specific class first. An impossible order is a TypeError at class creation."),
    t("Giving a mixin its own __init__", "Mixins combine with unknown classes, so keep them free of set-up, or pass arguments along carefully."),
    t("Reaching for multiple inheritance first", "Try composition or a single parent first."),
  ],
  exercises: [
    ex("predict-mro", "predict", "The search order", "What does this print?",
      `class X:
    pass

class Y(X):
    pass

class Z(Y, X):
    pass

print([cls.__name__ for cls in Z.__mro__])`, "['Z', 'Y', 'X', 'object']", ["Each class comes before its own parents."],
      `class X:
    pass

class Y(X):
    pass

class Z(Y, X):
    pass

print([cls.__name__ for cls in Z.__mro__])`, "Z first, then Y, which comes before its own parent X, and object last.", { filename: "e1.py" }),
    ex("predict-super", "predict", "Who runs next?", "What does this print?",
      `class A:
    def go(self):
        return "A"

class B(A):
    def go(self):
        return "B" + super().go()

class C(A):
    def go(self):
        return "C" + super().go()

class D(C, B):
    pass

print(D().go())`, "CBA", ["Write down D’s MRO first.", "super() inside C goes to the next class after C in that order."],
      `class A:
    def go(self):
        return "A"

class B(A):
    def go(self):
        return "B" + super().go()

class C(A):
    def go(self):
        return "C" + super().go()

class D(C, B):
    pass

print(D().go())`, "D’s MRO is D, C, B, A, object. C.go runs first, and its super() goes to B, not to A.", { filename: "e2.py" }),
    ex("fix-order", "fix", "An impossible parent list", "This raises a TypeError when the class is defined. Fix the order of the parents so that the program prints Worker.",
      `class Person:
    pass

class Employee(Person):
    pass

class Worker(Person, Employee):
    pass

print(Worker.__name__)`, "Worker", ["A class must come before its own parents in the list.", "Employee is a subclass of Person."],
      `class Person:
    pass

class Employee(Person):
    pass

class Worker(Employee, Person):
    pass

print(Worker.__name__)`, "Listing the more specific class first gives a consistent order: Worker, Employee, Person, object.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-mixin", "complete", "Add the ability", "Replace the underscores so that Report gets the shout method from the mixin. It should print DONE.",
      `class ShoutMixin:
    def shout(self):
        return self.text.upper()

class Report(___, object):
    def __init__(self, text):
        self.text = text

print(Report("done").shout())`, "DONE", ["The mixin’s name goes in the parent list."],
      `class ShoutMixin:
    def shout(self):
        return self.text.upper()

class Report(ShoutMixin, object):
    def __init__(self, text):
        self.text = text

print(Report("done").shout())`, "Report inherits shout from ShoutMixin, which uses the object’s own text attribute.", { filename: "e4.py" }),
    ex("build-mixin", "build", "A describing mixin", "Write a mixin DescribeMixin with a method describe() that returns the class name followed by the object’s attributes, as in Dog {'name': 'Rex'}. Then write a class Dog(DescribeMixin) with a name. The result for Dog(\"Rex\").describe() is Dog {'name': 'Rex'}.",
      `class DescribeMixin:
    ...

class Dog(DescribeMixin):
    ...

print(Dog("Rex").describe())`, "Dog {'name': 'Rex'}", ["type(self).__name__ is the class name, and vars(self) is a dictionary of attributes."],
      `class DescribeMixin:
    """Adds describe() to any class."""

    def describe(self):
        return f"{type(self).__name__} {vars(self)}"

class Dog(DescribeMixin):
    def __init__(self, name):
        self.name = name

print(Dog("Rex").describe())`, "The mixin needs nothing from the class except that it has attributes, so it can be added to any class.", { filename: "e5.py", starter: `class DescribeMixin:\n    """Adds describe() to any class."""\n    ...\n\n\nclass Dog(DescribeMixin):\n    ...`, tests: `def test_dog(self):\n    self.assertEqual(ex.Dog("Rex").describe(), "Dog {'name': 'Rex'}")\n\ndef test_works_with_other_classes(self):\n    class Cat(ex.DescribeMixin):\n        def __init__(self, lives):\n            self.lives = lives\n\n    self.assertEqual(Cat(9).describe(), "Cat {'lives': 9}")` }),
    ex("challenge-chain", "challenge", "A cooperative chain", "Three classes each add a word, and each must call super() so that all run. Write Base.words() returning an empty list, and Red, Green and Blue, each of which returns super().words() plus its own colour name in lower case. Make class Mix(Red, Green, Blue) so that Mix().words() returns ['blue', 'green', 'red']. Red, Green and Blue must all derive from Base.",
      `class Base:
    ...

class Red(Base):
    ...

class Green(Base):
    ...

class Blue(Base):
    ...

class Mix(Red, Green, Blue):
    ...

print(Mix().words())`, "['blue', 'green', 'red']", ["Mix’s MRO is Mix, Red, Green, Blue, Base. Which one runs its own code first?", "Each words returns super().words() + [name], so the innermost one appends first."],
      `class Base:
    def words(self):
        return []

class Red(Base):
    def words(self):
        return super().words() + ["red"]

class Green(Base):
    def words(self):
        return super().words() + ["green"]

class Blue(Base):
    def words(self):
        return super().words() + ["blue"]

class Mix(Red, Green, Blue):
    pass

print(Mix().words())`, "Red calls super(), which goes to Green, then Blue, then Base. Base returns an empty list, and each class adds its own word on the way back, so the last in the MRO is added first.", { filename: "e6.py", starter: `class Base:\n    def words(self):\n        return []\n\n\nclass Red(Base):\n    ...\n\n\nclass Green(Base):\n    ...\n\n\nclass Blue(Base):\n    ...\n\n\nclass Mix(Red, Green, Blue):\n    pass`, tests: `def test_mix(self):\n    self.assertEqual(ex.Mix().words(), ["blue", "green", "red"])\n\ndef test_single(self):\n    self.assertEqual(ex.Green().words(), ["green"])` }),
  ],
  takeaways: ["A class can list several parents, and inherits from all of them.", "The MRO is the fixed order in which Python searches classes for an attribute. Print it with __mro__.", "super() means the next class in the MRO of the object’s class, which may be a sibling, so every method in the chain should call it.", "A parent list that contradicts the hierarchy is a TypeError. List the more specific classes first.", "A mixin is a small class that adds one ability, and is the safest use of multiple inheritance."],
  next: { id: "m12-composition", connection: "Inheritance models is-a. The last lesson covers has-a, and gives you a way to decide between the two." },
  references: [{ title: "The Python 2.3 Method Resolution Order", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/mro.html", note: "How C3 linearization works and why it replaced the earlier ordering." }, { title: "Python tutorial: multiple inheritance", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#multiple-inheritance", note: "How attributes are looked up." }],
});
