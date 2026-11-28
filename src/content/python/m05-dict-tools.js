// Module 5, Lesson 31: More dictionary tools, and choosing the right collection.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-dict-tools", n: 31, module: 5,
  title: "More dictionary tools, and choosing the right collection",
  subtitle: "Dictionary methods, nested dictionaries, mutability and collection selection",
  intro: "This lesson finishes the module. It covers the dictionary methods for reading keys, values and pairs, shows how to nest dictionaries to hold real records, and ends with the question you will ask a hundred times: which collection should I use?",
  objectives: ["Use keys, values and items, and loop with items", "Merge and update dictionaries, and use setdefault", "Read and change a nested dictionary", "Say which collections are mutable and which are hashable", "Choose between a list, tuple, set and dictionary for a job"],
  parts: [
    part("views", "Keys, values and items", 3,
      p("keys(), values() and items() give views of the dictionary: you can loop over them and test membership, and they update if the dictionary changes. items() gives (key, value) pairs, which a for loop unpacks into two names."),
      code(`ages = {"Asha": 30, "Ravi": 25}
print(list(ages.keys()))
print(list(ages.values()))
for name, age in ages.items():
    print(f"{name} is {age}")`, `['Asha', 'Ravi']
[30, 25]
Asha is 30
Ravi is 25`, { filename: "views.py", note: "The pairs come in the order the entries were added." }),
      code(`prices = {"tea": 2.5, "coffee": 3.0, "milk": 1.2}
print(sum(prices.values()))
print(max(prices, key=prices.get))
print(sorted(prices.items()))`, `6.7
coffee
[('coffee', 3.0), ('milk', 1.2), ('tea', 2.5)]`, { filename: "views2.py", note: "max(prices, key=prices.get) finds the key with the largest value. Sorting the pairs orders them by key, then by value." }),
    ),
    part("update", "Merging and defaults", 3,
      p("update adds the entries of another dictionary, replacing any keys they share. Since Python 3.9, the | operator merges two dictionaries into a new one, and |= merges in place. setdefault returns a key’s value, and adds it first if it is missing."),
      code(`a = {"x": 1, "y": 2}
b = {"y": 20, "z": 30}
print(a | b)
a.update(b)
print(a)

groups = {}
groups.setdefault("fruit", []).append("apple")
groups.setdefault("fruit", []).append("pear")
print(groups)`, `{'x': 1, 'y': 20, 'z': 30}
{'x': 1, 'y': 20, 'z': 30}
{'fruit': ['apple', 'pear']}`, { filename: "update.py", since: "3.9", note: "In a merge, the right-hand dictionary wins for keys that both have." }),
      p("setdefault is the tidy way to make a dictionary of lists. Module 18 introduces defaultdict, which does it automatically."),
    ),
    part("nested", "Nested dictionaries", 3,
      p("A value can itself be a dictionary or a list, which is how you store records. Reach in by chaining the keys, one after another."),
      code(`users = {
    "asha": {"age": 30, "tags": ["admin", "dev"]},
    "ravi": {"age": 25, "tags": []},
}
print(users["asha"]["age"])
print(users["asha"]["tags"][0])
users["ravi"]["tags"].append("qa")
users["mei"] = {"age": 28, "tags": ["dev"]}
print(sorted(users))
print(users["ravi"])`, `30
admin
['asha', 'mei', 'ravi']
{'age': 25, 'tags': ['qa']}`, { filename: "nested.py", note: "This shape, dictionaries and lists nested inside each other, is exactly the shape of JSON, which Module 9 reads and writes." }),
      p("As with lists, copy() on a dictionary is shallow: the inner dictionaries are still shared. Module 13 shows the deep copy."),
    ),
    part("choose", "Choosing the right collection", 3,
      table(["Ordered?", "Changeable?", "Duplicates?", "Use it for"],
        ["list", "Yes", "Yes", "Yes", "A sequence of similar things that grows, shrinks or is sorted"], ["tuple", "Yes", "No", "Yes", "A small fixed group of related values, or a dictionary key"], ["set", "No", "Yes", "No", "Membership tests, removing duplicates, and groups to compare"], ["dict", "Yes (by insertion)", "Yes", "Keys: no", "Looking things up by a key, counting and records"], ["str", "Yes", "No", "Yes", "Text"]),
      p("Two questions settle most choices. Do I look things up by position, or by a key? And does it need to change? A third matters for speed: if you keep asking whether something is in a collection, use a set or a dictionary, not a list."),
      under("Mutable, immutable and hashable", p("Immutable objects, such as numbers, text and tuples, never change, so their hash never changes, and they can be set members and dictionary keys. Mutable ones, such as lists, sets and dictionaries, can change, so they cannot. A tuple is hashable only if everything inside it is. That one rule explains why a tuple can be a key and a list cannot.")),
    ),
  ],
  mistakes: [
    t("Changing a dictionary while looping over it", "Python raises a RuntimeError. Loop over list(d) or build a new dictionary."),
    t("Expecting values() to be a list", "It is a view. Wrap it in list() when you need a list."),
    t("Overwriting instead of merging", "d = other replaces the whole thing. Use update or |."),
    t("Chaining keys that may be missing", "users[\"x\"][\"age\"] raises a KeyError if x is missing. Use get at each step."),
    t("Choosing a list for lookups", "Searching a long list is slow. A dictionary or set is the right tool."),
  ],
  exercises: [
    ex("predict-items", "predict", "Loop over the pairs", "What does this print?",
      `d = {"a": 1, "b": 2, "c": 3}
total = 0
for key, value in d.items():
    if key != "b":
        total += value
print(total)`, "4", ["The loop skips the pair whose key is b."],
      `d = {"a": 1, "b": 2, "c": 3}
total = 0
for key, value in d.items():
    if key != "b":
        total += value
print(total)`, "Only a and c are added: 1 + 3.", { filename: "e1.py" }),
    ex("predict-merge", "predict", "Who wins in a merge?", "What does this print?",
      `a = {"x": 1, "y": 2}
b = {"y": 99}
a.update(b)
print(a)`, "{'x': 1, 'y': 99}", ["update replaces values of keys that both have."],
      `a = {"x": 1, "y": 2}
b = {"y": 99}
a.update(b)
print(a)`, "The key y exists in both, so the value from b replaces the one in a.", { filename: "e2.py" }),
    ex("fix-missing", "fix", "A nested lookup that fails", "This stops with a KeyError. Fix it so that it prints None for the missing user without raising an error.",
      `users = {"asha": {"age": 30}}
print(users["ravi"]["age"])`, "None", ["Use get to step into a dictionary that may be missing.", "get(\"ravi\", {}) returns an empty dictionary if ravi is absent."],
      `users = {"asha": {"age": 30}}
print(users.get("ravi", {}).get("age"))`, "get with a default of {} lets the second get run on an empty dictionary, which gives None.", { filename: "e3.py", verify: false, reason: "Starting code fails on purpose." }),
    ex("complete-values", "complete", "Total of the values", "Replace the underscores so that the program prints 10.",
      `orders = {"a": 3, "b": 7}
print(sum(orders.___()))`, "10", ["The method that gives the values."],
      `orders = {"a": 3, "b": 7}
print(sum(orders.values()))`, "values() gives a view of the values, and sum adds them.", { filename: "e4.py" }),
    ex("build-groups", "build", "Group words by length", "Group the words [\"to\", \"be\", \"or\", \"not\", \"so\"] by their length, in a dictionary of lists, and print it. It should print {2: ['to', 'be', 'or', 'so'], 3: ['not']}.",
      `words = ["to", "be", "or", "not", "so"]
# length -> list of words`, "{2: ['to', 'be', 'or', 'so'], 3: ['not']}", ["Use len(word) as the key.", "setdefault(length, []) gives the list to append to."],
      `words = ["to", "be", "or", "not", "so"]
groups = {}
for word in words:
    groups.setdefault(len(word), []).append(word)
print(groups)`, "setdefault adds an empty list the first time a length is seen, and returns the list in every case, so append can follow straight away.", { filename: "e5.py" }),
    ex("challenge-choose", "challenge", "Pick the collection", "A program must remember which user ids have logged in today, and check each new id quickly. Print the name of the best built-in type for the job, as a single word, by writing it into the variable answer. The choices are list, tuple, set and dict. It should print set.",
      `answer = ""   # list, tuple, set or dict
print(answer)`, "set", ["You only need membership, with no values and no order.", "Which collection is fast at in?"],
      `answer = "set"
print(answer)`, "A set stores unique items and tests membership quickly. A dict would also be fast, but with no value to store, a set is simpler.", { filename: "e6.py" }),
  ],
  takeaways: ["keys(), values() and items() are views. items() pairs are unpacked in a for loop.", "update and | merge dictionaries, with the right-hand side winning, and setdefault adds a missing key.", "A value can be a list or another dictionary, so records nest, which is the shape of JSON.", "Immutable objects are hashable and can be keys. Mutable ones cannot.", "Choose by lookup (position or key), change, duplicates and speed of membership tests."],
  next: { id: "m05-review", connection: "That is the last lesson of the module. Next you review it, take the quiz, see the ideas in a real case, and build a small program." },
  references: [{ title: "Python tutorial: looping techniques", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#looping-techniques", note: "Looping over dictionaries with items()." }, { title: "Python Data Structures: choosing", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html", note: "The whole data structures chapter." }],
});
