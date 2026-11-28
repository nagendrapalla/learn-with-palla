// Module 6, Lesson 35: Small functions, ready-made functions and documenting your own.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m06-lambdas-builtins", n: 35, module: 6,
  title: "Small functions, ready-made functions and documenting your own",
  subtitle: "Lambda functions, built-in functions and function documentation",
  intro: "Three things round off the basics of functions: a short way to write a tiny one on the spot, the large set of functions Python already gives you, and the habit of documenting your own so that others, and you, can use them.",
  objectives: ["Write a lambda, and say what it can and cannot do", "Use a lambda as a sort or max key", "Use the most helpful built-in functions", "Write a docstring, and read one with help() and __doc__", "Decide between a lambda and a def"],
  parts: [
    part("lambda", "Lambda functions", 3,
      p("A lambda is a small anonymous function, written in one expression: lambda parameters: expression. It returns the value of that expression, with no return keyword, and it has no name unless you give it one."),
      code(`square = lambda n: n * n
add = lambda a, b: a + b
print(square(6), add(2, 3))`, "36 5", { filename: "lambda.py", note: "Assigning a lambda to a name like this works, but PEP 8 prefers def for a function you will name and reuse." }),
      p("The real use of a lambda is as a short function handed to another one, where naming it would be a nuisance. Sorting is the classic case: key says what to sort by."),
      code(`words = ["pear", "fig", "banana", "kiwi"]
print(sorted(words, key=lambda w: w[-1]))
print(max(words, key=lambda w: len(w)))
pairs = [("a", 3), ("b", 1), ("c", 2)]
print(sorted(pairs, key=lambda p: p[1]))`, `['banana', 'fig', 'kiwi', 'pear']
banana
[('b', 1), ('c', 2), ('a', 3)]`, { filename: "key.py", note: "The first line sorts by the last letter. The last sorts the pairs by their second item." }),
      ul(t("A lambda can do", "anything one expression can: arithmetic, a conditional expression, a method call."), t("A lambda cannot", "contain statements: no assignment, no loops, no if block, no return."), t("Use a lambda", "when the function is tiny and used once, as a key or a callback. Otherwise, def is clearer, can be documented and gives better error messages.")),
    ),
    part("builtins", "Built-in functions", 4,
      p("Python comes with about seventy built-in functions that need no import. You have used several already. These are worth knowing, because each one replaces a loop you would otherwise write."),
      table(["Does", "Example", "Result"],
        ["sum", "Add up the items", "sum([1, 2, 3])", "6"], ["min, max", "Smallest and largest", "max([4, 9, 2])", "9"], ["abs", "Absolute value", "abs(-7)", "7"], ["round", "Round to digits", "round(2.675, 2)", "2.67"], ["sorted", "Sorted copy", "sorted(\"cab\")", "['a', 'b', 'c']"], ["any, all", "Is any / every item true?", "all([True, False])", "False"], ["zip", "Pair up items", "list(zip(\"ab\", [1, 2]))", "[('a', 1), ('b', 2)]"], ["divmod", "Quotient and remainder", "divmod(17, 5)", "(3, 2)"]),
      code(`scores = [72, 88, 95]
print(sum(scores), min(scores), max(scores))
print(any(s > 90 for s in scores), all(s > 80 for s in scores))
names = ["Asha", "Ravi", "Mei"]
for name, score in zip(names, scores):
    print(name, score)`, `255 72 95
True False
Asha 72
Ravi 88
Mei 95`, { filename: "builtins.py", note: "zip walks several sequences together and stops at the shortest. any and all accept a comprehension-like expression without brackets." }),
      p("You do not need to memorise them. When you catch yourself writing a loop to add, count, find the biggest or check every item, look for a built-in first. dir() lists the names in a scope and help(name) explains one."),
      under("round() and floats", p("round(2.675, 2) gives 2.67, not 2.68, because 2.675 cannot be stored exactly as a float. It is slightly below 2.675. For decimal rounding that must follow business rules, the decimal module from Lesson 8 is the tool.")),
    ),
    part("docs", "Documenting a function", 3,
      p("A docstring is a string written as the first statement of a function. It says what the function does, and Python keeps it, so help() and editors can show it. PEP 257 recommends triple double quotes, and a first line that is a short command: “Return the area.”"),
      code(`def area(width, height):
    """Return the area of a rectangle.

    Both sizes must be in the same unit.
    """
    return width * height

print(area.__doc__.splitlines()[0])
print(area(4, 3))`, `Return the area of a rectangle.
12`, { filename: "docstring.py", note: "__doc__ holds the text. help(area) prints it with the signature." }),
      repl(`>>> help(area)
Help on function area in module __main__:

area(width, height)
    Return the area of a rectangle.
...`, { verify: false, reason: "The help text depends on the module name." }),
      p("A good docstring says what the function does, what its parameters mean when that is not obvious, and what it returns. Keep it true: an out-of-date docstring is worse than none. Type hints, which add the expected types to a signature, arrive in Module 11."),
    ),
  ],
  mistakes: [
    t("Putting statements in a lambda", "A lambda is one expression. Use def for anything longer."),
    t("Writing a loop where a built-in exists", "sum, min, max, any, all and sorted do the work, and say what you mean."),
    t("Docstrings that repeat the name", "\"Calculate area\" for calculate_area adds nothing. Say what, in what units, and what comes back."),
    t("A docstring that is not the first statement", "Then it is just a string that is thrown away."),
    t("Assuming round always rounds halves up", "2.5 rounds to 2, and 3.5 to 4, because Python rounds halves to the even number."),
  ],
  exercises: [
    ex("predict-lambda", "predict", "A lambda as a key", "What does this print?",
      `words = ["bb", "a", "ccc"]
print(sorted(words, key=lambda w: -len(w)))`, "['ccc', 'bb', 'a']", ["The key is the negative length."],
      `words = ["bb", "a", "ccc"]
print(sorted(words, key=lambda w: -len(w)))`, "Negating the length makes the longest words sort first.", { filename: "e1.py" }),
    ex("predict-builtin", "predict", "Several built-ins", "What does this print?",
      `nums = [3, -1, 4]
print(sum(nums), max(nums), min(nums), abs(min(nums)))`, "6 4 -1 1", ["abs is applied to the smallest number."],
      `nums = [3, -1, 4]
print(sum(nums), max(nums), min(nums), abs(min(nums)))`, "The sum is 6, the largest is 4 and the smallest is -1, whose absolute value is 1.", { filename: "e2.py" }),
    ex("fix-lambda", "fix", "A lambda with a statement", "This is a SyntaxError, because a lambda cannot contain a return. Fix it so that it prints 25.",
      `square = lambda n: return n * n
print(square(5))`, "25", ["A lambda’s value is its expression."],
      `square = lambda n: n * n
print(square(5))`, "The expression after the colon is the return value.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-doc", "complete", "Write the docstring", "Replace the underscores with a short docstring so that the program prints it.",
      `def shout(text):
    """___"""
    return text.upper() + "!"

print(shout.__doc__)`, "Return the text in capitals.", ["Use the text Return the text in capitals. as your answer."],
      `def shout(text):
    """Return the text in capitals."""
    return text.upper() + "!"

print(shout.__doc__)`, "Python stores the string in __doc__, where help() and editors can find it.", { filename: "e4.py" }),
    ex("build-longest", "build", "The longest word", "Write longest(words) that returns the longest word in a list, using max with a key. Check it with the pack’s tests.",
      `def longest(words):
    ...

print(longest(["fig", "banana", "kiwi"]))`, "banana", ["max accepts key=len."],
      `def longest(words):
    """Return the longest word in the list."""
    return max(words, key=len)

print(longest(["fig", "banana", "kiwi"]))`, "max(words, key=len) compares the words by their length and returns the one that is longest.", { filename: "e5.py", starter: `def longest(words):\n    """Return the longest word in the list."""\n    ...`, tests: `def test_longest(self):\n    self.assertEqual(ex.longest(["fig", "banana", "kiwi"]), "banana")\n\ndef test_single_word(self):\n    self.assertEqual(ex.longest(["only"]), "only")\n\ndef test_first_of_equal_length(self):\n    self.assertEqual(ex.longest(["ab", "cd"]), "ab")` }),
    ex("challenge-sortby", "challenge", "Sort the students", "Given students = [(\"Asha\", 82), (\"Ravi\", 95), (\"Mei\", 88)], print the names ordered from the highest score to the lowest as a list, using sorted with a lambda key. It should print ['Ravi', 'Mei', 'Asha'].",
      `students = [("Asha", 82), ("Ravi", 95), ("Mei", 88)]
# sort by score, then take the names`, "['Ravi', 'Mei', 'Asha']", ["Sort the pairs by their second item, with reverse=True.", "A comprehension can take the first item of each pair."],
      `students = [("Asha", 82), ("Ravi", 95), ("Mei", 88)]
ranked = sorted(students, key=lambda s: s[1], reverse=True)
print([name for name, score in ranked])`, "The lambda picks the score out of each pair, and the comprehension keeps only the names.", { filename: "e6.py" }),
  ],
  takeaways: ["lambda arguments: expression is a one-expression anonymous function. It is useful as a key or a short callback.", "A lambda cannot hold statements. Use def when it grows.", "sum, min, max, abs, round, sorted, any, all, zip and divmod replace many loops.", "A docstring is the first statement of a function. It becomes __doc__ and shows in help().", "Write a first line that says what the function returns, and keep it true."],
  next: { id: "m06-recursion", connection: "You can write, call and document functions. The last idea of the module is a function that calls itself." },
  references: [{ title: "Built-in functions", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functions.html", note: "The complete list." }, { title: "PEP 257: Docstring Conventions", author: "David Goodger and Guido van Rossum", url: "https://peps.python.org/pep-0257/", note: "How to write docstrings." }],
});
