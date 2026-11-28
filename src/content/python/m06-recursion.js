// Module 6, Lesson 36: Functions that call themselves.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m06-recursion", n: 36, module: 6,
  title: "Functions that call themselves",
  subtitle: "Basic recursive functions",
  intro: "A recursive function is one that calls itself, each time on a smaller piece of the problem, until the piece is so small that the answer is obvious. It sounds circular, and it works because of that last step. Recursion is the natural way to handle things that contain smaller versions of themselves.",
  objectives: ["Write a recursive function with a base case and a recursive case", "Trace a recursive call by hand", "Explain what the recursion limit is, and what a RecursionError means", "Rewrite a simple recursion as a loop", "Decide when recursion is the right tool"],
  parts: [
    part("shape", "The two parts", 3,
      p("Every recursive function needs two things. The base case is the situation simple enough to answer directly, with no further call. The recursive case reduces the problem and calls the function again on the smaller version. If the problem never gets smaller, or the base case is missing, the calls never stop."),
      code(`def countdown(n):
    if n == 0:
        print("Go!")
    else:
        print(n)
        countdown(n - 1)

countdown(3)`, `3
2
1
Go!`, { filename: "countdown.py", note: "The base case is n == 0. Every other call prints, and then calls itself with a number one smaller." }),
      p("The classic example is the factorial: 5! is 5 × 4 × 3 × 2 × 1. Notice that 5! is 5 times 4!, and 0! is 1 by definition. That is a recursive definition, and the code is just a copy of it."),
      code(`def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)

print(factorial(5))
print(factorial(0))`, `120
1`, { filename: "factorial.py" }),
    ),
    part("trace", "Tracing a call", 3,
      p("Each call gets its own local variables, as Lesson 34 showed, so the calls do not disturb each other. Python keeps them on a stack: it starts a new call on top, and when the top call returns, it goes back to the one below, which was waiting."),
      code(`factorial(3)
= 3 * factorial(2)
= 3 * (2 * factorial(1))
= 3 * (2 * (1 * factorial(0)))
= 3 * (2 * (1 * 1))
= 6`, undefined, { lang: "text", verify: false, reason: "A diagram of the calls, not a program.", note: "The calls go down until the base case answers, and the answers then come back up and are multiplied." }),
      code(`def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(4))`, "10", { filename: "total.py", note: "total(4) is 4 + 3 + 2 + 1 + 0." }),
    ),
    part("limit", "Limits and loops", 3,
      p("Every pending call uses a little memory, so Python limits how deep the stack may go. The default is 1000 calls, and going beyond it raises a RecursionError. A missing base case reaches it quickly."),
      code(`import sys
print(sys.getrecursionlimit())`, "1000", { filename: "limit.py", note: "You can raise the limit with sys.setrecursionlimit, but a deep recursion is usually a sign that a loop is the better tool." }),
      p("Anything done with simple recursion can be done with a loop, often more cheaply. The loop version of the factorial keeps one running total."),
      code(`def factorial(n):
    result = 1
    for k in range(2, n + 1):
        result *= k
    return result

print(factorial(5))`, "120", { filename: "loop.py" }),
      ul(t("Use recursion", "for problems that are naturally nested, such as folders inside folders, a tree of choices, or a mathematical definition that is itself recursive."), t("Use a loop", "for simple counting and repeated steps, where the depth could be large and a loop is clearer and cheaper.")),
      under("Python does not remove the cost of deep recursion", p("Some languages turn a certain kind of recursion into a loop automatically. CPython does not, by design, so every level costs a stack frame, and the limit is real. Module 22 shows what a frame holds. Later, Module 16 shows lru_cache, which makes recursive functions such as Fibonacci fast by remembering answers.")),
    ),
  ],
  mistakes: [
    t("No base case", "The function calls itself forever, until a RecursionError."),
    t("A recursive case that does not get smaller", "f(n) calling f(n) never ends."),
    t("Forgetting to return the recursive result", "n * factorial(n - 1) must be returned, or the answer is lost."),
    t("Using recursion for a simple loop", "It is slower, and the depth is limited."),
    t("Expecting it to be fast for everything", "A naive Fibonacci recomputes the same values many times."),
  ],
  exercises: [
    ex("predict-recursion", "predict", "Trace it", "What does this print?",
      `def f(n):
    if n <= 1:
        return n
    return n + f(n - 2)

print(f(5))`, "9", ["f(5) = 5 + f(3), and f(3) = 3 + f(1)."],
      `def f(n):
    if n <= 1:
        return n
    return n + f(n - 2)

print(f(5))`, "f(1) is 1, so f(3) is 3 + 1 = 4, and f(5) is 5 + 4 = 9.", { filename: "e1.py" }),
    ex("predict-order", "predict", "Print before or after?", "What does this print?",
      `def show(n):
    if n == 0:
        return
    show(n - 1)
    print(n)

show(3)`, `1
2
3`, ["The print happens after the recursive call returns."],
      `def show(n):
    if n == 0:
        return
    show(n - 1)
    print(n)

show(3)`, "show(3) first waits for show(2), which waits for show(1). The prints happen as the calls return, so the order is 1, 2, 3.", { filename: "e2.py" }),
    ex("fix-base", "fix", "A recursion that never stops", "This stops with a RecursionError. Add the missing base case so that it prints 6.",
      `def total(n):
    return n + total(n - 1)

print(total(3))`, "6", ["What should total(0) be?", "Return it before the recursive line."],
      `def total(n):
    if n == 0:
        return 0
    return n + total(n - 1)

print(total(3))`, "The base case stops the calls and gives the sum its starting value.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-power", "complete", "Power by recursion", "Replace the underscores so that the function returns base to the power of exponent, for example 2 to the power of 5.",
      `def power(base, exponent):
    if exponent == 0:
        return ___
    return base * power(base, exponent - ___)

print(power(2, 5))`, "32", ["Anything to the power of 0 is 1.", "Each call reduces the exponent by 1."],
      `def power(base, exponent):
    if exponent == 0:
        return 1
    return base * power(base, exponent - 1)

print(power(2, 5))`, "power(2, 5) is 2 * power(2, 4), and so on down to power(2, 0), which is 1.", { filename: "e4.py" }),
    ex("build-digits", "build", "Add the digits", "Write sum_digits(n) that returns the sum of the digits of a positive whole number, using recursion: the last digit is n % 10 and the rest is n // 10. For 1234 it should return 10. Check it with the pack’s tests.",
      `def sum_digits(n):
    ...

print(sum_digits(1234))`, "10", ["The base case is a single digit, or n == 0.", "Add the last digit to the sum of the rest."],
      `def sum_digits(n):
    """Return the sum of the digits of n."""
    if n == 0:
        return 0
    return n % 10 + sum_digits(n // 10)

print(sum_digits(1234))`, "Each call removes the last digit and adds it. When nothing is left, n is 0 and the recursion stops.", { filename: "e5.py", starter: `def sum_digits(n):\n    """Return the sum of the digits of n."""\n    ...`, tests: `def test_four_digits(self):\n    self.assertEqual(ex.sum_digits(1234), 10)\n\ndef test_single_digit(self):\n    self.assertEqual(ex.sum_digits(7), 7)\n\ndef test_zero(self):\n    self.assertEqual(ex.sum_digits(0), 0)\n\ndef test_repeated(self):\n    self.assertEqual(ex.sum_digits(9999), 36)` }),
    ex("challenge-reverse", "challenge", "Reverse text recursively", "Write reverse(text) that returns the text reversed, using recursion (not slicing): the reverse of a longer text is the reverse of everything after the first letter, followed by that letter. Check it with the pack’s tests.",
      `def reverse(text):
    ...

print(reverse("python"))`, "nohtyp", ["The base case is the empty string.", "reverse(text[1:]) + text[0]"],
      `def reverse(text):
    """Return the text reversed."""
    if text == "":
        return ""
    return reverse(text[1:]) + text[0]

print(reverse("python"))`, "Each call hands the tail of the text to the next call and puts the first letter at the end. The empty text ends it.", { filename: "e6.py", starter: `def reverse(text):\n    """Return the text reversed."""\n    ...`, tests: `def test_word(self):\n    self.assertEqual(ex.reverse("python"), "nohtyp")\n\ndef test_empty(self):\n    self.assertEqual(ex.reverse(""), "")\n\ndef test_one_letter(self):\n    self.assertEqual(ex.reverse("a"), "a")\n\ndef test_palindrome(self):\n    self.assertEqual(ex.reverse("level"), "level")` }),
  ],
  takeaways: ["A recursive function has a base case that answers directly and a recursive case that calls itself on a smaller problem.", "Each call has its own local variables, and the calls wait on a stack until the ones above them return.", "CPython limits recursion, to 1000 calls by default, and raises RecursionError beyond it.", "Simple recursion can be written as a loop. Use recursion for naturally nested problems.", "Always check the base case and that the problem gets smaller."],
  next: { id: "m06-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real case, and build a small program." },
  references: [{ title: "Python tutorial: defining functions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions", note: "Functions that call themselves." }, { title: "sys.getrecursionlimit", author: "Python Software Foundation", url: "https://docs.python.org/3/library/sys.html#sys.getrecursionlimit", note: "The recursion limit." }],
});
