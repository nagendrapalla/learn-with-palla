// Module 13, Lesson 72: Comprehensions.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m13-comprehensions", n: 72, module: 13,
  title: "Comprehensions: building collections in one expression",
  subtitle: "List, dictionary and set comprehensions, conditions, nesting and when to stop",
  intro: "A great many loops in real programs do one job: take some values, perhaps filter them, change each one, and collect the results. Python has a compact form for that job, called a comprehension, and it is one of the most recognisable features of the language. This lesson shows the three kinds, how conditions and nesting work, and the honest limits of the style.",
  objectives: ["Write list, dictionary and set comprehensions", "Add a filter and a conditional expression to a comprehension", "Read and write a comprehension with two for clauses", "Convert between a loop and a comprehension", "Decide when a plain loop is the better choice"],
  parts: [
    part("list", "List comprehensions", 3,
      p("A list comprehension is a loop written inside square brackets, with the value to collect first. Read it as: this expression, for each item in that sequence."),
      code(`squares = [n * n for n in range(6)]
print(squares)

squares_by_loop = []
for n in range(6):
    squares_by_loop.append(n * n)
print(squares == squares_by_loop)`, `[0, 1, 4, 9, 16, 25]
True`, { filename: "list_comp.py", note: "The loop below does the same job in four lines. The comprehension says it in one, and makes clear that the result is a new list." }),
      p("Add an if at the end to keep only some items. This filter runs before the expression, so a rejected item is never collected."),
      code(`evens = [n for n in range(10) if n % 2 == 0]
print(evens)

words = ["apple", "Fig", "banana", "Kiwi"]
print([word.lower() for word in words if len(word) > 3])`, `[0, 2, 4, 6, 8]
['apple', 'banana', 'kiwi']`, { filename: "filter.py" }),
      p("To choose between two values for each item, put a conditional expression at the front, before the for. It always gives something, so there is an else."),
      code(`labels = ["even" if n % 2 == 0 else "odd" for n in range(4)]
print(labels)`, "['even', 'odd', 'even', 'odd']", { filename: "choose.py", note: "The filter if goes after the for and removes items. The conditional expression goes before the for and changes them." }),
    ),
    part("dict-set", "Dictionary and set comprehensions", 3,
      p("Curly brackets make the other two kinds. With a key and a value separated by a colon you get a dictionary, and with a single expression you get a set."),
      code(`words = ["apple", "fig", "banana"]

lengths = {word: len(word) for word in words}
print(lengths)

inverted = {length: word for word, length in lengths.items()}
print(inverted)

remainders = {n % 3 for n in range(10)}
print(remainders)`, `{'apple': 5, 'fig': 3, 'banana': 6}
{5: 'apple', 3: 'fig', 6: 'banana'}
{0, 1, 2}`, { filename: "dict_set.py", note: "A set comprehension removes duplicates, so ten numbers produce just three remainders. If two keys come out the same in a dictionary comprehension, the later one wins." }),
    ),
    part("nested", "Two for clauses", 3,
      p("A comprehension can have more than one for. They are read in the same order as the nested loops they replace, outer first."),
      code(`matrix = [[1, 2, 3], [4, 5, 6]]

flat = [value for row in matrix for value in row]
print(flat)

transposed = [[row[i] for row in matrix] for i in range(3)]
print(transposed)`, `[1, 2, 3, 4, 5, 6]
[[1, 4], [2, 5], [3, 6]]`, { filename: "nested.py", note: "The first one flattens a grid. The second puts one comprehension inside another, to build a new row for each column." }),
      table(["In the comprehension"], ["for row in matrix:", "first for in the comprehension"], ["    for value in row:", "second for in the comprehension"], ["        result.append(value)", "the expression at the front"]),
    ),
    part("scope", "A comprehension keeps its variable to itself", 2,
      p("The loop variable of a comprehension lives only inside it. It does not leak into the surrounding code, as a for loop’s variable does."),
      code(`squares = [n * n for n in range(3)]

try:
    print(n)
except NameError:
    print("n is not defined here")`, "n is not defined here", { filename: "scope.py" }),
    ),
    part("limits", "When not to use one", 3,
      p("A comprehension earns its place when it is short and builds a collection. Use a plain loop when the body does something else, such as printing or changing a variable, when you need several statements, or when the line grows hard to read."),
      code(`# Too much for one line
result = [y for x in range(5) if x % 2 == 0 for y in range(x) if y > 0]
print(result)`, "[1, 1, 2, 3]", { filename: "too_much.py", note: "It works, but few readers could say what it does without running it. Two plain loops would be clearer." }),
      p("If you only need to loop over the results, and not keep them, round brackets give a generator expression, which produces one value at a time and builds no list. sum(n * n for n in range(4)) is 14, and the next module explains why this matters."),
    ),
  ],
  mistakes: [
    t("Using a comprehension for its side effects", "[print(n) for n in items] builds a useless list of None. Use a for loop to act, and a comprehension to build."),
    t("Putting the filter in the wrong place", "if at the end filters. A conditional expression with else goes in front."),
    t("Writing too much in one line", "Two for clauses and a condition are the practical limit. After that, use loops."),
    t("Expecting the order of two fors to be reversed", "They read in the same order as the nested loops, outer first."),
    t("Expecting a set comprehension to keep order", "A set has no order, and it keeps one of each value."),
  ],
  exercises: [
    ex("predict-filter", "predict", "What is kept?", "What does this print?",
      `values = [3, 8, 1, 9, 4]
print([v * 10 for v in values if v > 3])`, "[80, 90, 40]", ["The filter runs first, and then the expression."],
      `values = [3, 8, 1, 9, 4]
print([v * 10 for v in values if v > 3])`, "8, 9 and 4 pass the filter, and each is multiplied by 10.", { filename: "e1.py" }),
    ex("predict-dict", "predict", "Who wins a repeated key?", "What does this print?",
      `words = ["cat", "dog", "ox", "fox"]
print({len(word): word for word in words})`, "{3: 'fox', 2: 'ox'}", ["Two words have length 3, and the later one replaces the earlier.", "The key 3 was added first."],
      `words = ["cat", "dog", "ox", "fox"]
print({len(word): word for word in words})`, "The key 3 appears for cat, dog and fox, and the last one, fox, wins. The key 3 keeps the position of its first insertion, ahead of 2.", { filename: "e2.py" }),
    ex("fix-condition", "fix", "Odd and even labels", "This should print ['odd', 'even', 'odd'] but it raises a SyntaxError. Fix the comprehension.",
      `print(["even" for n in [1, 2, 3] if n % 2 == 0 else "odd"])`, "['odd', 'even', 'odd']", ["A choice between two values goes in front of the for.", "Move the whole conditional expression to the start."],
      `print(["even" if n % 2 == 0 else "odd" for n in [1, 2, 3]])`, "if ... else is an expression and goes first. A trailing if is a filter, and cannot have an else.", { filename: "e3.py", verify: false, reason: "The starting code is a SyntaxError on purpose." }),
    ex("complete-nested", "complete", "Flatten with two fors", "Replace the underscores so that the comprehension flattens the list. It should print [1, 2, 3, 4].",
      `pairs = [[1, 2], [3, 4]]
print([x for pair in pairs for ___ in pair])`, "[1, 2, 3, 4]", ["The second for names the variable that the expression x collects."],
      `pairs = [[1, 2], [3, 4]]
print([x for pair in pairs for x in pair])`, "The outer for takes each pair, and the inner for takes each value in it.", { filename: "e4.py" }),
    ex("build-initials", "build", "Initials", "Write initials(names) that returns the list of first letters, in capitals, of those names that are not empty. initials([\"asha\", \"\", \"ravi\"]) is ['A', 'R'].",
      `def initials(names):
    ...

print(initials(["asha", "", "ravi"]))`, "['A', 'R']", ["Filter with if name, since an empty string is false.", "name[0].upper() is the first letter in capitals."],
      `def initials(names):
    """Return the capital first letter of each non-empty name."""
    return [name[0].upper() for name in names if name]

print(initials(["asha", "", "ravi"]))`, "The filter drops the empty string before name[0] could fail on it.", { filename: "e5.py", starter: `def initials(names):\n    """Return the capital first letter of each non-empty name."""\n    ...`, tests: `def test_basic(self):\n    self.assertEqual(ex.initials(["asha", "", "ravi"]), ["A", "R"])\n\ndef test_empty_list(self):\n    self.assertEqual(ex.initials([]), [])\n\ndef test_capital_input(self):\n    self.assertEqual(ex.initials(["Mei"]), ["M"])` }),
    ex("challenge-index", "challenge", "Index the words by length", "Write group_by_length(words) that returns a dictionary mapping each length to a sorted list of the words of that length, using a dictionary comprehension that has a list comprehension inside. group_by_length([\"bee\", \"ant\", \"fox\", \"emu\"]) is {3: ['ant', 'bee', 'emu', 'fox']}.",
      `def group_by_length(words):
    ...

print(group_by_length(["bee", "ant", "fox", "emu", "okapi"]))`, "{3: ['ant', 'bee', 'emu', 'fox'], 5: ['okapi']}", ["Get the set of lengths first.", "For each length, make a list of the words of that length and sort it."],
      `def group_by_length(words):
    """Return {length: sorted words of that length}."""
    return {n: sorted(w for w in words if len(w) == n) for n in sorted({len(w) for w in words})}

print(group_by_length(["bee", "ant", "fox", "emu", "okapi"]))`, "A set comprehension finds the lengths, and a dictionary comprehension uses a nested expression to collect the words for each. A loop that fills a dictionary is just as correct, and may be easier to read.", { filename: "e6.py", starter: `def group_by_length(words):\n    """Return {length: sorted words of that length}."""\n    ...`, tests: `def test_groups(self):\n    self.assertEqual(ex.group_by_length(["bee", "ant", "fox", "emu", "okapi"]), {3: ["ant", "bee", "emu", "fox"], 5: ["okapi"]})\n\ndef test_empty(self):\n    self.assertEqual(ex.group_by_length([]), {})\n\ndef test_order_of_keys(self):\n    self.assertEqual(list(ex.group_by_length(["aaa", "b"])), [1, 3])` }),
  ],
  takeaways: ["[expression for item in iterable if condition] builds a list. Curly brackets with a key and a value build a dictionary, and without them a set.", "A trailing if filters. A conditional expression with else goes in front and changes values.", "Several for clauses read in the order of the nested loops they replace.", "The loop variable of a comprehension does not leak out of it.", "Use a loop when the body acts instead of builds, or when the line is no longer easy to read."],
  next: { id: "m13-unpacking", connection: "You can build collections in one line. Next you take them apart just as neatly, with unpacking." },
  references: [{ title: "Python tutorial: list comprehensions", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions", note: "List comprehensions and nested ones." }, { title: "Displays for lists, sets and dictionaries", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#displays-for-lists-sets-and-dictionaries", note: "The exact rules for comprehensions." }],
});
