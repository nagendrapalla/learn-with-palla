// Module 5, Lesson 30: Dictionaries: looking things up by key.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-dict-basics", n: 30, module: 5,
  title: "Dictionaries: looking things up by key",
  subtitle: "Introduction to dictionaries, creating, accessing, adding, updating and removing",
  intro: "A list finds things by position. A dictionary finds them by a key you choose: a name, an id, a word. It stores pairs of a key and a value, and looks a value up from its key almost instantly. It is the most useful collection in Python, and half of the language is built on it.",
  objectives: ["Create a dictionary and read a value by its key", "Use get to avoid an error for a missing key", "Add, update and remove entries", "Loop over a dictionary and test for a key with in", "Count things with a dictionary"],
  parts: [
    part("create", "Creating and reading", 3,
      p("A dictionary is written with braces, with each entry as key: value, separated by commas. Look up a value with the key in square brackets."),
      code(`person = {"name": "Asha", "age": 30, "city": "Pune"}
print(person["name"])
print(len(person))
print("age" in person, "email" in person)`, `Asha
3
True False`, { filename: "create.py", note: "in checks the keys, not the values." }),
      analogy("A dictionary works like a phone book: you do not read it from the start, you jump straight to a name. The analogy breaks because a phone book is sorted and a dictionary is not. Python keeps the entries in the order you added them, but it finds them by key, never by position."),
      p("A key that is not there raises a KeyError. The get method returns a default value instead, which is None unless you give another."),
      code(`person = {"name": "Asha"}
print(person.get("name"))
print(person.get("email"))
print(person.get("email", "not given"))`, `Asha
None
not given`, { filename: "get.py" }),
    ),
    part("change", "Adding, updating and removing", 3,
      p("Assigning to a key that exists replaces its value, and assigning to a new key adds an entry. Remove with del, or with pop, which also gives the value back."),
      code(`stock = {"apples": 5}
stock["pears"] = 2
stock["apples"] += 3
print(stock)
removed = stock.pop("pears")
print(removed, stock)
del stock["apples"]
print(stock)`, `{'apples': 8, 'pears': 2}
2 {'apples': 8}
{}`, { filename: "change.py" }),
      p("pop(key, default) returns the default if the key is missing, so it does not raise. del raises a KeyError for a missing key."),
    ),
    part("rules", "What can be a key", 2,
      ul(t("Keys must be hashable", "Numbers, text and tuples of those work. Lists, sets and dictionaries do not, because they can change."), t("Keys are unique", "Assigning to a key again replaces the old value."), t("Values can be anything", "Including lists and other dictionaries.")),
      code(`d = {1: "one", "1": "text one", (0, 0): "origin"}
d[1] = "uno"
print(d[1], d["1"], d[(0, 0)])`, "uno text one origin", { filename: "keys.py", note: "The number 1 and the text \"1\" are different keys." }),
    ),
    part("loop", "Looping and counting", 4,
      p("Looping over a dictionary gives its keys, in the order they were added. Python has kept that insertion order as a guaranteed feature since version 3.7."),
      code(`prices = {"tea": 2.5, "coffee": 3.0}
for item in prices:
    print(item, prices[item])`, `tea 2.5
coffee 3.0`, { filename: "loop.py" }),
      p("Counting is the classic use: a dictionary maps each thing to how often it has been seen. The pattern uses get with a default of 0."),
      code(`text = "the cat and the hat and the bat"
counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
for word in sorted(counts):
    print(word, counts[word])`, `and 2
bat 1
cat 1
hat 1
the 3`, { filename: "count.py", note: "The first time a word appears, get returns 0, and the entry becomes 1." }),
    ),
  ],
  mistakes: [
    t("Reading a missing key with square brackets", "It raises a KeyError. Use get, or test with in first."),
    t("Using a list as a key", "Lists are unhashable. Use a tuple."),
    t("Writing {} and expecting a set", "Empty braces are an empty dictionary."),
    t("Testing for a value with in", "in checks keys. Use in d.values() for values."),
    t("Relying on position", "A dictionary has no index. Look up by key."),
  ],
  exercises: [
    ex("predict-get", "predict", "Present and missing", "What does this print?",
      `d = {"a": 1, "b": 2}
print(d["a"], d.get("c"), d.get("c", 0), "b" in d)`, "1 None 0 True", ["get never raises."],
      `d = {"a": 1, "b": 2}
print(d["a"], d.get("c"), d.get("c", 0), "b" in d)`, "a is found. c is missing, so get gives None, or the default 0 if one is given. b is a key.", { filename: "e1.py" }),
    ex("predict-update", "predict", "Add and replace", "What does this print?",
      `d = {"x": 1}
d["y"] = 2
d["x"] = 10
d["z"] = d["x"] + d["y"]
print(d)`, "{'x': 10, 'y': 2, 'z': 12}", ["Follow the dictionary after each line."],
      `d = {"x": 1}
d["y"] = 2
d["x"] = 10
d["z"] = d["x"] + d["y"]
print(d)`, "y is added, x is replaced, and z is added with the sum of the new x and y.", { filename: "e2.py" }),
    ex("fix-keyerror", "fix", "The missing key", "This stops with a KeyError. Fix it so that it prints 0 for the missing score without changing the dictionary.",
      `scores = {"ana": 9}
print(scores["bo"])`, "0", ["get can supply a default."],
      `scores = {"ana": 9}
print(scores.get("bo", 0))`, "get(\"bo\", 0) returns 0 for a missing key instead of raising.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-add", "complete", "Add an entry", "Replace the underscores so the program prints {'a': 1, 'b': 2}.",
      `d = {"a": 1}
d[___] = ___
print(d)`, "{'a': 1, 'b': 2}", ["Assigning to a new key adds it."],
      `d = {"a": 1}
d["b"] = 2
print(d)`, "d[\"b\"] = 2 creates the key b with the value 2.", { filename: "e4.py" }),
    ex("build-letters", "build", "Count the letters", "Count how many times each letter appears in \"hello\", and print the dictionary. It should print {'h': 1, 'e': 1, 'l': 2, 'o': 1}.",
      `text = "hello"
# a dictionary of counts`, "{'h': 1, 'e': 1, 'l': 2, 'o': 1}", ["Use the get-with-0 pattern from the lesson."],
      `text = "hello"
counts = {}
for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)`, "Because dictionaries keep insertion order, the letters appear in the order they were first seen.", { filename: "e5.py" }),
    ex("challenge-invert", "challenge", "Swap keys and values", "Given codes = {\"a\": 1, \"b\": 2, \"c\": 3}, build a new dictionary with the keys and values swapped, and print it. It should print {1: 'a', 2: 'b', 3: 'c'}.",
      `codes = {"a": 1, "b": 2, "c": 3}
# loop over the keys`, "{1: 'a', 2: 'b', 3: 'c'}", ["Start with an empty dictionary and add one entry for each key.", "The new key is the old value."],
      `codes = {"a": 1, "b": 2, "c": 3}
inverted = {}
for key in codes:
    inverted[codes[key]] = key
print(inverted)`, "For each old key, the old value becomes the new key. This only works cleanly when the values are unique and hashable.", { filename: "e6.py" }),
  ],
  takeaways: ["A dictionary maps unique, hashable keys to values, and looks up a value by key almost instantly.", "d[key] reads and raises a KeyError if the key is missing. get(key, default) does not.", "Assign to add or replace, and del or pop to remove.", "Looping gives the keys in insertion order. in tests for a key.", "counts[x] = counts.get(x, 0) + 1 is the standard counting pattern."],
  next: { id: "m05-dict-tools", connection: "You can look up and change entries. Next are the methods that give you the keys, the values and the pairs, and how to choose between all the collections." },
  references: [{ title: "Python tutorial: dictionaries", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#dictionaries", note: "Creating and using dictionaries." }, { title: "Built-in types: mapping types, dict", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#mapping-types-dict", note: "Every dictionary method." }],
});
