// Module 13, Lesson 77: deque, OrderedDict, ChainMap and choosing a collection.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m13-deque-chainmap", n: 77, module: 13,
  title: "The collections module (2): deque, OrderedDict, ChainMap and choosing well",
  subtitle: "deque, OrderedDict, ChainMap, and collection selection and performance",
  intro: "Three more containers complete the tour of collections: a double-ended queue that is fast at both ends, a dictionary that cares about order when it compares, and a view that layers several dictionaries into one. After them comes the question that matters most in practice: given a job, which collection should you pick, and what does that choice cost?",
  objectives: ["Use a deque as a queue, a stack and a sliding window", "Explain what OrderedDict still does that dict does not", "Use a ChainMap to layer settings", "Compare the cost of common operations on list, deque, set and dict", "Choose a collection for a given job"],
  parts: [
    part("deque", "deque: fast at both ends", 3,
      p("A list is quick at its end, but slow at the front, because removing the first item shifts all the others along. A deque, pronounced “deck”, is built to add and remove at either end quickly. With a maxlen it also keeps only the newest items, which makes it ideal for a sliding window."),
      code(`from collections import deque

d = deque([1, 2, 3], maxlen=3)
d.append(4)
print(d)
d.appendleft(0)
print(d)
d.rotate(1)
print(d)
print(d.popleft())`, `deque([2, 3, 4], maxlen=3)
deque([0, 2, 3], maxlen=3)
deque([3, 0, 2], maxlen=3)
3`, { filename: "deque.py", note: "With maxlen=3, adding on one side pushes an item off the other. rotate(1) moves every item one place to the right." }),
      p("The Python documentation says that appends and pops on either side of a deque have about the same, constant, cost. The tutorial warns that using a list as a queue is inefficient for the opposite reason: popping from the front has to shift every other item."),
      code(`from collections import deque

last_three = deque(maxlen=3)
for line in ["a", "b", "c", "d", "e"]:
    last_three.append(line)
print(list(last_three))`, "['c', 'd', 'e']", { filename: "window.py", note: "This is a neat way to remember only the last few lines of something." }),
    ),
    part("ordered", "OrderedDict: when order counts", 3,
      p("Since Python 3.7 an ordinary dict remembers the order in which keys were added. OrderedDict is older, and it is still useful for two differences. Two OrderedDict objects are equal only if their keys are in the same order, and it has move_to_end for reordering."),
      code(`from collections import OrderedDict

a = OrderedDict(x=1, y=2)
b = OrderedDict(y=2, x=1)
print(a == b, dict(a) == dict(b))

a.move_to_end("x")
print(list(a))
print(a.popitem(last=False))`, `False True
['y', 'x']
('y', 2)`, { filename: "ordered.py", note: "Plain dictionaries ignore order when comparing, so dict(a) == dict(b) is True. popitem(last=False) removes the oldest item." }),
    ),
    part("chainmap", "ChainMap: layers of dictionaries", 3,
      p("A ChainMap joins several dictionaries into one view, without copying. A lookup tries each dictionary in turn, and the first match wins. Writes go to the first one. It suits layered settings: your own over the defaults."),
      code(`from collections import ChainMap

defaults = {"colour": "red", "size": 1}
user = {"size": 5}
settings = ChainMap(user, defaults)

print(settings["size"], settings["colour"])
settings["theme"] = "dark"
print(user)
print(sorted(settings))`, `5 red
{'size': 5, 'theme': 'dark'}
['colour', 'size', 'theme']`, { filename: "chainmap.py", note: "size comes from the user layer, and colour falls through to the defaults. The new theme went into user, the first dictionary." }),
    ),
    part("choose", "Choosing a collection", 4,
      p("Most choices come down to what you do most often with the data. The table gives the usual cost of the common operations. Here, constant means that the time does not depend on how many items there are, and linear means that it grows in proportion."),
      table(["Add at the end", "Add or remove at the front", "Find a value", "Keeps order"], ["list", "constant", "linear", "linear", "yes"], ["deque", "constant", "constant", "linear", "yes"], ["set", "constant", "not applicable", "constant", "no"], ["dict (by key)", "constant", "not applicable", "constant", "insertion order"]),
      p("These are typical costs for CPython, and the set and dict figures are averages. They explain the common advice: if you test membership often in a big collection, use a set or a dictionary and not a list, and if you take items from the front, use a deque."),
      code(`names = ["asha", "ravi", "mei"]
as_set = set(names)

print("mei" in names)
print("mei" in as_set)`, `True
True`, { filename: "membership.py", note: "Both answer the same. The list checks its items one by one, and the set goes straight to the right place." }),
      table(["Reach for"], ["A queue or sliding window", "deque"], ["Count things", "Counter"], ["Group by a key", "defaultdict(list)"], ["A named record", "namedtuple, or a dataclass"], ["Layered settings", "ChainMap"], ["A fast yes-or-no on a big collection", "set"], ["Anything else", "list or dict"]),
    ),
  ],
  mistakes: [
    t("Using a list as a queue", "list.pop(0) shifts every item. Use a deque and popleft."),
    t("Forgetting that maxlen throws items away", "A full bounded deque drops the item at the other end without a warning."),
    t("Indexing deep into a deque", "Access in the middle of a deque is slower than in a list. It is for the ends."),
    t("Testing membership in a big list in a loop", "Convert it to a set first, if the items are hashable."),
    t("Assuming a ChainMap copies", "It is a view. Changing a layer changes what the ChainMap shows."),
  ],
  exercises: [
    ex("predict-deque", "predict", "What is left?", "What does this print?",
      `from collections import deque

d = deque(maxlen=2)
for n in [1, 2, 3, 4]:
    d.append(n)
print(list(d))`, "[3, 4]", ["Only the newest two fit."],
      `from collections import deque

d = deque(maxlen=2)
for n in [1, 2, 3, 4]:
    d.append(n)
print(list(d))`, "Each append beyond two items pushes the oldest off the left end.", { filename: "e1.py" }),
    ex("predict-chain", "predict", "Which layer answers?", "What does this print?",
      `from collections import ChainMap

a = {"x": 1}
b = {"x": 2, "y": 3}
c = ChainMap(a, b)
print(c["x"], c["y"], len(c))`, "1 3 2", ["The first dictionary that has the key wins.", "len counts distinct keys."],
      `from collections import ChainMap

a = {"x": 1}
b = {"x": 2, "y": 3}
c = ChainMap(a, b)
print(c["x"], c["y"], len(c))`, "x is found in a first. y is only in b. The ChainMap has two distinct keys.", { filename: "e2.py" }),
    ex("fix-queue", "fix", "A slow queue", "This queue works, but pop(0) is slow for a long queue. Change it to use a deque so that it still prints a, b.",
      `queue = ["a", "b", "c"]
print(queue.pop(0), queue.pop(0))`, "a b", ["Import deque from collections.", "The method that removes from the left is popleft."],
      `from collections import deque

queue = deque(["a", "b", "c"])
print(queue.popleft(), queue.popleft())`, "popleft takes constant time. pop(0) on a list moves every other item one place.", { filename: "e3.py", verify: false, reason: "The starting code works, and is only slow." }),
    ex("complete-ordered", "complete", "Move to the end", "Replace the underscores so that the first item moves to the end. It should print ['b', 'c', 'a'].",
      `from collections import OrderedDict

d = OrderedDict.fromkeys("abc")
d.___("a")
print(list(d))`, "['b', 'c', 'a']", ["The method name says move and end."],
      `from collections import OrderedDict

d = OrderedDict.fromkeys("abc")
d.move_to_end("a")
print(list(d))`, "move_to_end puts an existing key last, which a plain dict cannot do directly.", { filename: "e4.py" }),
    ex("build-recent", "build", "Remember the last few", "Write a class Recent that keeps the last n items added to it. Recent(2) after add(1), add(2), add(3) shows [2, 3] from items(). Use a deque.",
      `from collections import deque

class Recent:
    ...

r = Recent(2)
for n in (1, 2, 3):
    r.add(n)
print(r.items())`, "[2, 3]", ["deque(maxlen=n) throws away the oldest for you."],
      `from collections import deque

class Recent:
    """Remembers the last n items added."""

    def __init__(self, n):
        self._items = deque(maxlen=n)

    def add(self, item):
        self._items.append(item)

    def items(self):
        return list(self._items)

r = Recent(2)
for n in (1, 2, 3):
    r.add(n)
print(r.items())`, "The bound does the work, and the class only has to expose it. The deque is hidden inside, as in the composition lesson.", { filename: "e5.py", starter: `from collections import deque\n\n\nclass Recent:\n    """Remembers the last n items added."""\n    ...`, tests: `def test_keeps_last_n(self):\n    r = ex.Recent(2)\n    for n in (1, 2, 3):\n        r.add(n)\n    self.assertEqual(r.items(), [2, 3])\n\ndef test_fewer_than_n(self):\n    r = ex.Recent(5)\n    r.add("a")\n    self.assertEqual(r.items(), ["a"])\n\ndef test_returns_a_list(self):\n    self.assertIsInstance(ex.Recent(1).items(), list)` }),
    ex("challenge-settings", "challenge", "Layered configuration", "Write build_config(defaults, file_values, command_line) that returns a ChainMap, in which the command-line values override the file values, which override the defaults. build_config({\"a\": 1, \"b\": 1}, {\"b\": 2}, {\"a\": 3}) gives a ChainMap whose a is 3 and b is 2.",
      `from collections import ChainMap

def build_config(defaults, file_values, command_line):
    ...

config = build_config({"a": 1, "b": 1}, {"b": 2}, {"a": 3})
print(config["a"], config["b"])`, "3 2", ["The first dictionary in a ChainMap wins.", "List the highest priority first."],
      `from collections import ChainMap

def build_config(defaults, file_values, command_line):
    """Layer the settings: command line over file over defaults."""
    return ChainMap(command_line, file_values, defaults)

config = build_config({"a": 1, "b": 1}, {"b": 2}, {"a": 3})
print(config["a"], config["b"])`, "The order of the arguments to ChainMap is the order of priority, and nothing is copied.", { filename: "e6.py", starter: `from collections import ChainMap\n\n\ndef build_config(defaults, file_values, command_line):\n    """Layer the settings: command line over file over defaults."""\n    ...`, tests: `def test_priority(self):\n    config = ex.build_config({"a": 1, "b": 1}, {"b": 2}, {"a": 3})\n    self.assertEqual((config["a"], config["b"]), (3, 2))\n\ndef test_falls_back_to_defaults(self):\n    config = ex.build_config({"x": 9}, {}, {})\n    self.assertEqual(config["x"], 9)\n\ndef test_inputs_not_changed(self):\n    defaults = {"a": 1}\n    config = ex.build_config(defaults, {}, {})\n    config["b"] = 2\n    self.assertEqual(defaults, {"a": 1})` }),
  ],
  takeaways: ["A deque adds and removes quickly at both ends, and maxlen makes a sliding window.", "OrderedDict compares order and has move_to_end. A plain dict already remembers insertion order.", "ChainMap layers dictionaries without copying, and the first one wins on a lookup.", "Choose by the operation you do most: membership in a set, queue operations in a deque, counting in a Counter.", "Start simple with a list or a dict, and change only when an operation is clearly too slow."],
  next: { id: "m13-review", connection: "That completes the lessons. The review checks the whole module, with a mini project, a real-world case and a quiz." },
  references: [{ title: "collections: container datatypes", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html", note: "deque, OrderedDict and ChainMap." }, { title: "Python tutorial: using lists as queues", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-queues", note: "Why a list is slow as a queue, and what to use instead." }],
});
