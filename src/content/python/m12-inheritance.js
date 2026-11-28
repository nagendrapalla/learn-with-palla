// Module 12, Lesson 68: Inheritance.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m12-inheritance", n: 68, module: 12,
  title: "Inheritance: building one class on another",
  subtitle: "Single, multilevel and hierarchical inheritance, overriding, super(), isinstance and issubclass",
  intro: "Often one kind of thing is a more specific version of another: a dog is an animal, and a puppy is a dog. Inheritance lets a new class start with everything an existing class has, and then add to it or change it. Used for the right reasons it removes repetition. Used for the wrong ones it ties classes together too tightly, so this lesson also gives you the test for when it fits.",
  objectives: ["Write a class that inherits from another", "Override a method, and call the parent’s version with super()", "Recognise single, multilevel and hierarchical inheritance", "Check types with isinstance and issubclass", "Apply the is-a test before choosing inheritance"],
  parts: [
    part("single", "A subclass gets everything its parent has", 3,
      p("Write the parent class in brackets after the new class’s name. The new class, the subclass, has every attribute and method of the parent, the superclass, and can add its own."),
      code(`class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

    def describe(self):
        return f"{self.name} says {self.speak()}"

class Dog(Animal):
    def speak(self):
        return "Woof"

print(Animal("Thing").describe())
print(Dog("Rex").describe())`, `Thing says ...
Rex says Woof`, { filename: "single.py", note: "Dog has no __init__ or describe of its own, so it uses Animal’s. Because describe calls self.speak(), it finds Dog’s version for a dog." }),
      p("The second half of that note is the important part. Python looks a method up on the object’s own class first, and then up through the parents, so a subclass’s version wins. Replacing a parent’s method in a subclass is called overriding."),
    ),
    part("super", "super(): reaching the parent’s version", 3,
      p("Sometimes a subclass wants to add to what the parent does, and not to replace it. super() gives access to the parent’s methods. It is most often used in __init__, so that the parent sets up its part of the object and the subclass adds the rest."),
      code(`class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return "..."

class Dog(Animal):
    def speak(self):
        return "Woof"

class Puppy(Dog):
    def __init__(self, name, age):
        super().__init__(name)
        self.age = age

    def speak(self):
        return super().speak() + "!"

pup = Puppy("Bit", 1)
print(pup.name, pup.age, pup.speak())`, "Bit 1 Woof!", { filename: "super.py", note: "super().__init__(name) lets Animal store the name. super().speak() runs Dog’s version, which the puppy then extends." }),
      warn("Forgetting to call the parent’s __init__", "A subclass that defines its own __init__ replaces the parent’s, and the parent’s attributes are never set. Call super().__init__(...) unless you mean to skip it."),
    ),
    part("shapes", "Single, multilevel and hierarchical", 3,
      p("These names describe the shape of a family tree. Single inheritance is one parent, and Dog(Animal) is an example. Multilevel is a chain, such as Puppy to Dog to Animal. Hierarchical is several subclasses of one parent, as when Dog and Cat both inherit from Animal. Multiple inheritance, with several parents, has its own lesson."),
      code(`class Animal:
    pass

class Dog(Animal):
    pass

class Cat(Animal):
    pass

class Puppy(Dog):
    pass

print([base.__name__ for base in Puppy.__bases__])
print(issubclass(Puppy, Animal), issubclass(Cat, Dog))`, `['Dog']
True False`, { filename: "shapes.py", note: "__bases__ lists the direct parents. issubclass looks all the way up the chain." }),
    ),
    part("checks", "isinstance and issubclass", 3,
      p("isinstance(obj, Class) is true when the object is an instance of the class or of any subclass of it. issubclass(Sub, Class) asks the same of two classes. They are the right way to check a type, because type(obj) == Class would miss the subclasses."),
      code(`class Animal:
    pass

class Dog(Animal):
    pass

rex = Dog()
print(isinstance(rex, Dog), isinstance(rex, Animal), isinstance(rex, str))
print(type(rex) == Animal, type(rex) is Dog)`, `True True False
False True`, { filename: "isinstance.py", note: "A dog is an Animal for isinstance, but its exact type is Dog." }),
      p("A neat feature is that isinstance takes a tuple, so isinstance(x, (int, float)) means either of them."),
    ),
    part("is-a", "Should it inherit at all?", 3,
      p("Inheritance states that a Dog is an Animal, in every way that matters, anywhere an Animal is expected. Ask the is-a question aloud. A Circle is a Shape, yes. A Stack is a list? A stack has a list inside, but it should not let you insert in the middle, so a stack is not a list. When the answer is not a clean yes, use composition, which is the last lesson of this module."),
      note("The substitution test", "If code written for the parent class would break or surprise when handed a subclass object, the subclass should probably not be a subclass. This rule is the Liskov substitution principle, and it is a good guide to design."),
    ),
  ],
  mistakes: [
    t("Overriding without calling super()", "If the parent does something in the method, such as setting attributes, the subclass must call it, or part of the object is never set up."),
    t("Inheriting only to reuse code", "A subclass says is-a. If the relationship is has-a or uses-a, a plain attribute is better."),
    t("Using type(x) == Class", "It rejects subclasses. Use isinstance."),
    t("Deep, tangled hierarchies", "More than two or three levels are hard to follow. Prefer shallow trees."),
    t("Changing what a method means in a subclass", "A subclass method should keep the parent’s contract. Otherwise code that expects the parent breaks."),
  ],
  exercises: [
    ex("predict-override", "predict", "Whose method runs?", "What does this print?",
      `class A:
    def hello(self):
        return "A"

    def greet(self):
        return "hello from " + self.hello()

class B(A):
    def hello(self):
        return "B"

print(A().greet())
print(B().greet())`, `hello from A
hello from B`, ["greet is inherited, but self.hello() looks at the actual object’s class first."],
      `class A:
    def hello(self):
        return "A"

    def greet(self):
        return "hello from " + self.hello()

class B(A):
    def hello(self):
        return "B"

print(A().greet())
print(B().greet())`, "greet comes from A for both objects, but self.hello() is looked up on the object’s class, so a B object gets B’s version.", { filename: "e1.py" }),
    ex("predict-isinstance", "predict", "Instance or exact type?", "What does this print?",
      `class Shape:
    pass

class Square(Shape):
    pass

s = Square()
print(isinstance(s, Shape), type(s) is Shape, issubclass(Square, Shape))`, "True False True", ["isinstance accepts subclasses. type(s) is the exact class."],
      `class Shape:
    pass

class Square(Shape):
    pass

s = Square()
print(isinstance(s, Shape), type(s) is Shape, issubclass(Square, Shape))`, "s is a Square, which is a kind of Shape, so isinstance and issubclass say True, while its exact type is Square.", { filename: "e2.py" }),
    ex("fix-super", "fix", "The missing parent set-up", "Reading the name of this Student fails with an AttributeError. Fix __init__ so that the program prints Mei.",
      `class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(self, name, school):
        self.school = school

s = Student("Mei", "North High")
print(s.name)`, "Mei", ["Student.__init__ replaced Person.__init__, so the name was never stored.", "Call the parent’s __init__ with super()."],
      `class Person:
    def __init__(self, name):
        self.name = name

class Student(Person):
    def __init__(self, name, school):
        super().__init__(name)
        self.school = school

s = Student("Mei", "North High")
print(s.name)`, "super().__init__(name) runs Person’s set-up, which stores the name.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-super", "complete", "Extend the parent’s method", "Replace the underscores so that Loud adds an exclamation mark to the parent’s text. It should print HELLO!",
      `class Greeter:
    def text(self):
        return "HELLO"

class Loud(Greeter):
    def text(self):
        return ___().text() + "!"

print(Loud().text())`, "HELLO!", ["It is a built-in function that gives access to the parent’s methods."],
      `class Greeter:
    def text(self):
        return "HELLO"

class Loud(Greeter):
    def text(self):
        return super().text() + "!"

print(Loud().text())`, "super().text() runs Greeter’s version, and the subclass builds on its result.", { filename: "e4.py" }),
    ex("build-employee", "build", "Employees and managers", "Write a class Employee with name and salary, and a method annual() returning 12 times the salary. Then write Manager(Employee) that takes an extra bonus argument, and whose annual() adds the bonus. Manager(\"Ravi\", 1000, 500).annual() is 12500.",
      `class Employee:
    ...

class Manager(Employee):
    ...

print(Employee("Asha", 1000).annual(), Manager("Ravi", 1000, 500).annual())`, "12000 12500", ["Manager needs its own __init__, which calls super().__init__ for the shared part.", "Manager.annual can use super().annual() and add the bonus."],
      `class Employee:
    """An employee with a monthly salary."""

    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def annual(self):
        return self.salary * 12

class Manager(Employee):
    """An employee who also receives a yearly bonus."""

    def __init__(self, name, salary, bonus):
        super().__init__(name, salary)
        self.bonus = bonus

    def annual(self):
        return super().annual() + self.bonus

print(Employee("Asha", 1000).annual(), Manager("Ravi", 1000, 500).annual())`, "The subclass reuses the parent’s calculation, and adds only what is new.", { filename: "e5.py", starter: `class Employee:\n    """An employee with a monthly salary."""\n    ...\n\n\nclass Manager(Employee):\n    """An employee who also receives a yearly bonus."""\n    ...`, tests: `def test_employee(self):\n    self.assertEqual(ex.Employee("Asha", 1000).annual(), 12000)\n\ndef test_manager(self):\n    self.assertEqual(ex.Manager("Ravi", 1000, 500).annual(), 12500)\n\ndef test_manager_is_employee(self):\n    self.assertTrue(isinstance(ex.Manager("Ravi", 1000, 0), ex.Employee))\n    self.assertEqual(ex.Manager("Ravi", 1000, 0).name, "Ravi")` }),
    ex("challenge-shapes", "challenge", "A small family of shapes", "Write a base class Shape with a method area() that returns 0, and describe() that returns the class name and the area, such as Square 9. Then write Square(side) and Circle(radius) that override area. Use 3 as pi to keep the numbers whole: describe for Circle(2) is Circle 12.",
      `class Shape:
    ...

print(Square(3).describe())
print(Circle(2).describe())`, "Square 9\nCircle 12", ["describe can use type(self).__name__ to get the class name.", "describe calls self.area(), so each subclass’s version is used."],
      `class Shape:
    """A shape with no size."""

    def area(self):
        return 0

    def describe(self):
        return f"{type(self).__name__} {self.area()}"

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return 3 * self.radius ** 2

print(Square(3).describe())
print(Circle(2).describe())`, "describe is written once, in the base class, and works for every subclass because self.area() picks the right version.", { filename: "e6.py", starter: `class Shape:\n    """A shape with no size."""\n    ...\n\n\nclass Square(Shape):\n    ...\n\n\nclass Circle(Shape):\n    ...`, tests: `def test_square(self):\n    self.assertEqual(ex.Square(3).describe(), "Square 9")\n\ndef test_circle(self):\n    self.assertEqual(ex.Circle(2).describe(), "Circle 12")\n\ndef test_base(self):\n    self.assertEqual(ex.Shape().describe(), "Shape 0")\n\ndef test_subclass(self):\n    self.assertTrue(issubclass(ex.Circle, ex.Shape))` }),
  ],
  takeaways: ["A subclass, written as class Dog(Animal), inherits all of its parent’s attributes and methods.", "A subclass method with the same name overrides the parent’s. Python looks on the object’s own class first.", "super() reaches the parent’s version. Call super().__init__() so the parent can set up its part.", "isinstance and issubclass respect inheritance, and type(x) == Class does not.", "Inherit only for a clean is-a relationship. Otherwise prefer composition."],
  next: { id: "m12-polymorphism-abc", connection: "You can build a family of classes. Next you see how code can treat them all alike, and how to insist that a subclass supplies certain methods." },
  references: [{ title: "Python tutorial: inheritance", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#inheritance", note: "Overriding, isinstance and issubclass." }, { title: "super", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html#super", note: "What super() returns and how it is used." }],
});
