// Module 11, Lesson 61: Nested functions and closures.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m11-closures", n: 61, module: 11,
  title: "Functions inside functions: nested functions and closures",
  subtitle: "Nested functions, closures, function factories and the late-binding trap",
  intro: "A function can be defined inside another function, and an inner function can remember the variables of the function that made it, even after that function has finished. That memory is called a closure. It is how Python gives a function its own private state without a class, and it is the idea behind decorators, which you will meet in Module 15.",
  objectives: ["Define a function inside another function and say why", "Write a function that returns a function, a factory", "Explain what a closure is and see its captured variables", "Keep private state in a closure with nonlocal", "Avoid the late-binding trap in loops"],
  parts: [
    part("nested", "Nested functions", 3,
      p("A def inside a function creates a helper that only the outer function can see. That is a good way to keep a small piece of logic next to the code that needs it, and out of the module’s public names."),
      code(`def describe(prices):
    def label(value):
        return f"{value:.2f}"

    return ", ".join(label(price) for price in prices)

print(describe([3, 4.5, 10]))`, "3.00, 4.50, 10.00", { filename: "nested.py", note: "label cannot be called from outside describe. It exists only while describe runs." }),
      p("An inner function can read the outer function’s names with no special syntax, because the LEGB rule includes the enclosing scope."),
    ),
    part("factory", "A function that returns a function", 3,
      p("Functions are values, so a function can return one. When the returned function uses a variable of the function that built it, you have a closure. A function that builds other functions this way is often called a factory."),
      code(`def make_multiplier(factor):
    def multiply(number):
        return number * factor

    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5), triple(5))`, "10 15", { filename: "factory.py", note: "make_multiplier has finished by the time double(5) runs, yet double still knows that factor is 2." }),
      analogy("A closure is like a note a function carries in its pocket. Each function made by the factory carries its own note, so double and triple never share one. The analogy breaks because the pocket holds the variable itself and not a copy of its value: if the variable changes, the function sees the change."),
    ),
    part("inside", "What a closure holds", 3,
      p("Python records which names an inner function borrows from outside, and stores them in cells that live as long as the function does. You can look at them."),
      code(`def make_multiplier(factor):
    def multiply(number):
        return number * factor

    return multiply

double = make_multiplier(2)
print(double.__code__.co_freevars)
print(double.__closure__[0].cell_contents)`, `('factor',)
2`, { filename: "cells.py", note: "co_freevars names the variables the function borrows, and __closure__ holds the cells that contain them." }),
    ),
    part("state", "Private state without a class", 3,
      p("A closure plus nonlocal gives a function a memory that nothing else can touch. This counter keeps its count out of reach, and every counter made has its own."),
      code(`def make_account(balance):
    def deposit(amount):
        nonlocal balance
        balance += amount
        return balance

    return deposit

mine = make_account(100)
yours = make_account(10)
print(mine(50), yours(5), mine(1))`, "150 15 151", { filename: "account.py", note: "Two calls to make_account created two separate balances." }),
      p("When the state grows to several variables and several actions, a class is usually clearer, and Module 12 teaches it. A closure suits the case of one small piece of state and one action."),
    ),
    part("late", "The late-binding trap", 3,
      p("A closure remembers the variable and not its value at the time. If you make functions in a loop, they all share the loop variable, and they see its final value when called."),
      code(`functions = [lambda: i for i in range(3)]
print([f() for f in functions])

fixed = [lambda i=i: i for i in range(3)]
print([f() for f in fixed])`, `[2, 2, 2]
[0, 1, 2]`, { filename: "late.py", note: "The fix gives each function its own parameter with a default, which is evaluated when the function is made, so each one stores its own number." }),
      p("A clearer fix is a factory function, because each call gets its own variable, and the one-line trick with a default should be saved for a comment-worthy corner."),
    ),
  ],
  mistakes: [
    t("Expecting a closure to copy the value", "It holds the variable. If the outer variable changes later, the inner function sees the new value."),
    t("Making functions in a loop and getting the last value", "Bind the current value with a default argument, or build each function through a factory."),
    t("Forgetting nonlocal", "count += 1 in an inner function creates a local variable and fails. Declare nonlocal count to change the enclosing one."),
    t("Returning the call instead of the function", "return multiply(2) returns a result, and return multiply returns the function itself."),
    t("Using a closure for large state", "When there are many variables or several actions, a class says it more clearly."),
  ],
  exercises: [
    ex("predict-factory", "predict", "Which factor?", "What does this print?",
      `def make_adder(n):
    def add(x):
        return x + n
    return add

add2 = make_adder(2)
add10 = make_adder(10)
print(add2(1), add10(1))`, "3 11", ["Each call to make_adder creates a separate n."],
      `def make_adder(n):
    def add(x):
        return x + n
    return add

add2 = make_adder(2)
add10 = make_adder(10)
print(add2(1), add10(1))`, "add2 remembers n as 2 and add10 remembers n as 10, so the same x gives different answers.", { filename: "e1.py" }),
    ex("predict-late", "predict", "The last value", "What does this print?",
      `callbacks = []
for number in range(3):
    callbacks.append(lambda: number * 10)

print([c() for c in callbacks])`, "[20, 20, 20]", ["The lambdas share one variable called number.", "What is number after the loop ends?"],
      `callbacks = []
for number in range(3):
    callbacks.append(lambda: number * 10)

print([c() for c in callbacks])`, "All three lambdas look at the same variable, which holds 2 once the loop is over.", { filename: "e2.py" }),
    ex("fix-late", "fix", "Give each one its own number", "This should print [0, 10, 20], but it prints [20, 20, 20]. Fix it with a default argument.",
      `callbacks = []
for number in range(3):
    callbacks.append(lambda: number * 10)

print([c() for c in callbacks])`, "[0, 10, 20]", ["A default value is worked out when the lambda is created.", "Write lambda number=number: ..."],
      `callbacks = []
for number in range(3):
    callbacks.append(lambda number=number: number * 10)

print([c() for c in callbacks])`, "The parameter number gets its default from the loop variable at creation time, so each lambda keeps its own value.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-closure", "complete", "Return the function", "Replace the underscores so that make_greeter returns the inner function itself. It should print Hello, Asha!.",
      `def make_greeter(greeting):
    def greet(name):
        return f"{greeting}, {name}!"
    return ___

hello = make_greeter("Hello")
print(hello("Asha"))`, "Hello, Asha!", ["Return the name of the inner function, with no brackets."],
      `def make_greeter(greeting):
    def greet(name):
        return f"{greeting}, {name}!"
    return greet

hello = make_greeter("Hello")
print(hello("Asha"))`, "Without brackets, return passes the function object itself to the caller.", { filename: "e4.py" }),
    ex("build-power-maker", "build", "A factory of power functions", "Write make_power(exponent) that returns a function raising its argument to that exponent. make_power(3)(2) is 8.",
      `def make_power(exponent):
    ...

cube = make_power(3)
print(cube(2), make_power(2)(5))`, "8 25", ["The inner function takes the number, and exponent comes from the closure."],
      `def make_power(exponent):
    """Return a function that raises its argument to exponent."""
    def power(number):
        return number ** exponent
    return power

cube = make_power(3)
print(cube(2), make_power(2)(5))`, "power borrows exponent from make_power, so the returned function remembers it.", { filename: "e5.py", starter: `def make_power(exponent):\n    """Return a function that raises its argument to exponent."""\n    ...`, tests: `def test_cube(self):\n    self.assertEqual(ex.make_power(3)(2), 8)\n\ndef test_square(self):\n    self.assertEqual(ex.make_power(2)(5), 25)\n\ndef test_independent(self):\n    square = ex.make_power(2)\n    cube = ex.make_power(3)\n    self.assertEqual((square(3), cube(3)), (9, 27))` }),
    ex("challenge-history", "challenge", "A counter that remembers its history", "Write make_tracker() that returns a function. Each call takes a number and returns the list of every number given so far, including this one. Use a closure over a list: since you only append, you do not need nonlocal. t = make_tracker(); t(1); print(t(2)) should print [1, 2].",
      `def make_tracker():
    ...

t = make_tracker()
t(1)
print(t(2))`, "[1, 2]", ["The list belongs to make_tracker, and the inner function appends to it.", "Return a copy with list(seen), so that callers cannot change your private list."],
      `def make_tracker():
    seen = []

    def track(number):
        seen.append(number)
        return list(seen)

    return track

t = make_tracker()
t(1)
print(t(2))`, "append changes the shared list without rebinding the name, so nonlocal is not needed. Returning a copy keeps the history private.", { filename: "e6.py", starter: `def make_tracker():\n    """Return a function that records every number it is given."""\n    ...`, tests: `def test_history(self):\n    t = ex.make_tracker()\n    t(1)\n    self.assertEqual(t(2), [1, 2])\n\ndef test_separate_trackers(self):\n    a = ex.make_tracker()\n    b = ex.make_tracker()\n    a(1)\n    self.assertEqual(b(9), [9])\n\ndef test_returns_copy(self):\n    t = ex.make_tracker()\n    result = t(1)\n    result.append(99)\n    self.assertEqual(t(2), [1, 2])` }),
  ],
  takeaways: ["A function defined inside another can use the outer function’s variables.", "A function that returns an inner function builds a closure, and the inner function carries its borrowed variables with it.", "nonlocal lets a closure change its own state, so a counter or an account needs no class.", "A closure holds the variable, not a copy, so functions made in a loop share the loop variable unless you bind it.", "Choose a class when the state or the actions grow."],
  next: { id: "m11-higher-order", connection: "You can make functions and keep their state. Next you treat functions as ordinary values: passing them in, combining them and filling in some of their arguments." },
  references: [{ title: "Python tutorial: defining functions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", note: "Functions as values and nested definitions." }, { title: "Python FAQ: why do lambdas defined in a loop give the same result", author: "Python Software Foundation", url: "https://docs.python.org/3/faq/programming.html#why-do-lambdas-defined-in-a-loop-with-different-values-all-return-the-same-result", note: "The late-binding trap, with the default-argument fix." }],
});
