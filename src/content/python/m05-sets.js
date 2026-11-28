// Module 5, Lesson 28: Sets: collections with no duplicates.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-sets", n: 28, module: 5,
  title: "Sets: collections with no duplicates",
  subtitle: "Introduction to sets, creating, adding and removing elements",
  intro: "A set holds distinct items, with no order and no repeats. That sounds odd, but it describes a lot of real questions: which different words appear in this text, has this id been seen before, who is on both lists. A set answers them quickly and in very little code.",
  objectives: ["Create a set, and an empty one correctly", "Explain why a set has no order, no index and no duplicates", "Add and remove items, and say how remove and discard differ", "Test membership, which is fast", "Remove duplicates from a list, knowing what it costs"],
  parts: [
    part("create", "Creating a set", 3,
      p("A set is written with braces and commas, or made from any sequence with set(). Repeats are dropped at once. An empty pair of braces is a dictionary, not a set, so an empty set has to be written set()."),
      code(`colours = {"red", "green", "red", "blue"}
print(len(colours))
letters = set("banana")
print(sorted(letters))
empty = set()
print(type({}).__name__, type(empty).__name__)`, `3
['a', 'b', 'n']
dict set`, { filename: "create.py", note: "sorted() gives a list, in order, so the output is predictable. A set on its own has no order, so never rely on the order it prints in." }),
      p("A set has no index, so colours[0] is a TypeError. You can loop over a set, and ask whether something is in it, and that is the main use."),
    ),
    part("change", "Adding and removing", 3,
      table(["Does", "If missing"], ["add(x)", "Add an item. Nothing happens if it is already there", "-"], ["remove(x)", "Remove an item", "KeyError"], ["discard(x)", "Remove an item if it is there", "No error"], ["pop()", "Remove and return some item", "KeyError if empty"], ["clear()", "Remove everything", "-"]),
      code(`seen = {1, 2}
seen.add(3)
seen.add(2)
seen.discard(10)
seen.remove(1)
print(sorted(seen))`, "[2, 3]", { filename: "change.py", note: "Adding 2 again did nothing, since 2 was already there." }),
      p("pop removes an arbitrary item, which is rarely what you want. Use discard when an item may be missing, and remove when its absence would be a bug you want to hear about."),
    ),
    part("fast", "Membership, and removing duplicates", 4,
      p("A set finds out whether an item is in it almost instantly, however many items there are, because it uses the hashing idea that dictionaries share. For a list, the same question means looking at items one by one. For a large collection the difference is dramatic."),
      code(`allowed = {"admin", "editor", "viewer"}
role = "editor"
print(role in allowed)
print("guest" in allowed)`, `True
False`, { filename: "member.py" }),
      p("The quickest way to drop duplicates from a list is to pass it through set. The price is that the original order is lost."),
      code(`names = ["ana", "bo", "ana", "cy", "bo"]
unique = set(names)
print(len(unique), sorted(unique))`, "3 ['ana', 'bo', 'cy']", { filename: "dedupe.py" }),
      p("To keep the first appearance order, a dictionary does the job, because it remembers the order in which keys were added: list(dict.fromkeys(names)). Lesson 30 explains dictionaries."),
      warn("Items must be hashable", "A set can hold numbers, text and tuples, but not lists or other sets, because they can change. {[1, 2]} is a TypeError: unhashable type."),
      under("Why a set cannot promise an order", p("A set stores its items by their hash, a number worked out from the value, and places them in a table according to that number. The position depends on the hash, not on when the item was added, so there is no order to promise. For text, the hash is also different from one run of Python to the next, on purpose, which this module’s review explains.")),
    ),
  ],
  mistakes: [
    t("Writing {} for an empty set", "That is an empty dictionary. Use set()."),
    t("Expecting an order or an index", "Sets have neither. Use sorted(a_set) for a list in order."),
    t("Using remove on an item that may not be there", "It raises a KeyError. Use discard."),
    t("Putting a list in a set", "A list is unhashable. Use a tuple instead."),
    t("Relying on the printed order of a set", "It can differ from one run to the next."),
  ],
  exercises: [
    ex("predict-dupes", "predict", "How many?", "What does this print?",
      `s = {1, 2, 2, 3, 3, 3}
s.add(4)
s.add(1)
print(len(s))`, "4", ["Duplicates are dropped as they arrive."],
      `s = {1, 2, 2, 3, 3, 3}
s.add(4)
s.add(1)
print(len(s))`, "The set is {1, 2, 3}. Adding 4 makes four items, and adding 1 again changes nothing.", { filename: "e1.py" }),
    ex("predict-discard", "predict", "Remove and discard", "What does this print?",
      `s = {"a", "b"}
s.discard("z")
s.remove("a")
print(sorted(s))`, "['b']", ["Does discard complain about a missing item?"],
      `s = {"a", "b"}
s.discard("z")
s.remove("a")
print(sorted(s))`, "discard is quiet when the item is missing. remove takes out a, leaving b.", { filename: "e2.py" }),
    ex("fix-empty", "fix", "An empty set", "This should print set, but it prints dict. Fix it.",
      `empty = {}
print(type(empty).__name__)`, "set", ["Empty braces mean a dictionary."],
      `empty = set()
print(type(empty).__name__)`, "Only set() makes an empty set. {} was reserved for dictionaries before sets had braces.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-dedupe", "complete", "Count the different words", "Replace the underscores so the program prints the number of different words.",
      `words = ["to", "be", "or", "not", "to", "be"]
print(len(___(words)))`, "4", ["The function that makes a set from a list."],
      `words = ["to", "be", "or", "not", "to", "be"]
print(len(set(words)))`, "set(words) keeps one of each, and len counts them: to, be, or, not.", { filename: "e4.py" }),
    ex("build-first-repeat", "build", "The first repeated item", "Given values = [3, 7, 1, 7, 3], print the first value that appears for the second time. Use a loop and a set called seen. It should print 7.",
      `values = [3, 7, 1, 7, 3]
# remember what you have seen`, "7", ["For each value, check whether it is in seen. If so, print it and stop.", "Otherwise add it to seen."],
      `values = [3, 7, 1, 7, 3]
seen = set()
for value in values:
    if value in seen:
        print(value)
        break
    seen.add(value)`, "Checking membership in a set is fast, which is why this is the standard way to find duplicates in one pass.", { filename: "e5.py" }),
    ex("challenge-order", "challenge", "Deduplicate and keep the order", "Remove duplicates from [\"b\", \"a\", \"b\", \"c\", \"a\"] without losing the order of first appearance, and print the list. It should print ['b', 'a', 'c']. A loop with a set will do, and so will dict.fromkeys.",
      `items = ["b", "a", "b", "c", "a"]
# keep first appearances in order`, "['b', 'a', 'c']", ["Build a result list, adding only items you have not seen.", "Or: list(dict.fromkeys(items))."],
      `items = ["b", "a", "b", "c", "a"]
print(list(dict.fromkeys(items)))`, "A dictionary keeps the order in which keys were first added, and has one entry per key, so its keys are the unique items in order.", { filename: "e6.py" }),
  ],
  takeaways: ["A set holds distinct, hashable items with no order and no index.", "{} is an empty dictionary. An empty set is set().", "add, remove, discard, pop and clear change a set. discard does not complain about a missing item.", "in on a set is fast. set(list) removes duplicates but loses the order.", "Never rely on the order a set prints in."],
  next: { id: "m05-set-operations", connection: "A set is more than a bag of items. Next you combine sets to answer questions about what they share and where they differ." },
  references: [{ title: "Python tutorial: sets", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#sets", note: "Creating sets and set operations." }],
});
