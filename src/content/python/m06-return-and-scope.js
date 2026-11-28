// Module 6, Lesson 34: Returning several values, and which names a function can see.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m06-return-and-scope", n: 34, module: 6,
  title: "Returning several values, and which names a function can see",
  subtitle: "Returning multiple values, local and global variables, and scope fundamentals",
  intro: "A function can send back more than one value, and it keeps its own working names to itself. Understanding which names exist where, called scope, removes a whole family of confusing errors, and explains why functions are safe to write.",
  objectives: ["Return several values from a function and unpack them", "Explain what a local variable is, and when it disappears", "Read a global variable inside a function, and say why changing it needs global", "Predict the result of name shadowing", "Prefer parameters and return values to globals"],
  parts: [
    part("multi", "Returning several values", 3,
      p("A function can return only one object, but that object can be a tuple, and the caller unpacks it. return a, b is a return of the tuple (a, b)."),
      code(`def min_max(numbers):
    return min(numbers), max(numbers)

low, high = min_max([4, 9, 1, 7])
print(low, high)
print(min_max([2, 3]))`, `1 9
(2, 3)`, { filename: "multi.py", note: "Python has no special syntax for multiple returns. Packing and unpacking from Lesson 27 does the job." }),
      code(`def divide(a, b):
    return a // b, a % b

quotient, remainder = divide(17, 5)
print(f"{quotient} remainder {remainder}")`, "3 remainder 2", { filename: "divide.py", note: "This is what the built-in divmod does." }),
    ),
    part("local", "Local variables", 3,
      p("A name created inside a function is local: it exists only while the function runs, and the rest of the program cannot see it. Parameters are local too. Each call gets a fresh set, so two calls cannot interfere."),
      code(`def counter():
    count = 0
    count += 1
    return count

print(counter())
print(counter())`, `1
1`, { filename: "local.py", note: "count starts at 0 on every call, because it is created afresh each time." }),
      repl(`>>> def f():
...     inside = 5
...
>>> f()
>>> inside
NameError: name 'inside' is not defined`, { verify: false, reason: "Shows an error message." }),
    ),
    part("global", "Global variables", 4,
      p("A name created outside any function is global. A function may read a global freely."),
      code(`TAX_RATE = 0.2

def with_tax(price):
    return price * (1 + TAX_RATE)

print(with_tax(50))`, "60.0", { filename: "global.py" }),
      p("Assigning to a name inside a function creates a new local, even if a global has the same name. This is called shadowing, and the global is untouched."),
      code(`level = 1

def change():
    level = 99
    return level

print(change())
print(level)`, `99
1`, { filename: "shadow.py" }),
      p("To really change a global from inside a function, you must say so with the global keyword."),
      code(`calls = 0

def tick():
    global calls
    calls += 1

tick()
tick()
print(calls)`, "2", { filename: "globalkw.py" }),
      warn("Leaving out global fails strangely", "If tick had calls += 1 without the global line, Python would see an assignment, treat calls as local, and fail with an UnboundLocalError, because the local has no value yet."),
      p("Even when global works, it is usually a sign of a design that is hard to follow: the function’s effect depends on something that is not in its inputs. Prefer parameters in and return values out, and keep globals for fixed constants."),
      under("The full rule has four levels", p("Python looks a name up in four places, in order: local, then the enclosing functions, then global, then built-in. This is the LEGB rule, and Module 11 completes it with nested functions and the nonlocal keyword. For now: local first, then global.")),
    ),
  ],
  mistakes: [
    t("Expecting a local to survive the call", "It is gone when the function returns. Return it."),
    t("Changing a global without declaring it", "An UnboundLocalError, or a silent local that shadows it."),
    t("Overusing global", "Pass values in and return them out."),
    t("Using the same name for a parameter and a global", "It works, and it confuses readers. Pick distinct names."),
    t("Returning several values without a plan", "The caller must unpack in the same order. A dictionary may suit large groups better."),
  ],
  exercises: [
    ex("predict-multi", "predict", "Unpack the result", "What does this print?",
      `def stats(a, b):
    return a + b, a * b

total, product = stats(3, 4)
print(total, product)`, "7 12", ["The function returns a tuple of two values."],
      `def stats(a, b):
    return a + b, a * b

total, product = stats(3, 4)
print(total, product)`, "return a + b, a * b returns (7, 12), which is unpacked into two names.", { filename: "e1.py" }),
    ex("predict-scope", "predict", "Which x?", "What does this print?",
      `x = 10

def f():
    x = 20
    return x + 1

print(f(), x)`, "21 10", ["The x inside f is a different name."],
      `x = 10

def f():
    x = 20
    return x + 1

print(f(), x)`, "The assignment inside f creates a local x. The global x is not touched.", { filename: "e2.py" }),
    ex("fix-global", "fix", "Update the score", "This should print 3 after three calls, but it stops with an UnboundLocalError. Fix it with the keyword that declares the global.",
      `score = 0

def add_point():
    score += 1

add_point()
add_point()
add_point()
print(score)`, "3", ["Without a declaration, score += 1 makes score local."],
      `score = 0

def add_point():
    global score
    score += 1

add_point()
add_point()
add_point()
print(score)`, "global score tells Python that the name refers to the module-level variable.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-return", "complete", "Return two things", "Replace the underscores so the function returns the first and last letters of a word.",
      `def ends(word):
    return word[___], word[___]

first, last = ends("python")
print(first, last)`, "p n", ["Index 0 is the first character, and -1 is the last."],
      `def ends(word):
    return word[0], word[-1]

first, last = ends("python")
print(first, last)`, "The two values form a tuple that the caller unpacks.", { filename: "e4.py" }),
    ex("build-split", "build", "Whole and fraction", "Write split_number(x) that returns the whole part and the fractional part of a positive decimal number, as a pair. For 7.25 it should return (7, 0.25). Check it with the pack’s tests.",
      `def split_number(x):
    ...

print(split_number(7.25))`, "(7, 0.25)", ["int(x) is the whole part.", "Subtract it from x for the fraction."],
      `def split_number(x):
    """Return the whole and fractional parts of x."""
    whole = int(x)
    return whole, x - whole

print(split_number(7.25))`, "int drops the decimals, and the fraction is what is left. For awkward values like 0.1 the fractional part can show float error.", { filename: "e5.py", starter: `def split_number(x):\n    """Return the whole and fractional parts of x."""\n    ...`, tests: `def test_pair(self):\n    self.assertEqual(ex.split_number(7.25), (7, 0.25))\n\ndef test_whole_number(self):\n    self.assertEqual(ex.split_number(3.0), (3, 0.0))\n\ndef test_returns_two_values(self):\n    self.assertEqual(len(ex.split_number(1.5)), 2)` }),
    ex("challenge-counter", "challenge", "Count the calls without a global", "Write a function next_count(n) that returns n + 1, and use it to count three calls, passing the previous result each time, starting with 0. Print the final count. It should print 3.",
      `def next_count(n):
    ...

count = 0
# call it three times`, "3", ["Assign the result back to count each time.", "A loop with range(3) does it neatly."],
      `def next_count(n):
    return n + 1

count = 0
for _ in range(3):
    count = next_count(count)
print(count)`, "No global is needed: the state goes in as an argument and comes back as the result. That is easier to test and to follow.", { filename: "e6.py", starter: `def next_count(n):\n    """Return n plus one."""\n    ...`, tests: `def test_adds_one(self):\n    self.assertEqual(ex.next_count(0), 1)\n    self.assertEqual(ex.next_count(41), 42)\n\ndef test_does_not_need_globals(self):\n    self.assertEqual(ex.next_count(ex.next_count(0)), 2)` }),
  ],
  takeaways: ["return a, b returns a tuple, and the caller unpacks it.", "Names created in a function are local, and exist only during the call. Each call starts fresh.", "A function can read globals. Assigning to a name inside it makes a local, which shadows the global.", "global name lets a function assign to a module-level variable, and is usually better avoided.", "Prefer parameters in and return values out."],
  next: { id: "m06-lambdas-builtins", connection: "You know how functions take and give values and keep their names private. Next you meet small anonymous functions, the built-ins Python gives you, and how to document your own." },
  references: [{ title: "Python tutorial: scopes and namespaces", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#python-scopes-and-namespaces", note: "Local, global and the global statement." }],
});
