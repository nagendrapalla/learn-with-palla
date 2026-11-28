// Module 12, Lesson 67: Encapsulation and properties.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-encapsulation", n: 67, module: 12,
  title: "Encapsulation: protecting an object’s data with properties",
  subtitle: "Encapsulation, naming conventions, properties, getters and setters",
  intro: "A well-made class lets the outside world do what it should, and keeps the rest to itself. That idea is called encapsulation, and it means you can change how a class works inside without breaking the code that uses it. Python does it with conventions and with properties, which let a plain-looking attribute run code when it is read or set. This lesson shows both, and why Python programmers rarely write getters and setters.",
  objectives: ["Explain what encapsulation is for", "Use the single and double underscore conventions", "Write a property with a getter and a validating setter", "Make a read-only property and a computed property", "Start with a plain attribute and upgrade it to a property later"],
  parts: [
    part("convention", "Hidden by agreement, not by force", 3,
      p("Python has no private keyword. Instead it has conventions that every Python programmer knows. A name that starts with one underscore, such as _balance, means that it is internal, and that outside code should leave it alone. Nothing stops you from reading it, but you have been warned that it may change."),
      p("A name that starts with two underscores and does not end with two, such as __secret, gets a stronger treatment called name mangling. Python quietly renames it to _ClassName__secret, which stops accidental clashes in subclasses. It is not meant as security, as the example shows."),
      code(`class Account:
    def __init__(self, balance):
        self._balance = balance
        self.__secret = "x"

acct = Account(10)
print(acct._balance)
print(acct._Account__secret)

try:
    acct.__secret
except AttributeError:
    print("AttributeError")`, `10
x
AttributeError`, { filename: "convention.py", note: "The mangled name is still reachable. Python trusts its programmers, and the underscore is a request." }),
    ),
    part("property", "Properties: an attribute that runs code", 4,
      p("Sometimes you want an attribute that checks its value, or works it out when asked. A property does this while keeping the simple look of an attribute. You write a method, mark it @property, and the outside world reads it with no brackets. A matching @name.setter method runs when it is assigned."),
      code(`class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("below absolute zero")
        self._celsius = value

    @property
    def fahrenheit(self):
        return self._celsius * 9 / 5 + 32

t = Temperature(100)
print(t.celsius, t.fahrenheit)
t.celsius = 0
print(t.fahrenheit)

try:
    t.celsius = -300
except ValueError as error:
    print(error)

try:
    t.fahrenheit = 50
except AttributeError:
    print("read-only")`, `100 212.0
32.0
below absolute zero
read-only`, { filename: "property.py", note: "The setter stores the value in _celsius, the hidden attribute. Even __init__ goes through the setter, so the check applies from the start. fahrenheit has no setter, so it is read-only." }),
      p("A property that only has a getter is read-only, and it is a good way to expose a value that is computed from others, so that it is never out of date."),
      code(`import math

class Circle:
    def __init__(self, radius):
        self.radius = radius

    @property
    def area(self):
        return math.pi * self.radius ** 2

c = Circle(1)
print(round(c.area, 2))
c.radius = 2
print(round(c.area, 2))`, `3.14
12.57`, { filename: "computed.py", note: "area is not stored anywhere. It is worked out each time, so it always matches the radius." }),
    ),
    part("why", "Why Python does not need getters and setters", 3,
      p("In some languages every attribute gets a get_x and a set_x method from the start, in case a check is needed one day. Python avoids that cost. Start with a plain public attribute. If you later need a check or a calculation, turn it into a property of the same name, and every piece of code that uses obj.x keeps working unchanged."),
      table(["Plain attribute", "Property"], ["Reading", "obj.radius", "obj.radius (runs the getter)"], ["Writing", "obj.radius = 5", "obj.radius = 5 (runs the setter)"], ["Changing your mind later", "swap it for a property", "nothing for callers to change"]),
      under("A property is an object in the class", p("The @property line builds a property object and stores it in the class under the method’s name. When you read t.celsius, Python finds that object and calls its getter. This mechanism, called a descriptor, is also how methods work, and Level 3 covers it."), code(`class Demo:
    @property
    def value(self):
        return 1

print(type(Demo.value).__name__)
print(Demo.value.fget.__name__)`, `property
value`, { filename: "descriptor.py" })),
    ),
  ],
  mistakes: [
    t("A setter that assigns to its own name", "self.celsius = value inside the celsius setter calls the setter again, forever. Store the value in a different name, such as self._celsius."),
    t("Treating the underscore as a lock", "Nothing stops someone from reading _balance. The convention helps because most people respect it."),
    t("Writing get_ and set_ methods by habit", "Use a plain attribute, and change it to a property if you need to."),
    t("A property that does heavy work", "A reader expects obj.x to be quick. If it is slow, make it a method with a name that suggests work."),
    t("Forgetting the setter", "A property with only a getter refuses assignment with an AttributeError, which is right for a read-only value and surprising otherwise."),
  ],
  exercises: [
    ex("predict-mangle", "predict", "The renamed attribute", "What does this print?",
      `class A:
    def __init__(self):
        self.__x = 1

print(vars(A()))`, "{'_A__x': 1}", ["Names that start with two underscores are renamed inside the class."],
      `class A:
    def __init__(self):
        self.__x = 1

print(vars(A()))`, "Name mangling changed __x into _A__x when the class was compiled.", { filename: "e1.py" }),
    ex("predict-setter", "predict", "Does the check run?", "What does this print?",
      `class Age:
    def __init__(self, value):
        self.value = value

    @property
    def value(self):
        return self._value

    @value.setter
    def value(self, number):
        if number < 0:
            raise ValueError("negative")
        self._value = number

try:
    Age(-1)
except ValueError as error:
    print("rejected", error)

print(Age(5).value)`, `rejected negative
5`, ["__init__ assigns to self.value, which runs the setter."],
      `class Age:
    def __init__(self, value):
        self.value = value

    @property
    def value(self):
        return self._value

    @value.setter
    def value(self, number):
        if number < 0:
            raise ValueError("negative")
        self._value = number

try:
    Age(-1)
except ValueError as error:
    print("rejected", error)

print(Age(5).value)`, "Even inside __init__, self.value = ... goes through the setter, so a bad value is rejected when the object is made.", { filename: "e2.py" }),
    ex("fix-recursion", "fix", "The endless setter", "Setting the name ends in a RecursionError. Fix the setter so that the program prints Asha.",
      `class Person:
    def __init__(self, name):
        self.name = name

    @property
    def name(self):
        return self._name

    @name.setter
    def name(self, value):
        self.name = value

print(Person("Asha").name)`, "Asha", ["The setter assigns to self.name, which calls the setter again.", "Store the value in self._name."],
      `class Person:
    def __init__(self, name):
        self.name = name

    @property
    def name(self):
        return self._name

    @name.setter
    def name(self, value):
        self._name = value

print(Person("Asha").name)`, "The setter must store the value under a different name from the property, which is the convention of a leading underscore.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-setter", "complete", "Name the setter", "Replace the underscores with the decorator that makes the following method the setter of the radius property. It should print 5.",
      `class Circle:
    def __init__(self, radius):
        self.radius = radius

    @property
    def radius(self):
        return self._radius

    @___
    def radius(self, value):
        if value <= 0:
            raise ValueError("radius must be positive")
        self._radius = value

print(Circle(5).radius)`, "5", ["It is written with the property’s name, a dot and the word setter."],
      `class Circle:
    def __init__(self, radius):
        self.radius = radius

    @property
    def radius(self):
        return self._radius

    @radius.setter
    def radius(self, value):
        if value <= 0:
            raise ValueError("radius must be positive")
        self._radius = value

print(Circle(5).radius)`, "@radius.setter attaches the method to the existing radius property as its setter.", { filename: "e4.py" }),
    ex("build-circle", "build", "A checked Circle", "Write a class Circle whose radius is a property that must be positive (raise ValueError otherwise), and a read-only property diameter. Circle(3).diameter is 6.",
      `class Circle:
    ...

print(Circle(3).diameter)`, "6", ["Keep the value in self._radius.", "diameter has a getter and no setter."],
      `class Circle:
    """A circle with a positive radius."""

    def __init__(self, radius):
        self.radius = radius

    @property
    def radius(self):
        return self._radius

    @radius.setter
    def radius(self, value):
        if value <= 0:
            raise ValueError("radius must be positive")
        self._radius = value

    @property
    def diameter(self):
        return self._radius * 2

print(Circle(3).diameter)`, "diameter is computed from the radius each time, so it can never disagree with it.", { filename: "e5.py", starter: `class Circle:\n    """A circle with a positive radius."""\n    ...`, tests: `def test_diameter(self):\n    self.assertEqual(ex.Circle(3).diameter, 6)\n\ndef test_rejects_zero(self):\n    with self.assertRaises(ValueError):\n        ex.Circle(0)\n\ndef test_rejects_negative_change(self):\n    c = ex.Circle(2)\n    with self.assertRaises(ValueError):\n        c.radius = -1\n    self.assertEqual(c.radius, 2)\n\ndef test_diameter_read_only(self):\n    with self.assertRaises(AttributeError):\n        ex.Circle(1).diameter = 5` }),
    ex("challenge-balance", "challenge", "A balance nobody can overwrite", "Write a class Wallet that starts with a balance of 0 that can be read but not assigned (a read-only property), and methods add(amount) and spend(amount). spend must raise ValueError when the amount is more than the balance. Assigning wallet.balance = 5 must raise AttributeError.",
      `class Wallet:
    ...

w = Wallet()
w.add(50)
w.spend(20)
print(w.balance)`, "30", ["Keep the money in self._balance, and give balance a getter only.", "The methods change _balance, and the property only reports it."],
      `class Wallet:
    """A wallet whose balance can only change through add and spend."""

    def __init__(self):
        self._balance = 0

    @property
    def balance(self):
        return self._balance

    def add(self, amount):
        self._balance += amount

    def spend(self, amount):
        if amount > self._balance:
            raise ValueError("not enough money")
        self._balance -= amount

w = Wallet()
w.add(50)
w.spend(20)
print(w.balance)`, "A read-only property protects the balance from direct assignment, so every change goes through methods that can check it. That is encapsulation at work.", { filename: "e6.py", starter: `class Wallet:\n    """A wallet whose balance can only change through add and spend."""\n    ...`, tests: `def test_add_and_spend(self):\n    w = ex.Wallet()\n    w.add(50)\n    w.spend(20)\n    self.assertEqual(w.balance, 30)\n\ndef test_overspend(self):\n    w = ex.Wallet()\n    with self.assertRaises(ValueError):\n        w.spend(1)\n\ndef test_read_only(self):\n    w = ex.Wallet()\n    with self.assertRaises(AttributeError):\n        w.balance = 5` }),
  ],
  takeaways: ["Encapsulation lets a class change inside without breaking its users, by keeping its internals out of the interface.", "One underscore means internal by agreement, and two underscores trigger name mangling. Neither is security.", "@property makes a method read like an attribute, and @name.setter adds a check when it is assigned.", "A getter-only property is read-only, and is a good fit for values computed from others.", "Start with a plain attribute, and upgrade it to a property if you need to. Callers do not change."],
  next: { id: "m12-inheritance", connection: "Your classes now guard their data. Next you build one class on top of another, and reuse what it already does." },
  references: [{ title: "Python tutorial: private variables", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#private-variables", note: "The underscore convention and name mangling." }, { title: "property", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#property", note: "Getters, setters and read-only properties." }],
});
