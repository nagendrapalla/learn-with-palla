import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m13-interview", module: 13,
  title: "Module 13 interview questions: Advanced Collections and Comprehensions",
  about: "collections and comprehensions",
  basic: [
    a("What is a list comprehension?", "basic", ["A compact way to build a list from an iterable, optionally filtering and transforming: [expression for item in iterable if condition]. It makes a new list, and reads as one idea."], code("print([n * n for n in range(5) if n % 2 == 0])", "[0, 4, 16]")),
    a("What is the difference between a list and a tuple?", "basic", ["A list can be changed after it is made, and a tuple cannot. Because of that, a tuple of hashable items is hashable and can be a dictionary key, and a list cannot."]),
    a("How do you swap two variables?", "basic", ["a, b = b, a. The right side is worked out first as a tuple, and then unpacked, so no temporary variable is needed."]),
    a("What does a set give you that a list does not?", "basic", ["Each value once, and fast membership tests. A set has no order and no indexing, and its members must be hashable."]),
    a("What does Counter do?", "basic", ["It is a dictionary subclass for counting. Counter(iterable) counts the items, a missing item counts as 0, and most_common(n) returns the n biggest counts."]),
  ],
  intermediate: [
    a("What is the difference between a shallow copy and a deep copy?", "intermediate", ["A shallow copy makes a new outer collection, but the items inside are shared with the original. A deep copy copies the items as well, recursively, so nothing is shared. For a list of numbers a shallow copy is enough, and for a list of lists it is not."], code("import copy\n\na = [[1], [2]]\nb = a.copy()\nc = copy.deepcopy(a)\na[0].append(9)\nprint(b[0], c[0])", "[1, 9] [1]")),
    a("Why does [[0] * 3] * 3 behave strangely?", "intermediate", ["The * operator repeats a reference, so the three rows are one list. Changing one cell changes all rows. Build the rows with a comprehension: [[0] * 3 for _ in range(3)]."]),
    a("What does *rest do in an assignment?", "intermediate", ["It collects the leftover items into a list, as in first, *rest = items. It can appear once on the left, and in any position, so first, *middle, last also works."]),
    a("What does it mean for an object to be hashable?", "intermediate", ["It has a hash value that does not change during its life, and it can be compared with ==, and equal objects have equal hashes. Dictionary keys and set members must be hashable. Numbers, strings, frozensets and tuples of hashable items are, and lists, dictionaries and sets are not."]),
    a("What does defaultdict do, and what is the catch?", "intermediate", ["It supplies a value from a factory function, such as list or int, when a missing key is looked up, which makes grouping and counting short. The catch is that merely reading a missing key adds it, so use in or get to look without adding."]),
    a("When would you use a deque instead of a list?", "intermediate", ["When you add or remove at both ends, such as a queue. Appends and pops at either end are constant time in a deque. list.pop(0) must shift every other item. A deque with maxlen also keeps only the newest items."]),
  ],
  advanced: [
    a("Why can a tuple be a dictionary key but a list cannot?", "advanced", ["A dictionary finds a key through its hash, and the hash must not change while the key is stored. A tuple cannot change, so its hash is stable, as long as its items are also hashable. A list can change, and so Python refuses to hash it. The rule is that equal objects have equal hashes."]),
    a("Does OrderedDict still have a use now that dict remembers order?", "advanced", ["Yes, two small ones. Two OrderedDict objects are equal only when their order is equal, whereas dict comparison ignores order. And OrderedDict has move_to_end and popitem(last=False), which suit a least-recently-used cache."], code("from collections import OrderedDict\n\na = OrderedDict(x=1, y=2)\nb = OrderedDict(y=2, x=1)\nprint(a == b, dict(a) == dict(b))", "False True")),
    a("How does a dictionary lookup stay fast as it grows?", "advanced", ["It hashes the key and uses the hash to go straight to a position in a table, instead of comparing against every key. On average, the time does not depend on the number of items. That is why keys must be hashable, and why a set beats a list for membership tests."]),
    a("What are the risks of a very long comprehension?", "advanced", ["Readability, first. After two for clauses and a condition, a loop is clearer and easier to debug. A comprehension also builds the whole list in memory, so for a large source that you only loop over once, a generator expression is better."]),
    a("Compare the cost of checking x in a list and x in a set.", "advanced", ["For a list the cost grows with its length, since Python compares each item in turn. For a set, it is constant on average, since it goes straight to the item through the hash. Building the set costs one pass, so it pays off when you check many times."]),
  ],
  takeaways: ["Know the syntax of every comprehension and when a loop is better.", "Explain shallow against deep copies, with the repeated-row example.", "Explain hashability in one sentence, with the rule about equal hashes.", "Know what each container in collections is for.", "Be able to justify a collection by the cost of the operation you do most."],
  references: [{ title: "Python tutorial: data structures", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html", note: "Lists, comprehensions, tuples, sets and dictionaries." }, { title: "collections: container datatypes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html", note: "The specialised containers." }],
});
