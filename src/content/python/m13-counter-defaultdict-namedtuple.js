// Module 13, Lesson 76: Counter, defaultdict and namedtuple.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m13-counter-defaultdict-namedtuple", n: 76, module: 13,
  title: "The collections module (1): Counter, defaultdict and namedtuple",
  subtitle: "Introduction to the collections module, Counter, defaultdict and namedtuple",
  intro: "The standard library has a module called collections with containers made for jobs that come up again and again: counting things, grouping things and giving a tuple’s positions names. Each saves you a few lines of fiddly code and a few bugs. This lesson covers the first three, and the next covers the rest.",
  objectives: ["Count items with Counter, and use most_common", "Group items with defaultdict", "Explain why defaultdict creates a key when you only look at it", "Give tuple fields names with namedtuple", "Choose between a plain dictionary and these helpers"],
  parts: [
    part("counter", "Counter: counting things", 3,
      p("A Counter is a dictionary whose values are counts. Give it any iterable, and it counts how many times each item appears. A missing item counts as 0 instead of raising a KeyError."),
      code(`from collections import Counter

counts = Counter("mississippi")
print(counts)
print(counts.most_common(2))
print(counts["z"], counts.total())

more = Counter("aab") + Counter("bcc")
print(more)`, `Counter({'i': 4, 's': 4, 'p': 2, 'm': 1})
[('i', 4), ('s', 4)]
0 11
Counter({'a': 2, 'b': 2, 'c': 2})`, { filename: "counter.py", note: "most_common lists the biggest counts first, and items with equal counts keep the order they were first seen. total adds up all the counts. Counters can be added and subtracted." }),
      p("The same job with a plain dictionary needs a loop, and a check for each new key. Counter is faster to write, and clearer to read."),
    ),
    part("defaultdict", "defaultdict: a dictionary that makes missing values", 3,
      p("A defaultdict takes a function that makes a starting value, and uses it whenever you ask for a key that is not there. defaultdict(list) makes an empty list, and defaultdict(int) makes 0. It is the neat way to group items."),
      code(`from collections import defaultdict

groups = defaultdict(list)
for word in ["apple", "avocado", "banana", "blueberry", "cherry"]:
    groups[word[0]].append(word)

print(dict(groups))`, "{'a': ['apple', 'avocado'], 'b': ['banana', 'blueberry'], 'c': ['cherry']}", { filename: "defaultdict.py", note: "groups[word[0]] makes an empty list the first time a letter appears, and append then adds to it." }),
      warn("Looking creates", "Reading a missing key from a defaultdict does not raise an error. It adds the key with a new default value. If you only want to know whether a key is there, use in, or get, which does not add it."),
      code(`from collections import defaultdict

d = defaultdict(int)
print(d["missing"])
print("missing" in d, d.get("other"), "other" in d)`, `0
True None False`, { filename: "creates.py", note: "The first line added missing to the dictionary. get left other alone." }),
    ),
    part("namedtuple", "namedtuple: tuples with names", 3,
      p("A tuple is compact, but p[1] does not say what the second item means. namedtuple makes a new class of tuples whose fields have names, and the tuple still works everywhere a tuple does."),
      code(`from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)

print(p)
print(p.x, p[1])
x, y = p
print(x + y)
print(p._asdict())
print(p._replace(x=10))`, `Point(x=3, y=4)
3 4
7
{'x': 3, 'y': 4}
Point(x=10, y=4)`, { filename: "namedtuple.py", note: "Like any tuple, a namedtuple cannot be changed. _replace makes a new one with some fields changed." }),
      p("It is a light way to give a record a shape without writing a class. When you need methods, defaults, or type notes, a dataclass (Module 19) or a typing.NamedTuple is the next step."),
    ),
    part("choose", "When to use which", 2,
      table(["Use it for"], ["Counter", "Counting how often items occur, finding the most common"], ["defaultdict", "Grouping or accumulating by key, without checking whether the key exists"], ["namedtuple", "A small, unchangeable record whose fields have names"], ["A plain dict", "Everything else, and the first thing to try"]),
    ),
  ],
  mistakes: [
    t("Using a defaultdict and testing with if key in d after reading it", "Reading adds the key. Test membership first, or use get."),
    t("Passing a value to defaultdict", "defaultdict([]) is a TypeError. It needs a function that makes the value, such as list, so pass list."),
    t("Expecting a Counter to sort itself", "Use most_common() for the order. Plain iteration follows insertion order."),
    t("Changing a namedtuple field", "p.x = 5 raises an AttributeError, as for any tuple. Use _replace."),
    t("Reaching for them when a plain dict will do", "They add a little to learn. Use them when they remove real clutter."),
  ],
  exercises: [
    ex("predict-counter", "predict", "How many of each?", "What does this print?",
      `from collections import Counter

c = Counter(["a", "b", "a", "c", "a", "b"])
print(c["a"], c["z"], c.most_common(1))`, "3 0 [('a', 3)]", ["A missing item counts as 0."],
      `from collections import Counter

c = Counter(["a", "b", "a", "c", "a", "b"])
print(c["a"], c["z"], c.most_common(1))`, "a appears three times. z is not there, so it counts as 0. most_common(1) is the single biggest.", { filename: "e1.py" }),
    ex("predict-default", "predict", "Does looking add a key?", "What does this print?",
      `from collections import defaultdict

d = defaultdict(list)
d["x"]
d["y"].append(1)
print(sorted(d), len(d))`, "['x', 'y'] 2", ["Even a bare lookup creates the key."],
      `from collections import defaultdict

d = defaultdict(list)
d["x"]
d["y"].append(1)
print(sorted(d), len(d))`, "d[\"x\"] on its own made an empty list under x, and the second line made one under y.", { filename: "e2.py" }),
    ex("fix-default", "fix", "The default that is not a function", "Creating this dictionary raises a TypeError. Fix it so that it prints {'a': [1]}.",
      `from collections import defaultdict

d = defaultdict([])
d["a"].append(1)
print(dict(d))`, "{'a': [1]}", ["The argument must be something that can be called to make a new value.", "list() makes an empty list, so pass list."],
      `from collections import defaultdict

d = defaultdict(list)
d["a"].append(1)
print(dict(d))`, "defaultdict calls the function it was given each time a key is missing. A list object is not callable, but the class list is.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-namedtuple", "complete", "Name the fields", "Replace the underscores so that the fields are called name and age. It should print Asha 30.",
      `from collections import namedtuple

Person = namedtuple("Person", ["___", "___"])
asha = Person("Asha", 30)
print(asha.name, asha.age)`, "Asha 30", ["The field names are the ones used in the print call."],
      `from collections import namedtuple

Person = namedtuple("Person", ["name", "age"])
asha = Person("Asha", 30)
print(asha.name, asha.age)`, "The list gives the names of the fields, in order.", { filename: "e4.py" }),
    ex("build-letter-count", "build", "Count the letters", "Write letter_counts(text) that returns a Counter of the letters in the text, ignoring case and anything that is not a letter. letter_counts(\"Hello, World\")[\"l\"] is 3.",
      `from collections import Counter

def letter_counts(text):
    ...

print(letter_counts("Hello, World")["l"])`, "3", ["str.isalpha tells whether a character is a letter.", "Counter accepts any iterable, including a generator."],
      `from collections import Counter

def letter_counts(text):
    """Count the letters in text, ignoring case."""
    return Counter(char.lower() for char in text if char.isalpha())

print(letter_counts("Hello, World")["l"])`, "A generator expression feeds the lower-case letters straight into the Counter.", { filename: "e5.py", starter: `from collections import Counter\n\n\ndef letter_counts(text):\n    """Count the letters in text, ignoring case."""\n    ...`, tests: `def test_counts(self):\n    self.assertEqual(ex.letter_counts("Hello, World")["l"], 3)\n\ndef test_ignores_case(self):\n    self.assertEqual(ex.letter_counts("Aa")["a"], 2)\n\ndef test_ignores_symbols(self):\n    self.assertEqual(ex.letter_counts("a-b 1"), {"a": 1, "b": 1})` }),
    ex("challenge-index", "challenge", "Where does each word appear?", "Write word_positions(text) that returns a dictionary mapping each word to the list of positions, counting from 0, where it appears in the text split on spaces. Use defaultdict(list) inside, and return a plain dict. word_positions(\"to be or not to be\") has to for [0, 4].",
      `from collections import defaultdict

def word_positions(text):
    ...

print(word_positions("to be or not to be"))`, "{'to': [0, 4], 'be': [1, 5], 'or': [2], 'not': [3]}", ["enumerate gives the position and the word.", "dict(d) turns a defaultdict into a plain dictionary."],
      `from collections import defaultdict

def word_positions(text):
    """Map each word to the list of its positions."""
    positions = defaultdict(list)
    for index, word in enumerate(text.split()):
        positions[word].append(index)
    return dict(positions)

print(word_positions("to be or not to be"))`, "defaultdict removes the check for a missing key, and converting at the end gives the caller an ordinary dictionary.", { filename: "e6.py", starter: `from collections import defaultdict\n\n\ndef word_positions(text):\n    """Map each word to the list of its positions."""\n    ...`, tests: `def test_positions(self):\n    self.assertEqual(ex.word_positions("to be or not to be"), {"to": [0, 4], "be": [1, 5], "or": [2], "not": [3]})\n\ndef test_returns_plain_dict(self):\n    self.assertIs(type(ex.word_positions("a b")), dict)\n\ndef test_empty(self):\n    self.assertEqual(ex.word_positions(""), {})` }),
  ],
  takeaways: ["Counter counts the items of an iterable, returns 0 for a missing item, and has most_common.", "defaultdict(list) and defaultdict(int) make a starting value for a missing key, which makes grouping and accumulating short.", "Reading a missing key from a defaultdict adds it. Use in or get to look without adding.", "namedtuple gives the fields of a tuple names, and the result is still an unchangeable tuple.", "Start with a plain dictionary, and reach for these when they remove clutter."],
  next: { id: "m13-deque-chainmap", connection: "Three of the six helpers are done. Next you meet the queue, the ordered dictionary and the layered dictionary, and learn how to choose between collections." },
  references: [{ title: "collections: container datatypes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html", note: "Counter, defaultdict and namedtuple, with their methods." }],
});
