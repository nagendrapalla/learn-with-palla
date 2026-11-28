// Module 6, Lesson 32: Packaging code into a function.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m06-defining-functions", n: 32, module: 6,
  title: "Packaging code into a function",
  subtitle: "Introduction to functions, defining and calling them, and return statements",
  intro: "You have been calling functions since the first lesson: print, len, input. Now you write your own. A function is a named block of code that you can run whenever you like, with different inputs, and that can hand a result back. It is the main way of keeping programs short, tested and readable.",
  objectives: ["Say why programs are split into functions", "Define a function with def, and call it", "Pass values in through parameters", "Send a result back with return, and say what a function without one returns", "Tell printing from returning"],
  parts: [
    part("why", "Why functions", 2,
      ul(t("Reuse", "Write a piece of logic once and use it in many places."), t("Names", "A good function name says what the code does, so the calling code reads like a sentence."), t("Testing", "A small function can be tested on its own, with the pack tests you have seen."), t("Change in one place", "When the rule changes, you change one function, not ten copies.")),
      p("A useful habit: when you copy and paste a block of code, or write a comment that says what a block does, that block is probably a function waiting to be named."),
    ),
    part("define", "Defining and calling", 3,
      p("def starts a function definition. The name follows, then parentheses that can hold parameters, then a colon, and the indented body. Defining a function does not run it. A call, the name followed by parentheses, does."),
      code(`def greet():
    print("Hello!")

greet()
greet()`, `Hello!
Hello!`, { filename: "define.py", note: "The body ran twice, because there were two calls. Define before you call: the definition has to have run first." }),
      p("A parameter is a name in the definition, a placeholder for a value that the caller supplies. The values passed in the call are called arguments."),
      code(`def greet(name):
    print("Hello,", name)

greet("Asha")
greet("Ravi")`, `Hello, Asha
Hello, Ravi`, { filename: "param.py", note: "name is the parameter. \"Asha\" and \"Ravi\" are arguments." }),
    ),
    part("return", "Returning a value", 3,
      p("print shows a value on the screen and is gone. return hands a value back to the caller, which can store it, print it, or use it in a calculation. A function that calculates something nearly always wants return."),
      code(`def square(n):
    return n * n

result = square(7)
print(result)
print(square(3) + square(4))`, `49
25`, { filename: "return.py" }),
      p("return also ends the function at once, so lines after it do not run. A function that reaches the end without a return, or has a bare return, gives back None."),
      code(`def show(text):
    print(text)

value = show("hi")
print(value)`, `hi
None`, { filename: "none.py", note: "show printed hi, and returned None, which is what value holds." }),
      warn("print is not return", "A function that prints its answer cannot have the answer used: total = add(1, 2) would leave total as None. Make functions return their results, and let the calling code decide whether to print them."),
    ),
    part("flow", "What happens on a call", 3,
      p("When you call a function, the arguments are matched to the parameters, the body runs, and the returned value takes the place of the call. Trace it by hand until it is second nature."),
      code(`def add(a, b):
    return a + b

x = add(2, 3)
y = add(x, 10)
print(x, y)`, "5 15", { filename: "flow.py" }),
      under("Functions are objects", p("A function is a value like any other. The name add is a variable that points at a function object, so you can store it in a list, pass it to another function or give it a second name. That is why sorted(words, key=len) works: len is passed in, not called. Module 11 builds on this.")),
    ),
  ],
  mistakes: [
    t("Forgetting the brackets on a call", "greet only names the function. greet() runs it."),
    t("Printing instead of returning", "The caller gets None, and cannot use the answer."),
    t("Calling a function before it is defined", "A NameError: the def has not run yet."),
    t("Forgetting the colon or the indentation", "A SyntaxError or an IndentationError, as for every block."),
    t("Writing code after a return", "It never runs."),
  ],
  exercises: [
    ex("predict-flow", "predict", "Follow the call", "What does this print?",
      `def double(n):
    return n * 2

print(double(double(3)))`, "12", ["Work out the inner call first."],
      `def double(n):
    return n * 2

print(double(double(3)))`, "double(3) is 6, and double(6) is 12. The returned value of the inner call becomes the argument of the outer call.", { filename: "e1.py" }),
    ex("predict-none", "predict", "What came back?", "What does this print?",
      `def hello(name):
    print("Hi", name)

result = hello("Mei")
print(result)`, `Hi Mei
None`, ["Does hello have a return statement?"],
      `def hello(name):
    print("Hi", name)

result = hello("Mei")
print(result)`, "hello prints, but returns nothing, so result is None.", { filename: "e2.py" }),
    ex("fix-return", "fix", "Give the answer back", "This prints the total, but the line after it prints None. Fix add so that total holds the sum.",
      `def add(a, b):
    print(a + b)

total = add(2, 3)
print(total)`, "5", ["The function needs to return the value.", "After the change, the first print inside add is no longer needed."],
      `def add(a, b):
    return a + b

total = add(2, 3)
print(total)`, "return hands the sum to the caller, who stores it in total.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-def", "complete", "Finish the definition", "Replace the underscores so that the program prints 20.",
      `def triple(n):
    ___ n * 3

print(triple(5) + 5)`, "20", ["A keyword that hands a value back."],
      `def triple(n):
    return n * 3

print(triple(5) + 5)`, "triple(5) is 15, and 15 + 5 is 20.", { filename: "e4.py" }),
    ex("build-area", "build", "Area of a rectangle", "Write a function rectangle_area(width, height) that returns the area. Then check your answer with the pack’s tests.",
      `def rectangle_area(width, height):
    ...

print(rectangle_area(4, 3))`, "12", ["Return the product of the two parameters."],
      `def rectangle_area(width, height):
    """Return the area of a rectangle."""
    return width * height

print(rectangle_area(4, 3))`, "A function that calculates a value should return it. The test file calls rectangle_area directly and compares the result.", { filename: "e5.py", starter: `def rectangle_area(width, height):\n    """Return the area of a rectangle."""\n    ...`, tests: `def test_area(self):\n    self.assertEqual(ex.rectangle_area(4, 3), 12)\n\ndef test_square(self):\n    self.assertEqual(ex.rectangle_area(5, 5), 25)\n\ndef test_returns_not_prints(self):\n    self.assertIsNotNone(ex.rectangle_area(2, 2))` }),
    ex("challenge-even", "challenge", "Is it even?", "Write a function is_even(n) that returns True for an even number and False otherwise, in a single line. Then run print(is_even(10), is_even(7)). It should print True False.",
      `def is_even(n):
    ...

print(is_even(10), is_even(7))`, "True False", ["A comparison already gives True or False. Return it directly."],
      `def is_even(n):
    return n % 2 == 0

print(is_even(10), is_even(7))`, "n % 2 == 0 is itself True or False, so there is no need for an if.", { filename: "e6.py", starter: `def is_even(n):\n    """Return True if n is even."""\n    ...`, tests: `def test_even(self):\n    self.assertTrue(ex.is_even(10))\n\ndef test_odd(self):\n    self.assertFalse(ex.is_even(7))\n\ndef test_zero(self):\n    self.assertTrue(ex.is_even(0))\n\ndef test_is_a_bool(self):\n    self.assertIsInstance(ex.is_even(3), bool)` }),
  ],
  takeaways: ["A function is a named block of code. def defines it and a call runs it.", "Parameters are the names in the definition, and arguments are the values in the call.", "return sends a value back and ends the function. Without one, a function returns None.", "Print to show, return to give. Let the caller decide what to do with the result.", "A function is an object, so it can be passed around."],
  next: { id: "m06-arguments", connection: "You can write and call a function. Next you choose how its arguments are passed: by position, by name, and with defaults." },
  packTitle: "Module 6: Functions Fundamentals",
  references: [{ title: "Python tutorial: defining functions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", note: "def, return and calling." }],
});
