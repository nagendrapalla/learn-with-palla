// Module 5, Lesson 27: Tuples: fixed groups of values.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-tuples", n: 27, module: 5,
  title: "Tuples: fixed groups of values",
  subtitle: "Tuples: creation, indexing, slicing, packing, unpacking and methods",
  intro: "A tuple is like a list that cannot be changed. That sounds like a limitation, and it is the point: a tuple is the right type for a small group of values that belong together, such as a point or a date, and its fixed nature lets Python use it in places a list cannot go. You have already seen tuples without being told.",
  objectives: ["Create a tuple, including a one-item tuple", "Index and slice a tuple as you would a list", "Pack and unpack values, and use unpacking to swap and to split", "Use the two tuple methods, count and index", "Choose a tuple rather than a list"],
  parts: [
    part("create", "Creating tuples", 3,
      p("A tuple is written with commas, usually inside parentheses. It is the commas that make it a tuple, not the brackets. An empty tuple is (), and a tuple of one item needs a trailing comma, because (5) is just the number 5 in brackets."),
      code(`point = (3, 4)
colours = "red", "green", "blue"
empty = ()
single = (5,)
not_a_tuple = (5)
print(point, colours)
print(type(single).__name__, type(not_a_tuple).__name__)`, `(3, 4) ('red', 'green', 'blue')
tuple int`, { filename: "create.py" }),
      p("Indexing, slicing, len, in and looping all work exactly as they do for a list. Only changing is forbidden."),
      code(`point = (3, 4, 5)
print(point[0], point[-1], point[1:])
point[0] = 9`, undefined, { filename: "frozen.py", verify: false, reason: "Ends in an error on purpose." }),
      repl(`>>> point = (3, 4, 5)
>>> point[0] = 9
TypeError: 'tuple' object does not support item assignment`, { verify: false, reason: "Shows an error message." }),
    ),
    part("unpack", "Packing and unpacking", 4,
      p("Writing several values with commas packs them into a tuple. The reverse, unpacking, assigns the items of a tuple to several names at once. The number of names must match the number of items."),
      code(`point = (3, 4)
x, y = point
print(x, y)

name, age, city = ("Asha", 30, "Pune")
print(f"{name} lives in {city}")`, `3 4
Asha lives in Pune`, { filename: "unpack.py" }),
      p("This is the mechanism behind the swap you saw in Lesson 7, a, b = b, a: the right side is a tuple, and it is unpacked into the left. It is also what a for loop does when it takes pairs, as enumerate does."),
      p("A star on one name collects whatever is left into a list, which is handy for splitting the first item from the rest."),
      code(`first, *rest = (1, 2, 3, 4)
print(first, rest)

*body, last = [1, 2, 3, 4]
print(body, last)`, `1 [2, 3, 4]
[1, 2, 3] 4`, { filename: "star.py", note: "Unpacking works on any sequence, not only tuples." }),
    ),
    part("methods", "Methods and what you can store", 3,
      p("A tuple has just two methods, since it cannot change: count and index."),
      code(`values = (2, 5, 2, 7)
print(values.count(2))
print(values.index(7))
print(len(values), 5 in values)`, `2
3
4 True`, { filename: "methods.py" }),
      p("The tuple is immutable, but if an item is itself a mutable object such as a list, that item can still change. The tuple holds the same list, and not a copy of it."),
      code(`record = ("tags", ["a", "b"])
record[1].append("c")
print(record)`, "('tags', ['a', 'b', 'c'])", { filename: "inner.py", note: "The tuple still holds the same list. What cannot change is which objects it holds." }),
      under("Why tuples can be used as dictionary keys", p("A dictionary key has to be hashable, which means its value can never change, so that its hash stays the same. A tuple of numbers and text is hashable, and a list is not. That makes tuples the way to use a pair such as (row, column) as a key. If a tuple contains a list it is no longer hashable.")),
    ),
    part("choose", "Tuple or list?", 1,
      ul(t("Use a tuple", "for a small, fixed group of different things that belong together: a coordinate, a date, a name and an age. Functions return several values as a tuple."), t("Use a list", "for a growing, shrinking or sortable collection of similar things: scores, names, lines.")),
    ),
  ],
  mistakes: [
    t("Forgetting the comma in a one-item tuple", "(5) is a number. Write (5,)."),
    t("Trying to change a tuple", "Build a new one, or use a list if it has to change."),
    t("Unpacking into the wrong number of names", "x, y = (1, 2, 3) is a ValueError. Use a star or match the count."),
    t("Assuming a tuple of lists is frozen", "The tuple cannot change, but the lists inside can."),
  ],
  exercises: [
    ex("predict-unpack", "predict", "Unpack and swap", "What does this print?",
      `a, b, c = (1, 2, 3)
a, c = c, a
print(a, b, c)`, "3 2 1", ["The swap works because the right side is a tuple."],
      `a, b, c = (1, 2, 3)
a, c = c, a
print(a, b, c)`, "After the first line a, b and c are 1, 2 and 3. The swap exchanges a and c.", { filename: "e1.py" }),
    ex("predict-star", "predict", "What did the star collect?", "What does this print?",
      `first, *middle, last = [10, 20, 30, 40, 50]
print(first, middle, last)`, "10 [20, 30, 40] 50", ["The starred name takes everything that the others do not."],
      `first, *middle, last = [10, 20, 30, 40, 50]
print(first, middle, last)`, "first and last take one item each, and middle collects the rest, as a list.", { filename: "e2.py" }),
    ex("fix-single", "fix", "Is it a tuple?", "This should print 1, the length of a one-item tuple, but it prints 3 because Python sees text. Fix it.",
      `item = ("abc")
print(len(item))`, "1", ["Brackets alone do not make a tuple."],
      `item = ("abc",)
print(len(item))`, "The trailing comma is what makes a tuple. Without it, the brackets only group the text.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-unpack", "complete", "Take it apart", "Replace the underscores so the program prints Pune.",
      `person = ("Asha", 30, "Pune")
___, ___, city = person
print(city)`, "Pune", ["Give each of the first two items a name, even if you do not use it."],
      `person = ("Asha", 30, "Pune")
name, age, city = person
print(city)`, "A name can be anything. A common habit is to use _ for an item you will not use.", { filename: "e4.py" }),
    ex("build-minmax", "build", "Smallest and largest", "Given nums = [4, 9, 1, 7], create a tuple called result holding the smallest and the largest, and print it. Use min and max. It should print (1, 9).",
      `nums = [4, 9, 1, 7]
# a tuple of min and max`, "(1, 9)", ["Two values joined with a comma make a tuple."],
      `nums = [4, 9, 1, 7]
result = min(nums), max(nums)
print(result)`, "Returning two values from a calculation as a tuple is the usual way to give back a pair.", { filename: "e5.py" }),
    ex("challenge-grid", "challenge", "A tuple as a key", "Build a dictionary with the pair keys (0, 0) and (1, 2) mapped to the text start and end, and print the value for the key (1, 2). Dictionaries come next, so just follow the shape: {key: value, key: value}.",
      `# keys are tuples`, "end", ["A dictionary is written {key: value, key: value}.", "Look up a value with square brackets and the key."],
      `places = {(0, 0): "start", (1, 2): "end"}
print(places[(1, 2)])`, "A tuple of numbers is hashable, so it can be a key. A list could not be.", { filename: "e6.py" }),
  ],
  takeaways: ["A tuple is an ordered, immutable sequence. The commas make it, and a one-item tuple needs a trailing comma.", "Indexing and slicing work as for a list. Only changing is forbidden.", "Unpacking assigns the items to several names, and a starred name collects the rest.", "count and index are the only methods.", "A tuple of immutable items is hashable, so it can be a dictionary key or a set member."],
  next: { id: "m05-sets", connection: "You have the ordered collections. Next is a different idea: a collection with no order and no duplicates." },
  references: [{ title: "Python tutorial: tuples and sequences", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences", note: "Packing and unpacking." }],
});
