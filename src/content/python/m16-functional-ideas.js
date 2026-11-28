// Module 16, Lesson 88: Pure functions and immutability.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m16-functional-ideas", n: 88, module: 16,
  title: "Thinking functionally: pure functions and immutability",
  subtitle: "Introduction to functional programming, pure functions, immutability and side effects",
  intro: "Functional programming is a style that builds programs from functions that only compute: they take values in, give a value back, and change nothing else. Python is not a purely functional language, and does not try to be, but it borrows the best habits of the style, and they make code easier to test, to reason about and to run in parallel. This lesson introduces the two core ideas, purity and immutability, and how to keep side effects at the edges.",
  objectives: ["Define a pure function and name the things that make one impure", "Rewrite a function that mutates its argument so that it returns a new value", "Use immutable values and build new ones from old ones", "Separate a program’s calculations from its side effects", "Say what you gain from purity, and what it costs"],
  parts: [
    part("pure", "Pure functions", 3,
      p("A function is pure if two things are true. The same arguments always give the same result, and calling it changes nothing outside itself. Nothing is printed, written, stored, or modified, and nothing outside the arguments is read."),
      code(`def add_item_impure(items, item):
    items.append(item)
    return items

def add_item_pure(items, item):
    return items + [item]

original = [1]
print(add_item_pure(original, 2), original)

add_item_impure(original, 3)
print(original)`, `[1, 2] [1]
[1, 3]`, { filename: "pure.py", note: "The pure version leaves original alone and returns a new list. The impure version changed the list that the caller passed in, which is a side effect." }),
      table(["Example"], ["Changing an argument", "items.append(x) on a list that was passed in"], ["Changing a global", "global counter; counter += 1"], ["Doing input or output", "print, input, reading a file, a network call"], ["Reading something that changes", "the clock, a random number, a global variable"]),
      p("Impure functions are not bad. A program that does nothing visible is of no use. But the more of your logic sits in pure functions, the more of it you can test with one call and one comparison."),
    ),
    part("why", "What purity buys you", 3,
      ul(
        t("Easy tests", "A pure function needs no set-up and no clean-up. Call it, and compare the result."),
        t("Easy reasoning", "You can read a call and know what it does from its arguments alone. Anything can be replaced by its result, which is called referential transparency."),
        t("Safe caching", "Because the answer depends only on the arguments, it can be remembered. functools.lru_cache is only correct for pure functions."),
        t("Safe parallelism", "Functions that share nothing cannot interfere with each other when they run at the same time."),
      ),
      code(`def area(width, height):
    return width * height

print(area(3, 4) + area(3, 4) == 2 * 12)`, "True", { filename: "transparent.py", note: "Any call to area(3, 4) can be replaced by 12 without changing the program." }),
    ),
    part("immutability", "Immutable values", 3,
      p("The partner of purity is immutability: values that cannot be changed once made. You have used these since Module 2, since numbers, strings, tuples and frozensets cannot be changed. To get a different value, you build a new one."),
      code(`point = (1, 2)
moved = (point[0] + 1, point[1])
print(point, moved)

try:
    point[0] = 9
except TypeError:
    print("tuples cannot be changed")

settings = {"theme": "light", "size": 1}
new_settings = {**settings, "theme": "dark"}
print(settings, new_settings)`, `(1, 2) (2, 2)
tuples cannot be changed
{'theme': 'light', 'size': 1} {'theme': 'dark', 'size': 1}`, { filename: "immutable.py", note: "A dictionary can be changed, but copying it with ** and overriding one key gives a new one, and leaves the old one as it was." }),
      p("Several everyday tools already work this way. sorted(items) gives a new sorted list, where items.sort() changes the old one. The + operator on lists and strings builds a new one, and str methods such as upper() return a new string."),
      code(`names = ["asha", "ravi"]
print(sorted(names, reverse=True), names)
print("hello".upper(), tuple(names) + ("mei",))`, `['ravi', 'asha'] ['asha', 'ravi']
HELLO ('asha', 'ravi', 'mei')`, { filename: "new_values.py" }),
    ),
    part("edges", "Side effects at the edges", 3,
      p("Real programs must read input and print results. The practical approach is to keep the effects in a thin layer at the outside, and put the decisions in pure functions in the middle. The outer layer collects data and shows results, and the inner part only computes."),
      code(`def total_with_tax(prices, rate):
    return round(sum(prices) * (1 + rate), 2)

def main():
    prices = [9.5, 20.0, 5.5]
    print(f"Total: {total_with_tax(prices, 0.1)}")

main()`, "Total: 38.5", { filename: "edges.py", note: "total_with_tax can be tested without printing anything. Only main has a side effect." }),
      note("A balanced view", "Purity has a cost. Copying a large list on every change is slower than changing it in place, and some problems, such as a game with a lot of changing state, are easier to write with mutation. Use purity where it helps most: for calculations and for anything you want to test, cache or run in parallel."),
    ),
  ],
  mistakes: [
    t("Changing an argument and also returning it", "Callers do not expect the list they passed in to change. Either mutate and return None, as list.sort does, or return a new object."),
    t("Hidden inputs", "A function that reads a global or the time is hard to test, since its result depends on more than its arguments."),
    t("Mixing calculation and printing", "A function that works out a total and prints it cannot be reused for anything else. Return the value and print outside."),
    t("Believing that purity is all or nothing", "A program is a mix. Make the middle pure, and let the edges do the work."),
    t("Copying everything all the time", "If the data is large and the code is hot, measure first. Purity is a default, not a rule."),
  ],
  exercises: [
    ex("predict-mutation", "predict", "Who changed the list?", "What does this print?",
      `def add(items, item):
    items.append(item)

def added(items, item):
    return items + [item]

a = [1]
b = added(a, 2)
add(a, 3)
print(a, b)`, "[1, 3] [1, 2]", ["added builds a new list, and add changes the old one."],
      `def add(items, item):
    items.append(item)

def added(items, item):
    return items + [item]

a = [1]
b = added(a, 2)
add(a, 3)
print(a, b)`, "b was built from a while a was still [1]. Then add changed a in place, so b is not affected.", { filename: "e1.py" }),
    ex("predict-dict", "predict", "Old and new settings", "What does this print?",
      `base = {"a": 1}
extra = {**base, "b": 2}
extra["a"] = 99
print(base, extra)`, "{'a': 1} {'a': 99, 'b': 2}", ["The ** copies the items into a new dictionary."],
      `base = {"a": 1}
extra = {**base, "b": 2}
extra["a"] = 99
print(base, extra)`, "extra is a separate dictionary, so changing it leaves base alone.", { filename: "e2.py" }),
    ex("fix-mutating", "fix", "A function that damages its input", "Calling doubled(numbers) should leave numbers alone, and print [1, 2, 3] [2, 4, 6]. It changes the original. Fix it without changing the call.",
      `def doubled(items):
    for i in range(len(items)):
        items[i] *= 2
    return items

numbers = [1, 2, 3]
result = doubled(numbers)
print(numbers, result)`, "[1, 2, 3] [2, 4, 6]", ["Build a new list, instead of changing the one you were given.", "A list comprehension is the shortest way."],
      `def doubled(items):
    return [item * 2 for item in items]

numbers = [1, 2, 3]
result = doubled(numbers)
print(numbers, result)`, "The comprehension builds a new list, so the caller’s list stays as it was.", { filename: "e3.py", verify: false, reason: "The starting code prints the wrong thing on purpose." }),
    ex("complete-copy", "complete", "A new dictionary with one change", "Replace the underscores so that user2 has a new age but user stays unchanged. It should print 30 31.",
      `user = {"name": "Asha", "age": 30}
user2 = {___user, "age": 31}
print(user["age"], user2["age"])`, "30 31", ["Two stars spread a dictionary into a new one."],
      `user = {"name": "Asha", "age": 30}
user2 = {**user, "age": 31}
print(user["age"], user2["age"])`, "The later key wins, so age is replaced in the new dictionary only.", { filename: "e4.py" }),
    ex("build-with-discount", "build", "A pure discount", "Write with_discount(order, percent) that returns a new dictionary equal to the order, but with the key total reduced by the percentage, rounded to two places. The order passed in must not change. with_discount({\"id\": 1, \"total\": 200.0}, 10) has a total of 180.0.",
      `def with_discount(order, percent):
    ...

order = {"id": 1, "total": 200.0}
print(with_discount(order, 10), order)`, "{'id': 1, 'total': 180.0} {'id': 1, 'total': 200.0}", ["Copy with ** and override total.", "The new total is total * (100 - percent) / 100."],
      `def with_discount(order, percent):
    """Return a new order with the total reduced by percent."""
    return {**order, "total": round(order["total"] * (100 - percent) / 100, 2)}

order = {"id": 1, "total": 200.0}
print(with_discount(order, 10), order)`, "The function reads its argument and returns a new value, so it is pure.", { filename: "e5.py", starter: `def with_discount(order, percent):\n    """Return a new order with the total reduced by percent."""\n    ...`, tests: `def test_discount(self):\n    self.assertEqual(ex.with_discount({"id": 1, "total": 200.0}, 10), {"id": 1, "total": 180.0})\n\ndef test_original_unchanged(self):\n    order = {"id": 1, "total": 50.0}\n    ex.with_discount(order, 50)\n    self.assertEqual(order, {"id": 1, "total": 50.0})\n\ndef test_zero_percent(self):\n    self.assertEqual(ex.with_discount({"total": 9.99}, 0)["total"], 9.99)\n\ndef test_rounding(self):\n    self.assertEqual(ex.with_discount({"total": 10.0}, 33)["total"], 6.7)` }),
    ex("challenge-set-in", "challenge", "Change one nested value without changing the original", "Write set_in(config, section, key, value) that returns a new configuration, a dictionary of dictionaries, with config[section][key] set to value. The original config and its inner dictionaries must not be changed, and other sections should be kept. If the section does not exist yet, it is created.",
      `def set_in(config, section, key, value):
    ...

config = {"ui": {"theme": "light"}, "net": {"port": 80}}
new = set_in(config, "ui", "theme", "dark")
print(new["ui"], config["ui"], new["net"] == config["net"])`, "{'theme': 'dark'} {'theme': 'light'} True", ["Build the new inner dictionary from the old one, or from an empty one if there is none.", "Then build the new outer dictionary with that section replaced."],
      `def set_in(config, section, key, value):
    """Return a new config with config[section][key] set to value."""
    inner = {**config.get(section, {}), key: value}
    return {**config, section: inner}

config = {"ui": {"theme": "light"}, "net": {"port": 80}}
new = set_in(config, "ui", "theme", "dark")
print(new["ui"], config["ui"], new["net"] == config["net"])`, "Each level that changes is copied, and every part that does not change is shared. Copying only the path to the change is how immutable data structures stay efficient.", { filename: "e6.py", starter: `def set_in(config, section, key, value):\n    """Return a new config with config[section][key] set to value."""\n    ...`, tests: `def test_sets_value(self):\n    config = {"ui": {"theme": "light"}, "net": {"port": 80}}\n    new = ex.set_in(config, "ui", "theme", "dark")\n    self.assertEqual(new["ui"], {"theme": "dark"})\n    self.assertEqual(new["net"], {"port": 80})\n\ndef test_original_unchanged(self):\n    config = {"ui": {"theme": "light"}}\n    ex.set_in(config, "ui", "theme", "dark")\n    self.assertEqual(config, {"ui": {"theme": "light"}})\n\ndef test_creates_section(self):\n    self.assertEqual(ex.set_in({}, "ui", "theme", "dark"), {"ui": {"theme": "dark"}})` }),
  ],
  takeaways: ["A pure function gives the same result for the same arguments, and changes nothing outside itself.", "Changing an argument, a global, doing input or output, and reading the clock all make a function impure.", "Pure functions are easy to test, reason about, cache and run in parallel.", "Immutable values are never changed. You build a new one, with tuples, ** and sorted.", "Keep side effects in a thin outer layer, and put the calculations in pure functions."],
  next: { id: "m16-map-filter-reduce", connection: "You know the ideas. Next you meet the built-in tools for transforming whole collections without writing loops." },
  references: [{ title: "Python HOWTO: functional programming", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/functional.html", note: "An introduction to the functional style in Python." }, { title: "Python glossary: immutable", author: "Python Software Foundation", url: "https://docs.python.org/3/glossary.html#term-immutable", note: "Which built-in types cannot be changed." }],
});
