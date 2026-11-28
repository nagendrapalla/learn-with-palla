// Module 11, Lesson 60: Where a name lives: LEGB, global and nonlocal.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m11-scope", n: 60, module: 11,
  title: "Where a name lives: the LEGB rule, global and nonlocal",
  subtitle: "Variable scope, the LEGB rule, the global and nonlocal keywords",
  intro: "Module 6 introduced local and global names. Real programs have more than two levels, because functions can be defined inside functions. When Python meets a name, it looks for it in a fixed order of places, and knowing that order explains a whole family of confusing errors. This lesson gives you the rule, and the two keywords that change it.",
  objectives: ["Name the four scopes and the order in which Python searches them", "Predict which variable a name refers to in nested functions", "Explain why assigning to a name makes it local for the whole function", "Use global and nonlocal, and know when to avoid them", "Tell changing a value apart from rebinding a name"],
  parts: [
    part("legb", "The LEGB rule", 4,
      p("Python looks a name up in four places, from the inside out, and uses the first one that has it. The letters give the order: Local (the current function), Enclosing (any function that surrounds it), Global (the module) and Built-in (names such as len and print)."),
      code(`x = "global"

def outer():
    x = "enclosing"

    def inner():
        x = "local"
        print(x)

    inner()
    print(x)

outer()
print(x)`, `local
enclosing
global`, { filename: "legb.py", note: "Three different variables share one name. Each print finds the nearest one." }),
      p("If a name is nowhere in the first three, Python tries the built-ins, and if it is not there either, you get a NameError. This is also why you can shadow a built-in by accident, by making a name of your own that hides it."),
      code(`def risky():
    len = 3
    return len

print(risky())
print(len("abc"))`, `3
3`, { filename: "shadow.py", note: "Inside risky, len is the local number 3. Outside, it is still the built-in function. A variable called list or max or sum causes this bug in real code." }),
    ),
    part("assign", "Assigning makes a name local", 3,
      p("This rule surprises everybody once. Python decides whether a name is local when it reads the function, before any of it runs. If you assign to a name anywhere in a function, that name is local in the whole function, even on lines above the assignment."),
      code(`count = 10

def show():
    print(count)

def broken():
    print(count)
    count = 5

show()
try:
    broken()
except UnboundLocalError as error:
    print(type(error).__name__)`, `10
UnboundLocalError`, { filename: "unbound.py", note: "show only reads count, so it finds the global one. broken assigns to count, so its count is local, and the first print asks for a local that has no value yet." }),
      under("How Python knows", p("When a function is compiled, the names it assigns are recorded as its local variables. You can see them on the function’s code object."), code(`def f(a):
    b = 1
    return a + b

print(f.__code__.co_varnames)`, "('a', 'b')", { filename: "varnames.py", note: "The parameter and the assigned name are both local." })),
    ),
    part("global", "global: rebinding a module-level name", 3,
      p("Writing global name at the top of a function tells Python that assignments to that name inside the function refer to the module-level variable."),
      code(`counter = 0

def bump():
    global counter
    counter += 1

bump()
bump()
print(counter)`, "2", { filename: "global.py" }),
      p("It works, but it hides a connection between the function and the rest of the program, and it makes testing harder, because every test must set up and reset the global. A function that takes a value and returns the new value is almost always better. Some globals are fine, such as constants written in capitals, which are only ever read."),
    ),
    part("nonlocal", "nonlocal: rebinding an enclosing name", 3,
      p("global reaches the module. nonlocal reaches the nearest enclosing function, and nowhere else. It is what lets an inner function change a variable of the function around it."),
      code(`def make_counter():
    count = 0

    def step():
        nonlocal count
        count += 1
        return count

    return step

counter = make_counter()
print(counter(), counter(), counter())`, "1 2 3", { filename: "nonlocal.py", note: "Each call to step changes the count that belongs to make_counter’s call. The next lesson explains how that variable survives after make_counter has returned." }),
    ),
    part("rebind", "Changing a value is not rebinding a name", 3,
      p("The keywords are only needed when you assign a new value to the name itself. Changing the object the name refers to, by calling a method such as append, is not an assignment, so it needs no keyword."),
      code(`items = []
total = 0

def add(value):
    items.append(value)
    total = value

add(5)
print(items, total)`, "[5] 0", { filename: "mutate.py", note: "items.append changed the shared list. total = value created a local total, and the global one stayed 0." }),
      table(["What happens"], ["name = value in a function", "A new local name, unless declared global or nonlocal"], ["name.append(value)", "Changes the object that name refers to, no declaration needed"], ["name += 1", "An assignment, so the name is local unless declared"]),
    ),
  ],
  mistakes: [
    t("Reading a global, then assigning it", "Adding an assignment anywhere in the function makes the name local everywhere in it, and the earlier read fails with UnboundLocalError."),
    t("Shadowing a built-in", "Names such as list, id, max, sum, input and type are easy to use by accident. If a built-in suddenly stops working, look for your own variable with the same name."),
    t("Reaching for global too soon", "Pass the value in and return the new one. The function becomes easier to test and to understand."),
    t("Using nonlocal with no enclosing function", "nonlocal x at module level is a SyntaxError, and so is naming a variable that no enclosing function has."),
    t("Believing a loop or an if makes a scope", "Only functions, classes and modules do. A name made inside a for or if block is visible after it."),
  ],
  exercises: [
    ex("predict-legb", "predict", "Which x?", "What does this print?",
      `x = 1

def f():
    x = 2
    def g():
        return x
    return g()

print(f(), x)`, "2 1", ["g has no x of its own, so look outward one step at a time."],
      `x = 1

def f():
    x = 2
    def g():
        return x
    return g()

print(f(), x)`, "g finds x in its enclosing function f, which is 2. The global x is not touched.", { filename: "e1.py" }),
    ex("predict-mutate", "predict", "Change or rebind?", "What does this print?",
      `names = ["a"]
count = 0

def update():
    names.append("b")
    count = 1

update()
print(names, count)`, "['a', 'b'] 0", ["One line changes an object and the other creates a new name."],
      `names = ["a"]
count = 0

def update():
    names.append("b")
    count = 1

update()
print(names, count)`, "append changes the shared list. count = 1 makes a local variable and leaves the global one at 0.", { filename: "e2.py" }),
    ex("fix-unbound", "fix", "The failing counter", "Calling bump() should make total 3, but it raises UnboundLocalError. Fix it with one added line, and keep the function’s behaviour.",
      `total = 2

def bump():
    total += 1

bump()
print(total)`, "3", ["The function assigns to total, so Python treats it as local.", "Say that you mean the module-level one."],
      `total = 2

def bump():
    global total
    total += 1

bump()
print(total)`, "global total says that total refers to the module-level variable. Better still is a function that takes a value and returns the new one.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-nonlocal", "complete", "Reach the enclosing name", "Replace the underscores with the keyword that lets add change total in the function around it. It should print 7.",
      `def accumulator():
    total = 0

    def add(n):
        ___ total
        total += n
        return total

    return add

add = accumulator()
add(3)
print(add(4))`, "7", ["It is not global. It reaches the nearest enclosing function."],
      `def accumulator():
    total = 0

    def add(n):
        nonlocal total
        total += n
        return total

    return add

add = accumulator()
add(3)
print(add(4))`, "nonlocal total makes the assignment change accumulator’s total, so it keeps the 3 from the first call.", { filename: "e4.py" }),
    ex("build-counter", "build", "A counter with its own memory", "Write make_counter(start=0) that returns a function. Each call to the returned function adds 1 to a private count that began at start, and returns the new count. Use nonlocal.",
      `def make_counter(start=0):
    ...

c = make_counter(10)
print(c(), c())`, "11 12", ["The inner function needs nonlocal to change the count.", "Return the inner function itself, without calling it."],
      `def make_counter(start=0):
    """Return a function that counts up from start."""
    count = start

    def step():
        nonlocal count
        count += 1
        return count

    return step

c = make_counter(10)
print(c(), c())`, "Each counter made by make_counter has its own count, so two counters never interfere.", { filename: "e5.py", starter: `def make_counter(start=0):\n    """Return a function that counts up from start."""\n    ...`, tests: `def test_counts(self):\n    c = ex.make_counter(10)\n    self.assertEqual((c(), c()), (11, 12))\n\ndef test_default_start(self):\n    self.assertEqual(ex.make_counter()(), 1)\n\ndef test_independent(self):\n    a = ex.make_counter()\n    b = ex.make_counter()\n    a()\n    a()\n    self.assertEqual(b(), 1)` }),
    ex("challenge-largest", "challenge", "Largest, without hiding a built-in", "Write largest(numbers) that returns the largest number in a non-empty list, using a loop and no call to max. Do not name any variable after a built-in. print(largest([-5, -2, -9])) should print -2.",
      `def largest(numbers):
    ...

print(largest([-5, -2, -9]))`, "-2", ["Start from the first item, not from 0, or all-negative lists give the wrong answer.", "Names such as best or biggest are safe."],
      `def largest(numbers):
    best = numbers[0]
    for number in numbers:
        if number > best:
            best = number
    return best

print(largest([-5, -2, -9]))`, "Starting from the first item works for any numbers. A variable called max would have worked inside the function, but it would hide the built-in there, which is a habit worth avoiding.", { filename: "e6.py", starter: `def largest(numbers):\n    """Return the largest number in a non-empty list."""\n    ...`, tests: `def test_positive(self):\n    self.assertEqual(ex.largest([3, 9, 4]), 9)\n\ndef test_negative(self):\n    self.assertEqual(ex.largest([-5, -2, -9]), -2)\n\ndef test_single(self):\n    self.assertEqual(ex.largest([7]), 7)` }),
  ],
  takeaways: ["Python looks names up in the order Local, Enclosing, Global, Built-in, and uses the first match.", "Assigning to a name anywhere in a function makes it local in the whole function.", "global rebinds a module-level name, and nonlocal rebinds a name in the nearest enclosing function.", "Changing an object with a method needs no declaration, and only assignment does.", "Prefer parameters and return values to global, and never name a variable after a built-in."],
  next: { id: "m11-closures", connection: "You saw an inner function use its outer function’s variable. Next you see why that works even after the outer function has finished." },
  references: [{ title: "Python tutorial: Python scopes and namespaces", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces", note: "The search order and the global and nonlocal statements." }, { title: "Naming and binding", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/executionmodel.html#naming-and-binding", note: "How Python decides the scope of a name." }],
});
