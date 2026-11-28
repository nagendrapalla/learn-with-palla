// Module 12, Lesson 65: Class variables, class methods and static methods.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-class-members", n: 65, module: 12,
  title: "Data and methods that belong to the class",
  subtitle: "Class variables, instance methods, class methods and static methods",
  intro: "Most of what an object holds is its own. Some things, though, belong to the whole class: a count of how many objects exist, a setting every object shares, or a way to build an object from a different kind of input. Python gives you class variables for shared data, and two kinds of method besides the ordinary one. This lesson shows each, and when to choose it.",
  objectives: ["Tell a class variable from an instance variable", "Predict what happens when you assign to a class variable through an object", "Write a class method, and use it as an alternative constructor", "Write a static method, and explain when it belongs in a class", "Choose between the three kinds of method"],
  parts: [
    part("class-var", "Class variables", 3,
      p("A variable written in the class body, outside any method, belongs to the class. All objects can read it, and there is only one copy. It suits a constant that every object shares, or a counter of all the objects made."),
      code(`class Dog:
    species = "Canis familiaris"
    count = 0

    def __init__(self, name):
        self.name = name
        Dog.count += 1

a = Dog("Rex")
b = Dog("Fido")
print(Dog.count, a.species, b.species)`, "2 Canis familiaris Canis familiaris", { filename: "class_var.py", note: "Dog.count += 1 changes the one shared counter. Writing the class name makes clear that the shared one is meant." }),
      p("When you read a.species, Python looks in the object first, and then in its class. That order is the key to the next trap."),
    ),
    part("shadow", "Assigning through an object makes a new instance variable", 3,
      p("Reading finds the class variable, but assigning through an object does not change it. It creates a new instance variable that hides the class one, for that object only."),
      code(`class Dog:
    species = "Canis familiaris"

a = Dog()
b = Dog()
a.species = "wolf"
print(a.species, b.species, Dog.species)`, "wolf Canis familiaris Canis familiaris", { filename: "shadow.py", note: "To change the shared value, assign through the class: Dog.species = \"...\"." }),
      warn("A list as a class variable is shared by everyone", "Because there is one copy, a list or dictionary in the class body is changed for all objects when any one of them appends to it. Put a mutable value in __init__, so that each object makes its own."),
      code(`class Dog:
    tricks = []

    def add_trick(self, trick):
        self.tricks.append(trick)

a = Dog()
b = Dog()
a.add_trick("roll")
print(b.tricks)`, "['roll']", { filename: "shared_list.py", note: "b never learned a trick, yet its list shows one. This is the same trap as a mutable default argument." }),
    ),
    part("class-method", "Class methods", 3,
      p("An ordinary method receives the object as self. A class method, marked with @classmethod, receives the class as its first parameter, called cls by convention. It is the usual way to offer an alternative way of creating an object."),
      code(`class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @classmethod
    def from_fahrenheit(cls, fahrenheit):
        return cls((fahrenheit - 32) * 5 / 9)

    def to_fahrenheit(self):
        return self.celsius * 9 / 5 + 32

t = Temperature.from_fahrenheit(212)
print(t.celsius, t.to_fahrenheit())`, "100.0 212.0", { filename: "class_method.py", note: "cls is Temperature here, so cls(...) is Temperature(...). In a subclass it would be the subclass, which is why cls is better than writing the name." }),
      p("The line starting with @ is a decorator. It changes how the function below it behaves, and Module 15 explains how they work. For now, treat @classmethod, @staticmethod and @property as labels."),
    ),
    part("static", "Static methods", 3,
      p("A static method, marked with @staticmethod, receives neither the object nor the class. It is a plain function that lives inside the class because it belongs with the topic. Use one sparingly: if the function has nothing to do with the class, it belongs at module level."),
      code(`class Temperature:
    @staticmethod
    def is_valid(celsius):
        return celsius >= -273.15

print(Temperature.is_valid(20))
print(Temperature.is_valid(-300))`, `True
False`, { filename: "static_method.py", note: "You can call it on the class, or on any object of the class." }),
      table(["First parameter", "Can use the object", "Can use the class"], ["Instance method", "self", "yes", "through type(self)"], ["Class method", "cls", "no", "yes"], ["Static method", "none", "no", "no"]),
    ),
  ],
  mistakes: [
    t("Expecting a.x = ... to change every object", "It creates an instance variable on a only. Assign through the class to change the shared value."),
    t("A mutable class variable", "A list or dictionary in the class body is shared by all objects. Create it in __init__ instead."),
    t("Writing the class name inside a class method", "Use cls, so that a subclass gets an object of its own class."),
    t("A static method that is really a function", "If it does not relate to the class, put it at module level."),
    t("Counting objects with a class variable and not thinking of deletion", "Dog.count rises when objects are made, and it does not fall when they are discarded, unless you code for it."),
  ],
  exercises: [
    ex("predict-class-var", "predict", "Shared or not?", "What does this print?",
      `class Counter:
    total = 0

    def __init__(self):
        Counter.total += 1

Counter()
Counter()
c = Counter()
print(c.total, Counter.total)`, "3 3", ["There is only one total, and every object reads the same one."],
      `class Counter:
    total = 0

    def __init__(self):
        Counter.total += 1

Counter()
Counter()
c = Counter()
print(c.total, Counter.total)`, "Three objects were made, so the shared counter is 3, whether you read it through c or through the class.", { filename: "e1.py" }),
    ex("predict-shadow", "predict", "Whose value?", "What does this print?",
      `class Light:
    colour = "white"

a = Light()
b = Light()
a.colour = "red"
Light.colour = "blue"
print(a.colour, b.colour)`, "red blue", ["a has its own colour by now. b does not."],
      `class Light:
    colour = "white"

a = Light()
b = Light()
a.colour = "red"
Light.colour = "blue"
print(a.colour, b.colour)`, "a.colour = ... made an instance variable on a, which hides the class value. b still reads the class value, which is now blue.", { filename: "e2.py" }),
    ex("fix-shared", "fix", "The tricks that everyone learns", "Each dog should learn its own tricks, but they all share one list. Fix the class so that it prints [] for b.",
      `class Dog:
    tricks = []

    def add_trick(self, trick):
        self.tricks.append(trick)

a = Dog()
b = Dog()
a.add_trick("roll")
print(b.tricks)`, "[]", ["Make the list when the object is created.", "Use __init__ and an instance variable."],
      `class Dog:
    def __init__(self):
        self.tricks = []

    def add_trick(self, trick):
        self.tricks.append(trick)

a = Dog()
b = Dog()
a.add_trick("roll")
print(b.tricks)`, "Each object now makes its own list in __init__, so a change to one does not show in another.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-classmethod", "complete", "An alternative constructor", "Replace the underscores so that from_text builds a Point from a string such as 3,4. It should print 3 4.",
      `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    @___
    def from_text(cls, text):
        x, y = text.split(",")
        return cls(int(x), int(y))

p = Point.from_text("3,4")
print(p.x, p.y)`, "3 4", ["The method receives the class, not an object.", "The decorator has the word method in its name."],
      `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    @classmethod
    def from_text(cls, text):
        x, y = text.split(",")
        return cls(int(x), int(y))

p = Point.from_text("3,4")
print(p.x, p.y)`, "@classmethod passes the class as cls, so cls(...) builds a new Point.", { filename: "e4.py" }),
    ex("build-counted", "build", "Count the objects", "Write a class Ticket whose __init__ takes no arguments, gives each ticket a number, starting at 1 and rising by one, and keeps the number of the next ticket in a class variable. Ticket().number is 1 for the first and 2 for the second.",
      `class Ticket:
    ...

a = Ticket()
b = Ticket()
print(a.number, b.number)`, "1 2", ["A class variable called next_number can start at 1.", "Use it, then add one to it."],
      `class Ticket:
    """A ticket with a number that is one more than the last."""
    next_number = 1

    def __init__(self):
        self.number = Ticket.next_number
        Ticket.next_number += 1

a = Ticket()
b = Ticket()
print(a.number, b.number)`, "The class variable remembers the next number between objects, and each object copies the current one into its own attribute.", { filename: "e5.py", starter: `class Ticket:\n    """A ticket with a number that is one more than the last."""\n    ...`, tests: `def test_numbers_rise(self):\n    first = ex.Ticket()\n    second = ex.Ticket()\n    self.assertEqual(second.number, first.number + 1)\n\ndef test_number_stays_fixed(self):\n    first = ex.Ticket()\n    before = first.number\n    ex.Ticket()\n    self.assertEqual(first.number, before)` }),
    ex("challenge-person", "challenge", "Two ways to make a Person", "Write a class Person with name and birth_year. Add a class method from_age(name, age, current_year) that builds a Person whose birth_year is current_year minus age, and a static method is_adult(age) that is True when age is 18 or more. Person.from_age(\"Asha\", 30, 2025).birth_year is 1995.",
      `class Person:
    ...

p = Person.from_age("Asha", 30, 2025)
print(p.birth_year, Person.is_adult(17))`, "1995 False", ["The class method returns cls(name, current_year - age).", "A static method receives only age."],
      `class Person:
    """A person with a name and a year of birth."""

    def __init__(self, name, birth_year):
        self.name = name
        self.birth_year = birth_year

    @classmethod
    def from_age(cls, name, age, current_year):
        return cls(name, current_year - age)

    @staticmethod
    def is_adult(age):
        return age >= 18

p = Person.from_age("Asha", 30, 2025)
print(p.birth_year, Person.is_adult(17))`, "The class method is a second way to build an object, and the static method is a helper that needs neither the object nor the class.", { filename: "e6.py", starter: `class Person:\n    """A person with a name and a year of birth."""\n    ...`, tests: `def test_from_age(self):\n    person = ex.Person.from_age("Asha", 30, 2025)\n    self.assertEqual((person.name, person.birth_year), ("Asha", 1995))\n\ndef test_is_adult(self):\n    self.assertTrue(ex.Person.is_adult(18))\n    self.assertFalse(ex.Person.is_adult(17))\n\ndef test_direct_construction(self):\n    self.assertEqual(ex.Person("Ravi", 2000).birth_year, 2000)` }),
  ],
  takeaways: ["A variable in the class body is shared by all objects, and reads fall through from the object to the class.", "Assigning through an object creates an instance variable that hides the class one.", "Never put a list or dictionary in the class body as per-object data. Create it in __init__.", "@classmethod receives the class and is the usual way to write an alternative constructor.", "@staticmethod receives nothing. Use it only when the function belongs with the class’s topic."],
  next: { id: "m12-special-methods", connection: "You know the three kinds of method. Next you meet the special methods that make your objects print, compare and calculate like built-in ones." },
  references: [{ title: "Python tutorial: class and instance variables", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#class-and-instance-variables", note: "Shared and per-object data, and the mutable-value warning." }, { title: "classmethod and staticmethod", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#classmethod", note: "The built-in decorators." }],
});
