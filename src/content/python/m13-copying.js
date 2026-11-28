// Module 13, Lesson 74: References, shallow copies and deep copies.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m13-copying", n: 74, module: 13,
  title: "References and copies: shallow and deep",
  subtitle: "Mutable object references, shallow copy, deep copy and the copy module",
  intro: "In Module 2 you saw that two names can refer to one object. That fact becomes important the moment your data is nested, as a list of lists or a dictionary of lists, because copying the outer collection does not copy what is inside it. This lesson shows exactly what a copy does, how to get a fully independent one, and the classic trap of the repeated row.",
  objectives: ["Explain why an assignment does not copy a mutable object", "Make a shallow copy in several ways, and say what it shares", "Make a deep copy with copy.deepcopy", "Predict which changes show through a copy", "Avoid the repeated-row trap with [[0] * 3] * 3"],
  parts: [
    part("alias", "Assignment shares the object", 2,
      p("An assignment never copies a list, a dictionary or a set. It gives the same object another name, so a change made through one name is seen through the other."),
      code(`original = [1, 2, 3]
alias = original
alias.append(4)
print(original, alias is original)`, "[1, 2, 3, 4] True", { filename: "alias.py" }),
    ),
    part("shallow", "A shallow copy", 4,
      p("To get a separate list, copy it. list(x), x.copy(), x[:] and copy.copy(x) all make a new outer list. The new list holds the same items as the old one, which makes the copy shallow. For items that cannot change, such as numbers and strings, that is exactly what you want. For items that can change, it is a trap."),
      code(`original = [[1, 2], [3]]
shallow = original.copy()

shallow.append([4])
print(original)
print(shallow)

shallow[0].append(99)
print(original)
print(shallow[0] is original[0])`, `[[1, 2], [3]]
[[1, 2], [3], [4]]
[[1, 2, 99], [3]]
True`, { filename: "shallow.py", note: "Appending to the outer copy did not touch the original. Changing an inner list did, because both outer lists hold the very same inner lists." }),
      p("Dictionaries and sets work the same way, with d.copy(), dict(d) and s.copy(). A shallow copy of a collection of numbers or strings is already independent, because those cannot be changed in place."),
    ),
    part("deep", "A deep copy", 3,
      p("copy.deepcopy copies the collection and everything inside it, level after level, so that nothing is shared. It is slower and uses more memory, so use it only when you need full independence."),
      code(`import copy

original = [[1, 2], [3]]
deep = copy.deepcopy(original)

deep[0].append(99)
print(original)
print(deep)
print(deep[0] is original[0])`, `[[1, 2], [3]]
[[1, 2, 99], [3]]
False`, { filename: "deep.py" }),
      p("deepcopy also copes with a structure that contains itself, which a naive recursive copy would follow forever. It remembers what it has already copied."),
      code(`import copy

loop = []
loop.append(loop)
clone = copy.deepcopy(loop)
print(clone[0] is clone, clone is loop)`, "True False", { filename: "cycle.py" }),
      under("Customising a copy", p("A class can control how its objects are copied by defining __copy__ and __deepcopy__. The standard library uses this for some of its own types. Most classes need nothing special, because copy copies an object’s attributes by default.")),
    ),
    part("trap", "The repeated row", 3,
      p("The most common version of this bug is building a grid by repeating a row. The * operator repeats a reference, and does not copy it, so every row is the same list."),
      code(`grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)

good = [[0] * 3 for _ in range(3)]
good[0][0] = 1
print(good)`, `[[1, 0, 0], [1, 0, 0], [1, 0, 0]]
[[1, 0, 0], [0, 0, 0], [0, 0, 0]]`, { filename: "trap.py", note: "The comprehension runs [0] * 3 afresh for each row, so each row is its own list. For the inner row [0] * 3 is fine, because the items are numbers that cannot change." }),
      p("The same care applies to a function that receives a list. If it changes the list in place, the caller’s list changes. When you do not want that, copy first, and say in the docstring which behaviour you chose."),
    ),
  ],
  mistakes: [
    t("Thinking assignment copies", "b = a gives one object two names. Use a copy method when you want two objects."),
    t("A shallow copy of nested data", "The inner objects are shared. Use copy.deepcopy, or copy each level you change."),
    t("Using deepcopy everywhere", "It is slow and often unneeded. A shallow copy of immutable items is enough."),
    t("[[0] * 3] * 3", "Every row is the same list. Build the rows with a comprehension."),
    t("Changing the list you were passed", "A function that sorts or appends to its argument changes the caller’s data. Make a copy, or use sorted() and other functions that return new lists."),
  ],
  exercises: [
    ex("predict-shallow", "predict", "Which changes show through?", "What does this print?",
      `a = [[1], [2]]
b = a.copy()
b[0].append(5)
b.append([3])
print(a)
print(b)`, `[[1, 5], [2]]
[[1, 5], [2], [3]]`, ["The inner list is shared. The outer list is separate."],
      `a = [[1], [2]]
b = a.copy()
b[0].append(5)
b.append([3])
print(a)
print(b)`, "The append to the inner list showed in both, because both outer lists hold that list. The new outer item only went into b.", { filename: "e1.py" }),
    ex("predict-grid", "predict", "The repeated rows", "What does this print?",
      `rows = [[0, 0]] * 2
rows[1][1] = 7
print(rows)`, "[[0, 7], [0, 7]]", ["How many different lists are there?"],
      `rows = [[0, 0]] * 2
rows[1][1] = 7
print(rows)`, "There is only one inner list, shown twice, so the change shows in both places.", { filename: "e2.py" }),
    ex("fix-grid", "fix", "Independent rows", "Changing one cell changes the whole column. Fix the grid so that it prints [[5, 0], [0, 0]].",
      `grid = [[0, 0]] * 2
grid[0][0] = 5
print(grid)`, "[[5, 0], [0, 0]]", ["Build each row separately.", "A comprehension with an unused loop variable does it."],
      `grid = [[0, 0] for _ in range(2)]
grid[0][0] = 5
print(grid)`, "The comprehension makes a new inner list on every pass, so the rows are independent.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-deepcopy", "complete", "A fully independent copy", "Replace the underscores so that changing the copy leaves the original alone. It should print [[1], [2]].",
      `import copy

original = [[1], [2]]
clone = copy.___(original)
clone[0].append(9)
print(original)`, "[[1], [2]]", ["A copy of the copy’s insides, and their insides, is a deep one."],
      `import copy

original = [[1], [2]]
clone = copy.deepcopy(original)
clone[0].append(9)
print(original)`, "deepcopy copies the inner lists too, so the append happens only to the clone.", { filename: "e4.py" }),
    ex("build-safe-sort", "build", "Sort without changing the argument", "Write sorted_copy(items) that returns a new list of the items in ascending order, leaving the list that was passed in unchanged. Use .copy() and .sort(), not sorted().",
      `def sorted_copy(items):
    ...

data = [3, 1, 2]
print(sorted_copy(data), data)`, "[1, 2, 3] [3, 1, 2]", ["Copy first, then call sort on the copy.", "sort changes a list in place and returns None."],
      `def sorted_copy(items):
    """Return a sorted copy and leave items unchanged."""
    result = items.copy()
    result.sort()
    return result

data = [3, 1, 2]
print(sorted_copy(data), data)`, "The copy is sorted in place, and the caller’s list is untouched. The built-in sorted does the same in one step.", { filename: "e5.py", starter: `def sorted_copy(items):\n    """Return a sorted copy and leave items unchanged."""\n    ...`, tests: `def test_sorted(self):\n    self.assertEqual(ex.sorted_copy([3, 1, 2]), [1, 2, 3])\n\ndef test_argument_unchanged(self):\n    data = [3, 1, 2]\n    ex.sorted_copy(data)\n    self.assertEqual(data, [3, 1, 2])\n\ndef test_returns_new_object(self):\n    data = [1]\n    self.assertIsNot(ex.sorted_copy(data), data)` }),
    ex("challenge-settings", "challenge", "Safe defaults for every user", "A program keeps a nested default settings dictionary. Write settings_for(overrides) that returns a new dictionary: a deep copy of DEFAULTS with the top-level keys in overrides replaced. Changing the result must never change DEFAULTS. settings_for({\"theme\": \"dark\"}) must have theme dark and keep the list of tools of DEFAULTS.",
      `DEFAULTS = {"theme": "light", "tools": ["pen", "ruler"]}

def settings_for(overrides):
    ...

mine = settings_for({"theme": "dark"})
mine["tools"].append("eraser")
print(mine["theme"], mine["tools"], DEFAULTS["tools"])`, "dark ['pen', 'ruler', 'eraser'] ['pen', 'ruler']", ["Copy the defaults deeply first, then update the copy.", "update replaces the top-level keys."],
      `import copy

DEFAULTS = {"theme": "light", "tools": ["pen", "ruler"]}

def settings_for(overrides):
    """Return a deep copy of DEFAULTS, with overrides applied."""
    result = copy.deepcopy(DEFAULTS)
    result.update(overrides)
    return result

mine = settings_for({"theme": "dark"})
mine["tools"].append("eraser")
print(mine["theme"], mine["tools"], DEFAULTS["tools"])`, "A shallow copy would share the tools list with DEFAULTS. The deep copy keeps every user’s settings independent.", { filename: "e6.py", starter: `import copy\n\nDEFAULTS = {"theme": "light", "tools": ["pen", "ruler"]}\n\n\ndef settings_for(overrides):\n    """Return a deep copy of DEFAULTS, with overrides applied."""\n    ...`, tests: `def test_override(self):\n    self.assertEqual(ex.settings_for({"theme": "dark"})["theme"], "dark")\n\ndef test_defaults_kept(self):\n    self.assertEqual(ex.settings_for({})["tools"], ["pen", "ruler"])\n\ndef test_defaults_never_changed(self):\n    mine = ex.settings_for({})\n    mine["tools"].append("eraser")\n    self.assertEqual(ex.DEFAULTS["tools"], ["pen", "ruler"])` }),
  ],
  takeaways: ["An assignment gives an object another name. It never copies a list, dictionary or set.", "A shallow copy makes a new outer collection and shares the items inside it.", "copy.deepcopy copies everything, level by level, and copes with structures that contain themselves.", "[[0] * 3] * 3 repeats one row. Build rows with a comprehension.", "A function that changes its argument in place changes the caller’s data, so copy when you must not."],
  next: { id: "m13-hashing", connection: "You know what is shared and what is not. Next you look at why only some objects may be used as dictionary keys or set members." },
  references: [{ title: "copy: shallow and deep copy operations", author: "Python Software Foundation", url: "https://docs.python.org/3/library/copy.html", note: "The difference between shallow and deep copies, and how classes control copying." }, { title: "Python FAQ: how do I copy an object", author: "Python Software Foundation", url: "https://docs.python.org/3/faq/programming.html#how-do-i-copy-an-object-in-python", note: "Copying lists and dictionaries." }],
});
