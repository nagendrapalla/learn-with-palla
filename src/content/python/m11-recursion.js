// Module 11, Lesson 63: Recursion in depth.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m11-recursion", n: 63, module: 11,
  title: "Recursion in depth: nested data, repeated work and limits",
  subtitle: "Recursive functions on nested data, divide and conquer, repeated work and the recursion limit",
  intro: "Module 6 introduced a function that calls itself, with a base case and a smaller problem. Recursion earns its place when the data or the problem is itself nested: a folder inside a folder, a list inside a list, a problem that splits into halves. This lesson shows those shapes, the trap of repeating the same work, and how to recognise when a loop is the better tool.",
  objectives: ["Use recursion to walk nested data", "Split a problem in half and combine the answers", "Spot repeated work and remove it with a stored result", "Handle the recursion limit and RecursionError", "Turn a recursive function into a loop when depth matters"],
  parts: [
    part("nested", "Recursion on nested data", 3,
      p("When data can contain more data of the same kind, a recursive function mirrors its shape. Handle the simple item directly, and for a nested one call yourself on it. This function flattens a list that has lists inside lists, to any depth."),
      code(`def flatten(items):
    flat = []
    for item in items:
        if isinstance(item, list):
            flat.extend(flatten(item))
        else:
            flat.append(item)
    return flat

print(flatten([1, [2, [3, 4]], 5]))`, "[1, 2, 3, 4, 5]", { filename: "flatten.py", note: "The base case is hidden in the loop: an item that is not a list is added directly, and an empty list does nothing." }),
      p("A loop alone would need to know the depth in advance. Recursion needs no such knowledge, which is why it suits folders, JSON documents and expressions with brackets."),
    ),
    part("divide", "Divide and conquer", 3,
      p("Another shape splits a problem into smaller pieces, solves them, and combines the answers. Working out a power is a neat example. Instead of multiplying n times, you work out half the power and square it."),
      code(`def power(base, exponent):
    if exponent == 0:
        return 1
    half = power(base, exponent // 2)
    if exponent % 2 == 0:
        return half * half
    return half * half * base

print(power(2, 10), power(3, 5))`, "1024 243", { filename: "power.py", note: "The exponent halves on every call, so power(2, 1000) needs only about ten calls, not a thousand." }),
      p("Because the problem halves each time, the depth is small even for huge inputs. That is the real strength of this shape, and it appears again in sorting and searching."),
    ),
    part("repeat", "Repeated work", 3,
      p("Recursion can quietly do the same job many times. The classic case is the Fibonacci numbers, where each number is the sum of the two before it. A direct translation calls itself twice, and the calls multiply."),
      code(`calls = 0

def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(20), calls)`, "6765 21891", { filename: "fib_slow.py", note: "Twenty-one thousand calls to find a number that could be found in twenty steps." }),
      p("The fix is to remember each answer the first time it is found. A dictionary that is passed along does it. This idea is called memoization, and Module 16 shows a ready-made tool for it."),
      code(`calls = 0

def fib(n, memo=None):
    global calls
    calls += 1
    if memo is None:
        memo = {}
    if n in memo:
        return memo[n]
    if n < 2:
        return n
    memo[n] = fib(n - 1, memo) + fib(n - 2, memo)
    return memo[n]

print(fib(20), calls)`, "6765 39", { filename: "fib_memo.py", note: "Each value is worked out once, and every repeat is a lookup. None is the default, as in Module 6, so a new dictionary is made for each top-level call." }),
    ),
    part("limit", "The limit, and turning it into a loop", 3,
      p("Every call uses a little memory, and CPython stops a runaway chain at a fixed depth. Running out raises RecursionError, which you can catch, though the real cure is to fix the base case, or to use a loop."),
      code(`import sys

def forever(n):
    return forever(n + 1)

print(sys.getrecursionlimit())
try:
    forever(0)
except RecursionError:
    print("too deep")`, `1000
too deep`, { filename: "limit.py", note: "The default limit is 1000, and the Python documentation says it exists to prevent a stack overflow from crashing the interpreter." }),
      p("When the depth depends on the data, such as counting down from a user’s number, a loop has no limit and costs less."),
      code(`def count_down(n):
    while n > 0:
        print(n)
        n -= 1
    print("go")

count_down(3)`, `3
2
1
go`, { filename: "loop_version.py" }),
      under("Two functions that call each other", p("Recursion can pass through two functions. is_even asks is_odd about the number one smaller, and the other way round. It is rare, but it is a good test of whether you understand that each call is a separate frame."), code(`def is_even(n):
    return True if n == 0 else is_odd(n - 1)

def is_odd(n):
    return False if n == 0 else is_even(n - 1)

print(is_even(10), is_odd(7))`, "True True", { filename: "mutual.py" })),
    ),
  ],
  mistakes: [
    t("No base case, or one that is never reached", "The chain never ends, and a RecursionError follows. Check that every call gets closer to the base case."),
    t("Repeating work", "Two recursive calls on overlapping inputs, as in naive Fibonacci, multiply quickly. Store results you will need again."),
    t("Raising the limit as a cure", "sys.setrecursionlimit can crash the interpreter if you set it too high. If you need great depth, use a loop."),
    t("Using a mutable default as memory", "def fib(n, memo={}) works but hides state between calls. Pass the dictionary along or use a tool made for it."),
    t("Recursing when a loop is plainer", "Counting, summing and walking a flat list are simpler as loops."),
  ],
  exercises: [
    ex("predict-depth", "predict", "How deep is it nested?", "What does this print?",
      `def depth(items):
    deepest = 1
    for item in items:
        if isinstance(item, list):
            deepest = max(deepest, 1 + depth(item))
    return deepest

print(depth([1, 2]), depth([1, [2, [3]]]))`, "1 3", ["Each level of nesting adds one."],
      `def depth(items):
    deepest = 1
    for item in items:
        if isinstance(item, list):
            deepest = max(deepest, 1 + depth(item))
    return deepest

print(depth([1, 2]), depth([1, [2, [3]]]))`, "A flat list has depth 1. Each list inside adds 1 to the depth of its own contents.", { filename: "e1.py" }),
    ex("predict-calls", "predict", "How many calls?", "What does this print? Think about how many calls each value of n makes.",
      `calls = 0

def countdown(n):
    global calls
    calls += 1
    if n > 0:
        countdown(n - 1)

countdown(4)
print(calls)`, "5", ["Count the calls for n = 4, 3, 2, 1, and 0."],
      `calls = 0

def countdown(n):
    global calls
    calls += 1
    if n > 0:
        countdown(n - 1)

countdown(4)
print(calls)`, "There is one call for each of 4, 3, 2, 1 and 0, which makes five. The call with n equal to 0 is the base case.", { filename: "e2.py" }),
    ex("fix-base-case", "fix", "The missing base case", "This function should sum a list, but it ends in a RecursionError or an IndexError. Add the base case so it prints 6.",
      `def total(numbers):
    return numbers[0] + total(numbers[1:])

print(total([1, 2, 3]))`, "6", ["What should total return for an empty list?", "Check for the empty list first."],
      `def total(numbers):
    if not numbers:
        return 0
    return numbers[0] + total(numbers[1:])

print(total([1, 2, 3]))`, "An empty list sums to 0, and that stops the recursion.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-power", "complete", "Halve the problem", "Replace the underscore so that the function halves the exponent, as in the lesson. It should print 1024.",
      `def power(base, exponent):
    if exponent == 0:
        return 1
    half = power(base, exponent _ 2)
    if exponent % 2 == 0:
        return half * half
    return half * half * base

print(power(2, 10))`, "1024", ["You need the operator that divides and discards the fraction."],
      `def power(base, exponent):
    if exponent == 0:
        return 1
    half = power(base, exponent // 2)
    if exponent % 2 == 0:
        return half * half
    return half * half * base

print(power(2, 10))`, "// is floor division, so exponent // 2 is a whole number that gets closer to 0.", { filename: "e4.py" }),
    ex("build-flatten-sum", "build", "Add up nested numbers", "Write nested_sum(items) that adds all the numbers in a list that may contain lists of any depth. nested_sum([1, [2, [3, 4]], 5]) is 15.",
      `def nested_sum(items):
    ...

print(nested_sum([1, [2, [3, 4]], 5]))`, "15", ["Add numbers directly, and for a list call the function on it."],
      `def nested_sum(items):
    """Return the sum of all numbers in a nested list."""
    total = 0
    for item in items:
        if isinstance(item, list):
            total += nested_sum(item)
        else:
            total += item
    return total

print(nested_sum([1, [2, [3, 4]], 5]))`, "The shape of the code follows the shape of the data: a number is added, and a list is summed in the same way.", { filename: "e5.py", starter: `def nested_sum(items):\n    """Return the sum of all numbers in a nested list."""\n    ...`, tests: `def test_nested(self):\n    self.assertEqual(ex.nested_sum([1, [2, [3, 4]], 5]), 15)\n\ndef test_flat(self):\n    self.assertEqual(ex.nested_sum([1, 2, 3]), 6)\n\ndef test_empty(self):\n    self.assertEqual(ex.nested_sum([]), 0)\n\ndef test_empty_inside(self):\n    self.assertEqual(ex.nested_sum([[], [1], [[2]]]), 3)` }),
    ex("challenge-palindrome", "challenge", "Recursion on text", "Write is_palindrome(text) recursively: a text is a palindrome if it is empty or has one character, or its first and last characters match and what lies between them is also a palindrome. Use slicing. is_palindrome(\"level\") is True.",
      `def is_palindrome(text):
    ...

print(is_palindrome("level"), is_palindrome("python"))`, "True False", ["The base case is a text of length 0 or 1.", "text[1:-1] is the text without its first and last characters."],
      `def is_palindrome(text):
    if len(text) < 2:
        return True
    if text[0] != text[-1]:
        return False
    return is_palindrome(text[1:-1])

print(is_palindrome("level"), is_palindrome("python"))`, "Each call removes two characters, so the problem gets smaller until it reaches the base case or a mismatch.", { filename: "e6.py", starter: `def is_palindrome(text):\n    """Return True if text reads the same backwards."""\n    ...`, tests: `def test_yes(self):\n    self.assertTrue(ex.is_palindrome("level"))\n\ndef test_even_length(self):\n    self.assertTrue(ex.is_palindrome("abba"))\n\ndef test_no(self):\n    self.assertFalse(ex.is_palindrome("python"))\n\ndef test_empty_and_single(self):\n    self.assertTrue(ex.is_palindrome(""))\n    self.assertTrue(ex.is_palindrome("x"))` }),
  ],
  takeaways: ["Recursion suits nested data and problems that split into smaller copies of themselves.", "Divide and conquer halves the problem, so the depth stays small.", "Calls that overlap, as in naive Fibonacci, repeat work. Store each answer the first time.", "CPython stops a runaway chain at a limit of 1000 and raises RecursionError.", "When depth depends on the data, or the structure is flat, a loop is simpler and has no limit."],
  next: { id: "m11-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "sys.setrecursionlimit", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sys.html#sys.setrecursionlimit", note: "What the limit is for, and why raising it is risky." }, { title: "RecursionError", author: "Python Software Foundation", url: "https://docs.python.org/3/library/exceptions.html#RecursionError", note: "The exception raised when the limit is exceeded." }],
});
