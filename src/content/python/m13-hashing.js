// Module 13, Lesson 75: Hashable objects.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m13-hashing", n: 75, module: 13,
  title: "Hashable objects: what can be a key or a set member",
  subtitle: "hash(), hashable and unhashable objects, tuples and frozensets as keys",
  intro: "Why can a tuple be a dictionary key and a list cannot? Why does a set refuse to hold another set? The answer is one idea, hashing, and it also explains why dictionaries and sets are so fast. Once you know the rule, which is short, the error TypeError: unhashable type stops being a surprise.",
  objectives: ["Say what a hash is, and what it is used for", "Tell hashable objects from unhashable ones", "Explain the rule that equal objects must have equal hashes", "Use tuples and frozensets as keys and set members", "Know why dictionaries and sets find items quickly"],
  parts: [
    part("hash", "What a hash is", 3,
      p("A hash is a whole number worked out from an object’s value by the built-in hash(). Two equal objects always have the same hash. Python stores each key of a dictionary, and each member of a set, in a position chosen from its hash. To find an item later, it works out the hash again and goes straight to that position, instead of comparing against every item. That is why looking something up in a dictionary or a set takes about the same time whether it holds ten items or ten million."),
      code(`print(hash("abc") == hash("abc"))
print(hash((1, 2)) == hash((1, 2)))
print(hash(1) == hash(1.0) == hash(True))`, `True
True
True`, { filename: "hash.py", note: "Equal values hash equally, even across types. 1, 1.0 and True are equal, so they share a hash." }),
      p("The exact numbers are not important, and for text they change from one run of Python to the next on purpose, so never rely on them. What matters is the rule, because a dictionary or a set depends on it."),
      note("The rule", "If a == b, then hash(a) == hash(b). For this to stay true, an object’s hash must not change while it is stored in a set or used as a key."),
    ),
    part("hashable", "Hashable and unhashable", 3,
      p("An object is hashable if it has a hash that never changes. Python’s unchangeable types, such as numbers, strings, bytes, tuples of hashable items, frozensets and None, are hashable. The changeable ones, such as lists, dictionaries and sets, are not, because their value can change, and their hash would then have to change with it."),
      code(`for value in [42, "text", (1, 2), None, [1, 2], {"a": 1}, {1, 2}]:
    try:
        hash(value)
        print(type(value).__name__, "hashable")
    except TypeError:
        print(type(value).__name__, "unhashable")`, `int hashable
str hashable
tuple hashable
NoneType hashable
list unhashable
dict unhashable
set unhashable`, { filename: "which.py" }),
      p("A tuple is only hashable if everything inside it is. A tuple that holds a list is not."),
      code(`try:
    hash((1, [2, 3]))
except TypeError:
    print("a tuple with a list inside is unhashable")`, "a tuple with a list inside is unhashable", { filename: "tuple_with_list.py" }),
    ),
    part("use", "Using hashable objects", 3,
      p("Tuples are the natural way to use several values as one key, such as a coordinate on a board. When you need a set of sets, or a set as a key, use a frozenset, the unchangeable version of a set."),
      code(`board = {(0, 0): "X", (1, 1): "O"}
print(board[(1, 1)], (0, 1) in board)

pair_scores = {frozenset({"a", "b"}): 10}
print(pair_scores[frozenset({"b", "a"})])

seen = {(1, 2), (1, 2), (2, 1)}
print(len(seen))`, `O False
10
2`, { filename: "use.py", note: "frozenset({'a', 'b'}) equals frozenset({'b', 'a'}), because sets ignore order, so the lookup finds it." }),
      p("A dictionary key and a set member must also be comparable with ==. 1 and True count as the same key, which is a classic puzzle."),
      code(`d = {1: "one", True: "true", 1.0: "float"}
print(d)`, "{1: 'float'}", { filename: "same_key.py", note: "All three are equal and have the same hash, so they are one key. The key stays 1, and the last value wins." }),
    ),
    part("classes", "Your own classes", 3,
      p("By default, an object of your own class is hashable, and its hash comes from its identity, so two separate objects are never equal and never share a key. Lesson 66 showed what happens when you define __eq__: Python removes the default __hash__. If you want equal objects to act as the same key, define both from the same values, and only for objects whose values do not change."),
      under("Why Python does not make everything hashable", p("A list could be given a hash worked out from its items. But the moment it changed, the hash would no longer match the position where the list is stored, and the dictionary could no longer find it. Python avoids this whole class of bug by refusing, instead of letting you break a dictionary silently."), code(`print(hash(42), hash(-1), hash(-2))`, "42 -2 -2", { filename: "int_hash.py", note: "In CPython, a small integer is its own hash, except that -1 is reserved as an error signal inside the interpreter, so it becomes -2. This is an implementation detail, shown out of interest." })),
    ),
  ],
  mistakes: [
    t("Using a list as a key", "TypeError: unhashable type: 'list'. Use a tuple, or convert with tuple(items)."),
    t("A tuple with a list inside", "It is unhashable too. Everything inside must be hashable."),
    t("Changing a key’s fields in a custom class", "If __hash__ uses fields that later change, a dictionary can no longer find the object."),
    t("Expecting 1 and True to be different keys", "They are equal, so they are one key."),
    t("Relying on the number hash() returns", "For strings it differs between runs. Use it only through dictionaries and sets."),
  ],
  exercises: [
    ex("predict-hashable", "predict", "Which one fails?", "What does this print? Each hash() either works or raises a TypeError.",
      `for value in [(1, 2), frozenset([1]), [1], "x"]:
    try:
        hash(value)
        print("ok")
    except TypeError:
        print("no")`, "ok\nok\nno\nok", ["Only the list is changeable."],
      `for value in [(1, 2), frozenset([1]), [1], "x"]:
    try:
        hash(value)
        print("ok")
    except TypeError:
        print("no")`, "A tuple of numbers, a frozenset and a string are hashable. A list is not.", { filename: "e1.py" }),
    ex("predict-keys", "predict", "How many keys?", "What does this print?",
      `d = {}
d[1] = "a"
d[1.0] = "b"
d[(1,)] = "c"
print(len(d), d[1])`, "2 b", ["1 and 1.0 are equal. (1,) is a different kind of object."],
      `d = {}
d[1] = "a"
d[1.0] = "b"
d[(1,)] = "c"
print(len(d), d[1])`, "1 and 1.0 are the same key, so the second assignment replaces the value. The tuple (1,) is a separate key.", { filename: "e2.py" }),
    ex("fix-key", "fix", "A list cannot be a key", "This fails with TypeError: unhashable type. Change the key, keeping the same coordinates, so that it prints marked.",
      `visited = {}
visited[[2, 3]] = "marked"
print(visited[(2, 3)])`, "marked", ["Use the unchangeable sequence type for the key.", "Both the key and the lookup should use the same type."],
      `visited = {}
visited[(2, 3)] = "marked"
print(visited[(2, 3)])`, "A tuple is hashable, so it works as a key, and the lookup with an equal tuple finds it.", { filename: "e3.py", verify: false, reason: "The starting code fails on purpose." }),
    ex("complete-frozenset", "complete", "A set as a key", "Replace the underscores so that the pair of names is the same key whatever the order. It should print 7.",
      `friends = {___({"asha", "ravi"}): 7}
print(friends[frozenset({"ravi", "asha"})])`, "7", ["It is the unchangeable kind of set."],
      `friends = {frozenset({"asha", "ravi"}): 7}
print(friends[frozenset({"ravi", "asha"})])`, "A frozenset is hashable, and two with the same members are equal.", { filename: "e4.py" }),
    ex("build-first-repeat", "build", "The first repeated value", "Write first_repeat(items) that returns the first value that has already appeared earlier in the list, or None if there is none. Use a set of what you have seen. first_repeat([3, 1, 4, 1, 5]) is 1.",
      `def first_repeat(items):
    ...

print(first_repeat([3, 1, 4, 1, 5]), first_repeat([1, 2, 3]))`, "1 None", ["Keep a set of seen values, and check membership before adding.", "A set lookup is fast, however large the set."],
      `def first_repeat(items):
    """Return the first value that appears twice, or None."""
    seen = set()
    for item in items:
        if item in seen:
            return item
        seen.add(item)
    return None

print(first_repeat([3, 1, 4, 1, 5]), first_repeat([1, 2, 3]))`, "Each check is a hash lookup, so the whole function makes one pass over the list.", { filename: "e5.py", starter: `def first_repeat(items):\n    """Return the first value that appears twice, or None."""\n    ...`, tests: `def test_found(self):\n    self.assertEqual(ex.first_repeat([3, 1, 4, 1, 5]), 1)\n\ndef test_first_of_several(self):\n    self.assertEqual(ex.first_repeat(["a", "b", "b", "a"]), "b")\n\ndef test_none(self):\n    self.assertIsNone(ex.first_repeat([1, 2, 3]))\n\ndef test_tuples(self):\n    self.assertEqual(ex.first_repeat([(1, 2), (3, 4), (1, 2)]), (1, 2))` }),
    ex("challenge-key", "challenge", "Make a list usable as a key", "Write count_lists(lists) that counts how many times each distinct list appears in a list of lists, and returns a dictionary whose keys are tuples. count_lists([[1, 2], [3], [1, 2]]) is {(1, 2): 2, (3,): 1}.",
      `def count_lists(lists):
    ...

print(count_lists([[1, 2], [3], [1, 2]]))`, "{(1, 2): 2, (3,): 1}", ["Convert each list to a tuple before using it as a key.", "dict.get(key, 0) gives 0 for a missing key."],
      `def count_lists(lists):
    """Count how often each distinct list appears."""
    counts = {}
    for items in lists:
        key = tuple(items)
        counts[key] = counts.get(key, 0) + 1
    return counts

print(count_lists([[1, 2], [3], [1, 2]]))`, "A list cannot be a key, but a tuple of the same items can, and it compares equal whenever the items are equal.", { filename: "e6.py", starter: `def count_lists(lists):\n    """Count how often each distinct list appears."""\n    ...`, tests: `def test_counts(self):\n    self.assertEqual(ex.count_lists([[1, 2], [3], [1, 2]]), {(1, 2): 2, (3,): 1})\n\ndef test_empty(self):\n    self.assertEqual(ex.count_lists([]), {})\n\ndef test_order_matters(self):\n    self.assertEqual(ex.count_lists([[1, 2], [2, 1]]), {(1, 2): 1, (2, 1): 1})` }),
  ],
  takeaways: ["hash() gives a whole number for a value, and equal objects must have equal hashes.", "A dictionary or set uses the hash to go straight to an item, so lookups stay fast as the collection grows.", "Numbers, strings, tuples of hashable items and frozensets are hashable. Lists, dictionaries and sets are not.", "Use a tuple for a compound key, and a frozenset for a set that must be a key or a member.", "In your own classes, define __eq__ and __hash__ together, from values that do not change."],
  next: { id: "m13-counter-defaultdict-namedtuple", connection: "You know what a key can be. Next you meet the first of the specialised collections in the standard library." },
  references: [{ title: "Glossary: hashable", author: "Python Software Foundation", url: "https://docs.python.org/3/glossary.html#term-hashable", note: "The definition, and why immutability matters." }, { title: "object.__hash__", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/datamodel.html#object.__hash__", note: "The rules for custom hash methods." }],
});
