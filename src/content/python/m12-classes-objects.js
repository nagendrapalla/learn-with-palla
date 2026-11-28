// Module 12, Lesson 64: Classes and objects.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-classes-objects", n: 64, module: 12,
  title: "Classes and objects: bundling data with the code that uses it",
  subtitle: "Introduction to OOP, classes and objects, __init__, self and instance variables",
  intro: "So far your data has been lists and dictionaries, and your functions have lived somewhere else. Object-oriented programming puts the two together: a class describes a kind of thing, with the data it holds and the actions it can perform, and an object is one particular thing of that kind. You have been using objects all along, since every string, list and number is one. Now you learn to make your own kinds.",
  objectives: ["Explain what a class and an object are, and how they differ", "Define a class and create objects from it", "Write an __init__ method that sets up an object’s data", "Say what self is, and use it in methods", "Keep separate data in separate objects, and tell a copy from a second name"],
  parts: [
    part("what", "A class and its objects", 3,
      p("A class is a recipe for making objects. You write it once with the keyword class, and then call it like a function to get a new object. Each object is called an instance of the class."),
      code(`class Dog:
    pass

rex = Dog()
fido = Dog()
print(type(rex).__name__, isinstance(rex, Dog), rex is fido)`, "Dog True False", { filename: "first_class.py", note: "pass means an empty body. rex and fido are two different objects of the same class." }),
      analogy("A class is like a cookie cutter and the objects are the cookies. The analogy breaks because a Python class is itself an object, which you can pass around and inspect, and which a cookie cutter is not."),
      p("By convention a class name is written in CapitalWords, so that it is easy to tell from a function or a variable. A name such as Dog or BankAccount is a class, and dog or bank_account is probably an object."),
    ),
    part("init", "__init__ and self", 4,
      p("An empty object is not much use. The special method __init__ runs automatically when an object is created, and sets up its data. Its first parameter is the object being made, and by convention it is called self. Every method in a class takes self first, and Python fills it in for you when you call the method on an object."),
      code(`class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def bark(self):
        return f"{self.name} says woof"

rex = Dog("Rex", 3)
print(rex.name, rex.age)
print(rex.bark())
print(Dog.bark(rex))`, `Rex 3
Rex says woof
Rex says woof`, { filename: "init.py", note: "rex.bark() is a shorter way of writing Dog.bark(rex). The object before the dot becomes self." }),
      p("Writing self.name = name stores the value in the object, under the name name. Such values are called attributes, and ones set in __init__ are instance variables, because each instance has its own."),
    ),
    part("separate", "Each object has its own data", 3,
      p("Two objects made from one class share the code, and nothing else. Changing one leaves the other alone."),
      code(`class Dog:
    def __init__(self, name):
        self.name = name

a = Dog("Rex")
b = Dog("Fido")
a.name = "Max"
print(a.name, b.name)
print(vars(b))`, `Max Fido
{'name': 'Fido'}`, { filename: "separate.py", note: "vars shows an object’s attributes as a dictionary. It is a handy way to see what an object holds." }),
      p("Python lets you add a new attribute to an object at any time, as in a.colour = \"brown\". That is allowed, but it makes a class harder to understand, because its objects may differ in what they hold. Set all of an object’s attributes in __init__, so the class says in one place what an object contains."),
    ),
    part("names", "Two names for one object", 3,
      p("This is Module 2 again. An assignment copies the reference, not the object, so two names can refer to the same object, and a change through one is visible through the other."),
      code(`class Dog:
    def __init__(self, name):
        self.name = name

a = Dog("Rex")
b = a
b.name = "Max"
print(a.name)
print(a is b)

c = Dog("Max")
print(c is a)`, `Max
True
False`, { filename: "alias.py", note: "b = a made no new object. c = Dog(\"Max\") made a new one that merely looks the same." }),
      under("What Python does when you call a class", p("Calling Dog(...) does two things. First a method called __new__ creates the empty object, and then __init__ sets it up. You almost never write __new__, but the order is easy to see."), code(`class Demo:
    def __new__(cls):
        print("new")
        return super().__new__(cls)

    def __init__(self):
        print("init")

Demo()`, `new
init`, { filename: "new_init.py" })),
    ),
  ],
  mistakes: [
    t("Leaving out self", "def bark(): in a class fails when called on an object, because Python passes the object as the first argument. Every instance method starts with self."),
    t("Forgetting self. in front of an attribute", "name = name inside __init__ only changes a local variable. Write self.name = name."),
    t("Believing two objects that look alike are the same", "Use == to compare values, once a class defines it, and is to ask whether they are the very same object."),
    t("Calling the class without the right arguments", "Dog() fails with a TypeError if __init__ needs a name. The arguments go to __init__."),
    t("Making attributes in places other than __init__", "A reader should be able to see everything an object holds by reading __init__."),
  ],
  exercises: [
    ex("predict-separate", "predict", "Whose counter?", "What does this print?",
      `class Counter:
    def __init__(self):
        self.value = 0

    def up(self):
        self.value += 1

a = Counter()
b = Counter()
a.up()
a.up()
b.up()
print(a.value, b.value)`, "2 1", ["Each object has its own value."],
      `class Counter:
    def __init__(self):
        self.value = 0

    def up(self):
        self.value += 1

a = Counter()
b = Counter()
a.up()
a.up()
b.up()
print(a.value, b.value)`, "up changes self.value, and self is the object the method was called on.", { filename: "e1.py" }),
    ex("predict-alias", "predict", "Same object or not?", "What does this print?",
      `class Box:
    def __init__(self, items):
        self.items = items

first = Box([1])
second = first
third = Box([1])
second.items.append(2)
print(first.items, third.items, first is second, first is third)`, "[1, 2] [1] True False", ["second is another name for first, and third is a separate object."],
      `class Box:
    def __init__(self, items):
        self.items = items

first = Box([1])
second = first
third = Box([1])
second.items.append(2)
print(first.items, third.items, first is second, first is third)`, "first and second are the same object, so the append shows through both. third has its own list.", { filename: "e2.py" }),
    ex("fix-self", "fix", "The missing self", "Calling rex.bark() should print Rex says woof, but it fails with a TypeError. Fix the class.",
      `class Dog:
    def __init__(self, name):
        self.name = name

    def bark():
        return f"{self.name} says woof"

rex = Dog("Rex")
print(rex.bark())`, "Rex says woof", ["The error says bark takes 0 positional arguments but 1 was given.", "Every instance method takes self first."],
      `class Dog:
    def __init__(self, name):
        self.name = name

    def bark(self):
        return f"{self.name} says woof"

rex = Dog("Rex")
print(rex.bark())`, "Python passes the object as the first argument, so the method must have a parameter to receive it.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-init", "complete", "Store it in the object", "Replace the underscores so that each Book keeps its title. The program should print Dune.",
      `class Book:
    def __init__(self, title):
        ___.title = title

book = Book("Dune")
print(book.title)`, "Dune", ["It is the first parameter of every method."],
      `class Book:
    def __init__(self, title):
        self.title = title

book = Book("Dune")
print(book.title)`, "self.title = title stores the argument in the object being created.", { filename: "e4.py" }),
    ex("build-rectangle", "build", "A Rectangle class", "Write a class Rectangle whose __init__ takes width and height, with methods area() and perimeter(). Rectangle(3, 4).area() is 12 and its perimeter is 14.",
      `class Rectangle:
    ...

r = Rectangle(3, 4)
print(r.area(), r.perimeter())`, "12 14", ["Store both values in self in __init__.", "A method uses self.width and self.height."],
      `class Rectangle:
    """A rectangle with a width and a height."""

    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

    def perimeter(self):
        return 2 * (self.width + self.height)

r = Rectangle(3, 4)
print(r.area(), r.perimeter())`, "Each method reads the object’s own data through self.", { filename: "e5.py", starter: `class Rectangle:\n    """A rectangle with a width and a height."""\n    ...`, tests: `def test_area(self):\n    self.assertEqual(ex.Rectangle(3, 4).area(), 12)\n\ndef test_perimeter(self):\n    self.assertEqual(ex.Rectangle(3, 4).perimeter(), 14)\n\ndef test_separate_objects(self):\n    a = ex.Rectangle(1, 1)\n    b = ex.Rectangle(2, 5)\n    self.assertEqual((a.area(), b.area()), (1, 10))` }),
    ex("challenge-account", "challenge", "A bank account", "Write a class Account with a balance that starts at 0, a method deposit(amount) and a method withdraw(amount). A withdrawal larger than the balance must raise ValueError and leave the balance unchanged. After deposit(100) and withdraw(30), the balance is 70.",
      `class Account:
    ...

acct = Account()
acct.deposit(100)
acct.withdraw(30)
print(acct.balance)`, "70", ["Start balance at 0 in __init__.", "Check the amount before you change the balance."],
      `class Account:
    """A bank account that cannot go overdrawn."""

    def __init__(self):
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("insufficient funds")
        self.balance -= amount

acct = Account()
acct.deposit(100)
acct.withdraw(30)
print(acct.balance)`, "Checking before changing means a failed withdrawal leaves the object in a valid state.", { filename: "e6.py", starter: `class Account:\n    """A bank account that cannot go overdrawn."""\n    ...`, tests: `def test_deposit_and_withdraw(self):\n    acct = ex.Account()\n    acct.deposit(100)\n    acct.withdraw(30)\n    self.assertEqual(acct.balance, 70)\n\ndef test_overdraw(self):\n    acct = ex.Account()\n    acct.deposit(10)\n    with self.assertRaises(ValueError):\n        acct.withdraw(50)\n    self.assertEqual(acct.balance, 10)\n\ndef test_separate_accounts(self):\n    a = ex.Account()\n    b = ex.Account()\n    a.deposit(5)\n    self.assertEqual(b.balance, 0)` }),
  ],
  takeaways: ["A class describes a kind of thing, and an object is one instance of it.", "__init__ runs when an object is created and sets up its instance variables through self.", "Every instance method takes self first, and rex.bark() means Dog.bark(rex).", "Each object has its own data, and two names can still refer to one object.", "Set all of an object’s attributes in __init__, so a reader can see what it holds."],
  next: { id: "m12-class-members", connection: "Objects hold their own data. Next you look at data and behaviour that belong to the class as a whole." },
  references: [{ title: "Python tutorial: classes", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html", note: "Class definitions, objects, and instance variables." }, { title: "Data model: object creation", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#object.__new__", note: "__new__ and __init__." }],
});
