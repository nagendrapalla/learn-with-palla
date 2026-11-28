// Module 5, Lesson 24: Lists: an ordered, changeable collection.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-lists-basics", n: 24, module: 5,
  title: "Lists: an ordered, changeable collection",
  subtitle: "Introduction to lists, creating, indexing, slicing and updating",
  intro: "A list holds any number of values in order, and you can change it after you make it. It is the collection you will reach for first, whether you are keeping scores, names, readings or lines of a file. Most of what you learned about text carries straight over.",
  objectives: ["Create a list, including an empty one and one from another sequence", "Read items by index and take slices, as with text", "Change an item or a slice in place", "Loop over a list and test membership", "Say what it means for a list to be mutable, in practice"],
  parts: [
    part("create", "Creating a list", 2,
      p("A list is written with square brackets and commas. The items can be of any type, and different types can be mixed, though a list of one kind of thing is usually clearest."),
      code(`scores = [90, 72, 85]
mixed = ["Asha", 30, True]
empty = []
letters = list("abc")
print(scores, len(scores))
print(mixed)
print(empty, letters)`, `[90, 72, 85] 3
['Asha', 30, True]
[] ['a', 'b', 'c']`, { filename: "create.py", note: "list() builds a list from any sequence, here the characters of a string." }),
    ),
    part("read", "Indexing and slicing", 3,
      p("Everything from Lesson 21 applies: indexes start at 0, negative indexes count from the end, and slices use start, stop and step. A slice of a list is a new list."),
      code(`scores = [90, 72, 85, 60, 78]
print(scores[0], scores[-1])
print(scores[1:4])
print(scores[::2])
print(72 in scores, len(scores))`, `90 78
[72, 85, 60]
[90, 85, 78]
True 5`, { filename: "read.py" }),
      p("Unlike text, a list can be changed. An index on the left of an assignment replaces that item, and a slice on the left can replace several items at once, even with a different number."),
      code(`scores = [90, 72, 85, 60, 78]
scores[1] = 100
scores[3:] = [0, 0]
print(scores)`, "[90, 100, 85, 0, 0]", { filename: "update.py" }),
    ),
    part("loop", "Looping over a list", 3,
      code(`names = ["Asha", "Ravi", "Mei"]
for name in names:
    print("Hello,", name)`, `Hello, Asha
Hello, Ravi
Hello, Mei`, { filename: "loop.py" }),
      p("When you need the position as well as the item, use enumerate, which gives pairs of index and item. It is simpler and less error-prone than counting by hand."),
      code(`names = ["Asha", "Ravi", "Mei"]
for position, name in enumerate(names, start=1):
    print(position, name)`, `1 Asha
2 Ravi
3 Mei`, { filename: "enumerate.py", note: "enumerate returns pairs, and the loop unpacks each pair into two names. You will meet unpacking properly in Lesson 27." }),
      warn("Do not change a list while you loop over it", "Removing or adding items inside a for loop over the same list makes the loop skip or repeat items. Loop over a copy, or build a new list."),
      under("Lists hold references", p("A list does not hold the values themselves but references to them, which are the pointers from Lesson 11. That is why b = a gives two names for one list, and why you make a real copy with a.copy() or a[:]. For a list of lists, the copy is shallow: the inner lists are still shared. Module 13 covers deep copies.")),
    ),
  ],
  mistakes: [
    t("Using b = a to copy a list", "That makes a second name for one list. Use a.copy()."),
    t("Indexing past the end", "scores[5] on a five-item list is an IndexError. A slice is forgiving, an index is not."),
    t("Modifying a list while looping over it", "Loop over a copy: for item in items[:]."),
    t("Mixing up () and []", "Brackets make a list. Parentheses make a tuple, or just group things."),
  ],
  exercises: [
    ex("predict-slice", "predict", "A list slice", "What does this print?",
      `nums = [10, 20, 30, 40, 50]
print(nums[1:3], nums[-2:], nums[::-1])`, "[20, 30] [40, 50] [50, 40, 30, 20, 10]", ["The rules are the same as for text."],
      `nums = [10, 20, 30, 40, 50]
print(nums[1:3], nums[-2:], nums[::-1])`, "nums[1:3] is the items at 1 and 2. nums[-2:] is the last two. A step of -1 reverses.", { filename: "e1.py" }),
    ex("predict-alias", "predict", "Two names, one list", "What does this print?",
      `a = [1, 2, 3]
b = a
b[0] = 99
print(a)`, "[99, 2, 3]", ["Is b a copy?"],
      `a = [1, 2, 3]
b = a
b[0] = 99
print(a)`, "b = a gives the same list a second name, so a change through b shows through a.", { filename: "e2.py" }),
    ex("fix-copy", "fix", "Keep the original", "This should leave original as [1, 2, 3], but it changes it. Fix it with a real copy.",
      `original = [1, 2, 3]
changed = original
changed[0] = 0
print(original)`, "[1, 2, 3]", ["A list has a copy method."],
      `original = [1, 2, 3]
changed = original.copy()
changed[0] = 0
print(original)`, "copy() makes a new list with the same items, so changing it no longer touches the original.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-replace", "complete", "Replace a slice", "Replace the underscores so the list becomes [1, 9, 9, 4].",
      `nums = [1, 2, 3, 4]
nums[___:___] = [9, 9]
print(nums)`, "[1, 9, 9, 4]", ["Which positions hold the items 2 and 3?"],
      `nums = [1, 2, 3, 4]
nums[1:3] = [9, 9]
print(nums)`, "The slice 1:3 covers the items at 1 and 2, and the new list replaces them.", { filename: "e4.py" }),
    ex("build-average", "build", "The average score", "The list scores holds 80, 90, 70 and 100. Use a loop to add them up, and print the average (the total divided by len). It should print 85.0.",
      `scores = [80, 90, 70, 100]
# total, then average`, "85.0", ["Start total at 0 and add each score.", "Divide by len(scores) at the end."],
      `scores = [80, 90, 70, 100]
total = 0
for score in scores:
    total += score
print(total / len(scores))`, "The standard library also has sum(scores), which does the loop for you. Writing the loop once shows what sum does.", { filename: "e5.py" }),
    ex("challenge-enumerate", "challenge", "Number the lines", "Print the list [\"tea\", \"coffee\", \"milk\"] as a numbered list starting at 1, in the form 1. tea, using enumerate and an f-string.",
      `drinks = ["tea", "coffee", "milk"]
# enumerate with start=1`, `1. tea
2. coffee
3. milk`, ["enumerate(items, start=1) gives pairs of position and item."],
      `drinks = ["tea", "coffee", "milk"]
for number, drink in enumerate(drinks, start=1):
    print(f"{number}. {drink}")`, "enumerate keeps the position and the item together, so you do not have to count yourself.", { filename: "e6.py" }),
  ],
  takeaways: ["A list is an ordered, mutable collection written with square brackets.", "Indexing and slicing work as for text, and a list can be changed through an index or a slice.", "for visits each item, and enumerate gives the position as well.", "b = a shares a list. Use copy() for an independent one.", "Do not change a list while you loop over it."],
  next: { id: "m05-lists-methods", connection: "You can read and replace items. Next you learn to add, remove and sort them." },
  references: [{ title: "Python tutorial: lists", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/introduction.html#lists", note: "Creating, indexing and slicing lists." }, { title: "Built-in types: lists", author: "Python Software Foundation", url: "https://docs.python.org/3/library/stdtypes.html#lists", note: "Everything a list supports." }],
});
