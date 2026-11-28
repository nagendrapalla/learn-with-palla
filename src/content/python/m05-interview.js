import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m05-interview", module: 5,
  title: "Module 5 interview questions: Python Data Structures",
  about: "strings, lists, tuples, sets and dictionaries",
  basic: [
    a("What is the difference between a list and a tuple?", "basic", ["A list is mutable: you can add, remove and change items. A tuple is immutable, so it is fixed once created. Tuples suit small groups of related values and can be dictionary keys when their items are hashable."]),
    a("What is the difference between a list and a set?", "basic", ["A list is ordered, indexed and can hold duplicates. A set is unordered, has no index, holds unique items, and tests membership very quickly."]),
    a("How do you reverse a string?", "basic", ["Slice it with a step of -1."], code("print(\"python\"[::-1])", "nohtyp")),
    a("How do you remove duplicates from a list?", "basic", ["Convert it to a set, which drops repeats, though it loses the order. To keep the order, use list(dict.fromkeys(items))."], code("print(list(dict.fromkeys([3, 1, 3, 2, 1])))", "[3, 1, 2]")),
    a("What does the get method of a dictionary do?", "basic", ["It returns the value for a key, or a default (None unless you give one) when the key is missing, so it never raises a KeyError."]),
    a("How do you join a list of strings?", "basic", ["Call join on the separator: \", \".join(items). All the items must be strings."]),
  ],
  intermediate: [
    a("What is the difference between append and extend?", "intermediate", ["append adds its argument as one item. extend adds each item of an iterable. Appending a list puts the whole list in as a single item."], code("a = [1]\na.append([2, 3])\nb = [1]\nb.extend([2, 3])\nprint(a, b)", "[1, [2, 3]] [1, 2, 3]")),
    a("What is the difference between sort() and sorted()?", "intermediate", ["sort() sorts a list in place and returns None. sorted() accepts any iterable and returns a new sorted list. Both take key= and reverse=."]),
    a("What is a list comprehension, and when should you avoid one?", "intermediate", ["A one-line way to build a list from an iterable, with an optional condition: [x * x for x in nums if x > 0]. Avoid it when it needs several conditions or nested loops, because a normal loop is clearer then."]),
    a("What is the difference between remove, pop and del on a list?", "intermediate", ["remove deletes the first item equal to a value. pop deletes by position and returns the item, defaulting to the last. del deletes by position or by slice and returns nothing."]),
    a("What does unpacking do?", "intermediate", ["It assigns the items of a sequence to several names at once, as in x, y = point. A starred name collects the rest: first, *rest = items. It is how swaps and loops over pairs work."], code("first, *rest = [1, 2, 3]\nprint(first, rest)", "1 [2, 3]")),
    a("Can a dictionary have two equal keys?", "intermediate", ["No. Keys are unique, so assigning to an existing key replaces its value. Keys must be hashable."]),
    a("Are dictionaries ordered?", "intermediate", ["Since Python 3.7 the language guarantees that a dictionary keeps its entries in the order they were first inserted. Lookup is still by key, never by position."]),
  ],
  advanced: [
    a("Why must dictionary keys and set items be hashable?", "advanced", ["Because they are stored and found by their hash. If a key could change, its hash would change, and it would be lost in the wrong place. Immutable objects such as numbers, text and tuples of those are hashable. Lists, sets and dictionaries are not."]),
    a("Why is checking membership in a set faster than in a list?", "advanced", ["A set computes the hash of the item and goes straight to the place it would be stored, which takes about the same time whatever its size. A list compares the item with its elements one by one, so the time grows with the list."]),
    a("What is the shared-rows bug in [[0] * 3] * 3?", "advanced", ["The outer * 3 repeats a reference to the same inner list three times, so the three rows are one object, and changing one changes all. Build each row separately: [[0] * 3 for _ in range(3)]."]),
    a("What is a shallow copy, and when does it matter?", "advanced", ["copy() or a slice makes a new outer list whose items are the same objects. For a list of numbers it is enough. For a list of lists, the inner lists are still shared, so you need a deep copy, from the copy module, to separate them."]),
    a("Why did Python start randomizing string hashes?", "advanced", ["To defend against hash-collision denial-of-service attacks, where an attacker sends keys chosen to collide and makes dictionary insertion very slow. Python 3.3 made randomization the default, so each process uses a different seed, and PYTHONHASHSEED can fix it for testing."]),
    a("How do you choose between a list, a tuple, a set and a dictionary?", "advanced", ["Ask how you reach items and whether they change. Use a list for an ordered, changing sequence, a tuple for a small fixed group, a set for uniqueness and fast membership, and a dictionary to look values up by key. If you ask “is it in there?” a lot, prefer a set or dictionary."]),
  ],
  takeaways: ["Know what each collection is for, and how it is accessed.", "Strings and tuples are immutable, lists and dictionaries are mutable, and sets are mutable but their items are not.", "In-place list methods return None.", "Sets and dictionaries use hashing, which makes lookups fast and needs hashable keys.", "Shared references and shallow copies cause most collection bugs."],
  references: [{ title: "Python tutorial: data structures", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html", note: "Lists, tuples, sets and dictionaries." }, { title: "oCERT-2011-003: multiple implementations denial-of-service via hash algorithm collision", author: "oCERT", url: "https://www.ocert.org/advisories/ocert-2011-003.html", note: "The advisory behind hash randomization." }],
});
