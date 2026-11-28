// Module 5, Lesson 25: Adding, removing and sorting list items.
import { lesson, p, h3, ul, t, note, warn, analogy, code, repl, table, under, part, ex } from "./_kit.js";

export default lesson({
  id: "m05-lists-methods", n: 25, module: 5,
  title: "Adding, removing and sorting list items",
  subtitle: "List methods, adding and removing elements, and sorting",
  intro: "A list earns its keep because it can grow, shrink and be put in order. This lesson covers the methods that do each, and one trap that catches nearly everybody: the methods that change a list in place return None.",
  objectives: ["Add items with append, extend and insert", "Remove items with remove, pop, del and clear", "Find items with index and count", "Sort with sort() and sorted(), including by a key", "Explain why result = items.sort() is a mistake"],
  parts: [
    part("add", "Adding", 3,
      table(["Does", "Example"], ["append(x)", "Add one item at the end", "items.append(4)"], ["extend(seq)", "Add every item of another sequence", "items.extend([5, 6])"], ["insert(i, x)", "Insert before position i", "items.insert(0, 9)"]),
      code(`items = [1, 2, 3]
items.append(4)
items.extend([5, 6])
items.insert(0, 9)
print(items)`, "[9, 1, 2, 3, 4, 5, 6]", { filename: "add.py" }),
      p("append adds its argument as a single item, while extend adds the items inside it. The difference is easy to see when you add a list."),
      code(`a = [1, 2]
a.append([3, 4])
print(a)
b = [1, 2]
b.extend([3, 4])
print(b)`, `[1, 2, [3, 4]]
[1, 2, 3, 4]`, { filename: "appendextend.py" }),
    ),
    part("remove", "Removing", 3,
      table(["Does", "Example"], ["remove(x)", "Remove the first item equal to x", "items.remove(3)"], ["pop()", "Remove and return the last item", "items.pop()"], ["pop(i)", "Remove and return the item at i", "items.pop(0)"], ["del items[i]", "Remove by position, or a slice", "del items[1:3]"], ["clear()", "Remove everything", "items.clear()"]),
      code(`items = [10, 20, 30, 20, 40]
items.remove(20)
print(items)
last = items.pop()
print(last, items)
del items[0]
print(items)`, `[10, 30, 20, 40]
40 [10, 30, 20]
[30, 20]`, { filename: "remove.py", note: "remove takes out only the first match. pop gives the item back, which makes it useful for taking work off a list." }),
      p("remove raises a ValueError if the value is not there, and pop raises an IndexError on an empty list. Check with in first when it might be missing."),
    ),
    part("find", "Finding", 1,
      code(`letters = ["a", "b", "a", "c"]
print(letters.index("c"))
print(letters.count("a"))
print("z" in letters)`, `3
2
False`, { filename: "find.py", note: "index raises a ValueError for a missing item, so use in to test first." }),
    ),
    part("sort", "Sorting", 4,
      p("There are two ways. list.sort() sorts the list in place and returns None. sorted(sequence) leaves the original alone and returns a new sorted list. Both accept reverse=True and a key function that says what to sort by."),
      code(`nums = [3, 1, 2]
print(sorted(nums))
print(nums)
nums.sort(reverse=True)
print(nums)`, `[1, 2, 3]
[3, 1, 2]
[3, 2, 1]`, { filename: "sort.py" }),
      code(`words = ["pear", "fig", "banana", "kiwi"]
print(sorted(words))
print(sorted(words, key=len))`, `['banana', 'fig', 'kiwi', 'pear']
['fig', 'pear', 'kiwi', 'banana']`, { filename: "key.py", note: "key=len sorts by length. Words of equal length keep the order they had in the list, which is why pear comes before kiwi. You can pass any function as the key, and Module 6 shows how to write your own." }),
      warn("sort() returns None", "words = words.sort() leaves words as None, and your list is gone. Call words.sort() on its own line, or use words = sorted(words)."),
      p("reverse() flips a list in place, and reversed() gives a reversed view of any sequence. Sorting text puts capital letters before lower case, as comparison does."),
    ),
  ],
  mistakes: [
    t("Writing items = items.sort()", "sort returns None. Use sorted, or call sort on its own."),
    t("Using append when you meant extend", "append puts a whole list in as one item."),
    t("Removing while looping", "Loop over a copy, or build a new list."),
    t("Calling remove for a value that may be missing", "Test with in first, or accept the ValueError."),
    t("Expecting sort to compare mixed types", "Sorting numbers together with text raises a TypeError."),
  ],
  exercises: [
    ex("predict-methods", "predict", "A chain of changes", "What does this print?",
      `items = [5, 3]
items.append(8)
items.insert(1, 4)
items.remove(5)
print(items)`, "[4, 3, 8]", ["Follow the list after each line: [5, 3], [5, 3, 8], …"],
      `items = [5, 3]
items.append(8)
items.insert(1, 4)
items.remove(5)
print(items)`, "After append it is [5, 3, 8], after insert it is [5, 4, 3, 8], and remove takes out the 5.", { filename: "e1.py" }),
    ex("predict-none", "predict", "What did sort return?", "What does this print?",
      `nums = [3, 1, 2]
result = nums.sort()
print(result)
print(nums)`, `None
[1, 2, 3]`, ["sort changes the list in place. What does it return?"],
      `nums = [3, 1, 2]
result = nums.sort()
print(result)
print(nums)`, "In-place methods return None, so result is None, and nums has been sorted.", { filename: "e2.py" }),
    ex("fix-sort", "fix", "The vanished list", "This prints None because the list was lost. Fix it, keeping the sorted result in names.",
      `names = ["mei", "asha", "ravi"]
names = names.sort()
print(names)`, "['asha', 'mei', 'ravi']", ["sort returns None.", "sorted returns a new list."],
      `names = ["mei", "asha", "ravi"]
names = sorted(names)
print(names)`, "sorted returns the new list, so assigning it back keeps the result.", { filename: "e3.py", verify: false, reason: "Starting code prints the wrong thing on purpose." }),
    ex("complete-pop", "complete", "Take the last one", "Replace the underscores so that the program prints 30 and then [10, 20].",
      `items = [10, 20, 30]
last = items.___()
print(last)
print(items)`, `30
[10, 20]`, ["The method that removes and returns the last item."],
      `items = [10, 20, 30]
last = items.pop()
print(last)
print(items)`, "pop() removes the last item and gives it back to you.", { filename: "e4.py" }),
    ex("build-top3", "build", "The top three", "The list scores holds 55, 90, 72, 100, 64. Print the three highest scores, highest first. It should print [100, 90, 72].",
      `scores = [55, 90, 72, 100, 64]
# sort descending, then slice`, "[100, 90, 72]", ["Sort with reverse=True, and take the first three with a slice."],
      `scores = [55, 90, 72, 100, 64]
print(sorted(scores, reverse=True)[:3])`, "sorted(..., reverse=True) puts the highest first, and [:3] keeps the first three.", { filename: "e5.py" }),
    ex("challenge-length", "challenge", "Longest word first", "Sort the list [\"fig\", \"banana\", \"kiwi\", \"apple\"] by length, longest first, and print it. Equal lengths keep their original order.",
      `words = ["fig", "banana", "kiwi", "apple"]
# key=len and reverse=True`, "['banana', 'apple', 'kiwi', 'fig']", ["Use both key and reverse in one call."],
      `words = ["fig", "banana", "kiwi", "apple"]
print(sorted(words, key=len, reverse=True))`, "key=len sorts by length and reverse=True flips the order. banana has six letters, apple five, kiwi four and fig three.", { filename: "e6.py" }),
  ],
  takeaways: ["append adds one item, extend adds many, and insert puts one at a position.", "remove deletes by value, pop by position (and returns it), del by position or slice, clear removes all.", "index finds a position and count counts matches. Use in to test first.", "sort() changes the list and returns None. sorted() returns a new list. key= and reverse= control the order.", "Methods that change a list in place return None."],
  next: { id: "m05-lists-nested", connection: "You can manage a flat list. Next you put lists inside lists, and build new lists in a single line." },
  references: [{ title: "Python tutorial: more on lists", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/datastructures.html#more-on-lists", note: "Every list method." }, { title: "Sorting techniques", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/sorting.html", note: "key functions and stability." }],
});
