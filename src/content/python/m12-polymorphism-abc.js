// Module 12, Lesson 69: Polymorphism, duck typing and abstract base classes.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-polymorphism-abc", n: 69, module: 12,
  title: "Polymorphism and abstract classes",
  subtitle: "Polymorphism, duck typing, abstraction and abstract base classes",
  intro: "Polymorphism means many forms: the same call does the right thing for each kind of object. It is what lets you write one loop that handles circles, squares and triangles without asking which is which. Python gets it from duck typing, where only what an object can do matters, and offers abstract base classes for when you want to insist that a subclass provides certain methods.",
  objectives: ["Explain polymorphism and write code that relies on it", "Describe duck typing and how it differs from inheritance-based polymorphism", "Define an abstract base class with abstract methods", "Say what happens when you instantiate an incomplete subclass", "Choose between an abstract class and duck typing"],
  parts: [
    part("poly", "One call, many behaviours", 3,
      p("When several classes have a method of the same name, code can call it without knowing which class it has. Each object responds in its own way."),
      code(`class Circle:
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return 3 * self.radius ** 2

class Square:
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

shapes = [Circle(2), Square(3), Circle(1)]
for shape in shapes:
    print(type(shape).__name__, shape.area())
print(sum(shape.area() for shape in shapes))`, `Circle 12
Square 9
Circle 3
24`, { filename: "poly.py", note: "The loop never asks what kind of shape it holds. Adding a Triangle class later would need no change to it." }),
      p("This is the main benefit of object-oriented design: the code that uses the objects does not need an if chain over their types, so adding a new kind does not mean editing old code."),
    ),
    part("duck", "Duck typing", 3,
      p("Notice that Circle and Square above share no parent class. They did not need one. Python only asks, when you call shape.area(), whether the object has an area method. The saying is: if it walks like a duck and quacks like a duck, treat it as a duck. This is duck typing, and it is why len works on strings, lists, dictionaries and any class of yours that defines __len__."),
      code(`class Duck:
    def speak(self):
        return "Quack"

class Robot:
    def speak(self):
        return "Beep"

for thing in [Duck(), Robot()]:
    print(thing.speak())`, `Quack
Beep`, { filename: "duck.py" }),
      p("The risk is that a missing method is only found when the call runs, as an AttributeError. Type hints (Module 19) and tests help catch that earlier."),
    ),
    part("abc", "Abstract base classes", 4,
      p("Sometimes you want a base class to say: every subclass must provide this method. The abc module does it. Derive from ABC, and mark the required methods with @abstractmethod. The base class can still hold shared code."),
      code(`from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

    def describe(self):
        return f"{type(self).__name__} with area {self.area()}"

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

print(Square(3).describe())

try:
    Shape()
except TypeError:
    print("cannot make a Shape")`, `Square with area 9
cannot make a Shape`, { filename: "abc_demo.py", note: "The abstract class cannot be instantiated. describe is shared by every subclass, and it uses the abstract area, which each one must supply." }),
      p("A subclass that forgets to define every abstract method is itself abstract, and Python refuses to create an object of it. The mistake is found at the moment of creation, not in the middle of a calculation."),
      code(`from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

class Broken(Shape):
    pass

try:
    Broken()
except TypeError as error:
    print("TypeError")`, "TypeError", { filename: "incomplete.py" }),
    ),
    part("choose", "Which to use", 3,
      p("Abstraction means showing what something does and hiding how. An abstract class states the contract that every subclass must meet, which is useful when you write a framework or a plug-in system that other people will extend. Duck typing is lighter, and is the usual choice inside your own code. The standard library has abstract classes too, in collections.abc, and isinstance can use them to ask what an object can do."),
      code(`from collections.abc import Iterable, Sized

print(isinstance([1, 2], Iterable), isinstance(5, Iterable))
print(isinstance("abc", Sized))`, `True False
True`, { filename: "collections_abc.py", note: "A list is Iterable because it has __iter__, and nothing needed to inherit from Iterable. The abstract class recognises what an object can do." }),
      table(["Use it when"], ["Duck typing", "You control the code, and a missing method would be found quickly by tests"], ["An abstract base class", "Others will write subclasses, and you want a missing method found when the object is created"]),
    ),
  ],
  mistakes: [
    t("Testing the type instead of calling the method", "A chain of if isinstance(...) checks defeats polymorphism. Give each class the method and call it."),
    t("Forgetting to derive from ABC", "@abstractmethod only takes effect in a class whose metaclass is ABCMeta, which deriving from ABC provides."),
    t("Expecting abstract methods to be checked when called", "They are checked when the object is created. A subclass missing one cannot be instantiated at all."),
    t("Making everything abstract", "A short chain of plain classes is easier to read. Reach for ABC when others must extend your code."),
    t("Different meanings under one name", "Polymorphism relies on a method meaning the same thing in each class, in the sense of its inputs and result."),
  ],
  exercises: [
    ex("predict-poly", "predict", "Same call, different result", "What does this print?",
      `class Cat:
    def sound(self):
        return "meow"

class Cow:
    def sound(self):
        return "moo"

print([animal.sound() for animal in (Cat(), Cow(), Cat())])`, "['meow', 'moo', 'meow']", ["Each object answers sound() in its own way."],
      `class Cat:
    def sound(self):
        return "meow"

class Cow:
    def sound(self):
        return "moo"

print([animal.sound() for animal in (Cat(), Cow(), Cat())])`, "The list comprehension calls the same method on three objects, and each class supplies its own answer.", { filename: "e1.py" }),
    ex("predict-abc", "predict", "Can you make one?", "What does this print?",
      `from abc import ABC, abstractmethod

class Base(ABC):
    @abstractmethod
    def run(self):
        ...

class Good(Base):
    def run(self):
        return "ok"

class Bad(Base):
    pass

print(Good().run())
try:
    Bad()
except TypeError:
    print("abstract")`, `ok
abstract`, ["Bad did not define run, so it is still abstract."],
      `from abc import ABC, abstractmethod

class Base(ABC):
    @abstractmethod
    def run(self):
        ...

class Good(Base):
    def run(self):
        return "ok"

class Bad(Base):
    pass

print(Good().run())
try:
    Bad()
except TypeError:
    print("abstract")`, "A class with an unimplemented abstract method cannot be instantiated.", { filename: "e2.py" }),
    ex("fix-abc", "fix", "The plain base class", "This should refuse to create a Shape, but it does not. Fix it so that the program prints abstract.",
      `from abc import abstractmethod

class Shape:
    @abstractmethod
    def area(self):
        ...

try:
    Shape()
except TypeError:
    print("abstract")`, "abstract", ["@abstractmethod only works in a class that derives from a special base class.", "Import ABC as well, and derive from it."],
      `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

try:
    Shape()
except TypeError:
    print("abstract")`, "Without ABC, @abstractmethod is only a label and nothing enforces it.", { filename: "e3.py", verify: false, reason: "The starting code prints nothing on purpose." }),
    ex("complete-abstract", "complete", "Mark it as required", "Replace the underscores with the decorator that makes speak required in every subclass. The program should print Woof.",
      `from abc import ABC, abstractmethod

class Animal(ABC):
    @___
    def speak(self):
        ...

class Dog(Animal):
    def speak(self):
        return "Woof"

print(Dog().speak())`, "Woof", ["It is imported on the first line."],
      `from abc import ABC, abstractmethod

class Animal(ABC):
    @abstractmethod
    def speak(self):
        ...

class Dog(Animal):
    def speak(self):
        return "Woof"

print(Dog().speak())`, "@abstractmethod makes every concrete subclass supply speak.", { filename: "e4.py" }),
    ex("build-payment", "build", "Payment methods", "Write an abstract class Payment with an abstract method fee(amount) and a regular method total(amount) that returns amount plus the fee. Add Card, whose fee is 2 percent of the amount, and Cash, with no fee. Card().total(100) is 102.0.",
      `from abc import ABC, abstractmethod

class Payment(ABC):
    ...

print(Card().total(100), Cash().total(100))`, "102.0 100", ["total calls self.fee(amount), so it works for every subclass.", "A fee of 2 percent is amount * 0.02."],
      `from abc import ABC, abstractmethod

class Payment(ABC):
    """A way to pay, with a fee that each kind decides."""

    @abstractmethod
    def fee(self, amount):
        ...

    def total(self, amount):
        return amount + self.fee(amount)

class Card(Payment):
    def fee(self, amount):
        return amount * 0.02

class Cash(Payment):
    def fee(self, amount):
        return 0

print(Card().total(100), Cash().total(100))`, "total is written once, in the base class, and each subclass changes the result through its own fee.", { filename: "e5.py", starter: `from abc import ABC, abstractmethod\n\n\nclass Payment(ABC):\n    """A way to pay, with a fee that each kind decides."""\n    ...\n\n\nclass Card(Payment):\n    ...\n\n\nclass Cash(Payment):\n    ...`, tests: `def test_card(self):\n    self.assertEqual(ex.Card().total(100), 102.0)\n\ndef test_cash(self):\n    self.assertEqual(ex.Cash().total(100), 100)\n\ndef test_cannot_create_base(self):\n    with self.assertRaises(TypeError):\n        ex.Payment()` }),
    ex("challenge-duck", "challenge", "A function that accepts anything speaking", "Write chorus(things) that calls speak() on each object in a list and returns the results joined with a space. It must work for any object that has a speak method, with no base class. chorus([Duck(), Robot()]) with the classes in the lesson is Quack Beep.",
      `class Duck:
    def speak(self):
        return "Quack"

class Robot:
    def speak(self):
        return "Beep"

def chorus(things):
    ...

print(chorus([Duck(), Robot()]))`, "Quack Beep", ["Do not check the type. Just call speak() on each item.", "str.join takes a list of strings."],
      `class Duck:
    def speak(self):
        return "Quack"

class Robot:
    def speak(self):
        return "Beep"

def chorus(things):
    return " ".join(thing.speak() for thing in things)

print(chorus([Duck(), Robot()]))`, "chorus relies on duck typing: any object with a speak method works.", { filename: "e6.py", starter: `def chorus(things):\n    """Return the speech of every object, joined with spaces."""\n    ...`, tests: `def test_mixed_objects(self):\n    class Cat:\n        def speak(self):\n            return "Meow"\n\n    class Cow:\n        def speak(self):\n            return "Moo"\n\n    self.assertEqual(ex.chorus([Cat(), Cow()]), "Meow Moo")\n\ndef test_empty(self):\n    self.assertEqual(ex.chorus([]), "")` }),
  ],
  takeaways: ["Polymorphism means the same call gives the right behaviour for each kind of object, so code does not need to check types.", "Duck typing needs no shared parent. An object only has to provide the methods that are called.", "An abstract base class derives from ABC and marks required methods with @abstractmethod.", "A class with an unimplemented abstract method cannot be instantiated, so mistakes surface early.", "Use duck typing inside your own code, and abstract classes when others will write subclasses."],
  next: { id: "m12-mro", connection: "So far every class has had one parent. Next you meet several parents, and the rule that decides which method wins." },
  references: [{ title: "abc: abstract base classes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/abc.html", note: "ABC and abstractmethod." }, { title: "collections.abc", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.abc.html", note: "The abstract classes for containers." }],
});
