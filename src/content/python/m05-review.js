import { review, q, qs } from "./_kit.js";

export default review({
  id: "m05-review", module: 5,
  title: "Module 5 review: check yourself and build a word counter",
  intro: "You have finished the eleven lessons of Module 5. This page pulls them together: a recap, a small program that uses most of the collections, a real-world case about dictionaries and security, and a quiz.",
  objectives: ["Recall the main ideas of Module 5 without looking back", "Build a program that splits text, counts with a dictionary and prints a tidy report", "See why Python randomizes the hashes of text", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m05-text-indexing", "m05-text-methods", "m05-formatting", "m05-lists-basics", "m05-lists-methods", "m05-lists-nested", "m05-tuples", "m05-sets", "m05-set-operations", "m05-dict-basics", "m05-dict-tools"],
  notes: ["Strings are immutable sequences. Index from 0 or -1, and slice with start, stop and step.", "Methods return new strings: case, strip, find, replace, split and join.", "f\"{value:.2f}\" builds text, and specifiers control decimals, width and alignment.", "Lists are ordered and mutable. Indexing and slicing work as for text, and b = a shares a list.", "append, extend, insert, remove, pop and del change a list. sort() returns None, sorted() returns a list.", "[[0] * 3] * 3 shares rows. A comprehension builds a list in one line.", "Tuples are immutable. Commas make them, and unpacking splits them.", "Sets hold unique, hashable items with no order. in is fast, and set(list) removes duplicates.", "| & - ^ combine sets, and a frozenset is hashable.", "Dictionaries map hashable keys to values. get avoids KeyError, and counts[x] = counts.get(x, 0) + 1 counts.", "keys, values, items, update and setdefault. Nested dictionaries are records. Choose a collection by lookup, change and speed."],
  project: {
    short: "a word counter", block: {
      title: "Word counter",
      goal: "Write a program that reads one line of text, counts how often each word appears, ignoring case and any surrounding spaces, and prints the report in alphabetical order, one word per line, followed by the number of different words.",
      requirements: ["Starts with a docstring", "Reads a line with input() and turns it into lower case words with split", "Counts the words in a dictionary, using get", "Prints each word and its count with an f-string, in alphabetical order", "Prints the number of different words at the end"],
      steps: ["Read the line, make it lower case and split it into a list of words.", "Loop over the words, adding to the count of each in a dictionary.", "Loop over sorted(counts) and print each word with its count.", "Print len(counts) as the number of different words."],
      starter: { filename: "word_counter.py", code: `"""..."""\n\n# Read the line of text.\n` },
      stretch: ["Print the words most common first (you will need a key function, which Module 6 teaches, or max with get).", "Ignore punctuation such as commas and full stops.", "Print each count as a row of stars."],
      solution: { filename: "word_counter.py", stdin: "The cat and the hat and the bat\n", output: "Text?\nand: 2\nbat: 1\ncat: 1\nhat: 1\nthe: 3\nDifferent words: 5", code: `"""Count how often each word appears in a line of text."""

print("Text?")
line = input()
words = line.lower().split()

counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1

for word in sorted(counts):
    print(f"{word}: {counts[word]}")
print(f"Different words: {len(counts)}")` },
      solutionNote: "lower() makes The and the count as one word, and split() ignores the extra spaces. The dictionary maps each word to its count, and sorted(counts) gives the words in alphabetical order. There are many correct answers.",
    },
  },
  real: {
    lead: "Collections are the working material of almost every program, and dictionaries and sets in particular rest on one idea: hashing. This module helps in four everyday ways.",
    helps: [
      { title: "Choosing the right structure", text: "A set or a dictionary answers “is it in here?” instantly, where a list has to look at every item. The choice often decides whether a program is fast enough." },
      { title: "Counting and grouping", text: "Dictionaries turn logs, orders and words into totals, which is the heart of reports and analysis." },
      { title: "Clean text", text: "Splitting, stripping and formatting are what you do to every piece of text that comes from a file, a form or a person." },
      { title: "Shared lists", text: "Knowing that assignment shares a list explains many hard-to-find bugs." },
    ],
    title: "Hash collisions and Python’s random hash seeds",
    text: ["Dictionaries and sets find items quickly by turning each key into a number, its hash, and using that number to decide where to store it. If many keys produce the same number, they pile up in one place, and each insertion has to look through all of them, so the work grows with the square of the number of keys.", "In December 2011 the security group oCERT published an advisory, credited to Alexander Klink and Julian Wälde, about exactly this attack. A web server that turns the parameters of a request into a hash table can be fed a request full of keys chosen to collide, and made to keep a processor busy for hours. The advisory listed many languages and platforms, and Python was among them.", "The fix was to make the hashes of text unpredictable. Python 3.2.3 added an option, -R, to switch on hash randomization, and Python 3.3, released in September 2012, made it the default. Every time Python starts, it picks a fresh random seed, so an attacker cannot know in advance which keys will collide. You can see it for yourself: print hash(\"a\") in two separate runs and you will usually get two different numbers. Setting the environment variable PYTHONHASHSEED to a fixed number makes it repeatable when you need that for tests."],
    takeaway: "Speed from hashing assumes that collisions are rare. If an attacker can choose the keys, they can make them common, so the way a hash is calculated is a security decision as well as a performance one.",
    tryIt: ["Run python -c \"print(hash('a'))\" twice and compare the two numbers.", "Then run it twice with PYTHONHASHSEED=0 set, and compare again.", "Find a list in your own code that you search with in, and decide whether a set would be better."],
  },
  takeaways: ["Text, lists and tuples are sequences, with the same indexing and slicing. Text and tuples are immutable.", "f-strings and specifiers build text. split and join move between text and lists.", "Sets hold unique items and combine with | & - ^. Dictionaries map keys to values.", "Choose a collection by whether you look up by position or key, whether it must change, and how fast you need membership tests.", "Hashing makes sets and dictionaries fast, and Python randomizes text hashes for safety."],
  next: { id: "m05-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "oCERT-2011-003: multiple implementations denial-of-service via hash algorithm collision", author: "oCERT", url: "https://www.ocert.org/advisories/ocert-2011-003.html", note: "The advisory of 28 December 2011." }, { title: "What’s New In Python 3.3: security improvements", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.3.html", note: "Hash randomization is switched on by default." }],
  quiz: [
    q("concept", "What does \"python\"[1:4] give?", ["\"pyth\"", "\"yth\"", "\"ytho\"", "\"yt\""], 1, "The slice starts at index 1 and stops before index 4, so it takes the characters at 1, 2 and 3: yth."),
    q("concept", "Which of these changes the string in place?", ["upper()", "replace()", "None of them: strings are immutable", "strip()"], 2, "Strings cannot change. Every method returns a new string, which you must assign if you want to keep it."),
    q("concept", "What does f\"{3.14159:.2f}\" give?", ["3.14159", "3.14", "3.1", "3.142"], 1, ":.2f shows a fixed number of two decimals, rounding as needed."),
    q("concept", "What does the list method sort() return?", ["The sorted list", "None", "A copy", "True"], 1, "sort changes the list in place and returns None. sorted() returns a new list."),
    q("concept", "How do you make a tuple with one item?", ["(5)", "(5,)", "[5]", "tuple(5)"], 1, "The comma makes a tuple. (5) is just the number 5 in parentheses."),
    q("concept", "How do you create an empty set?", ["{}", "set()", "[]", "()"], 1, "{} is an empty dictionary. Only set() makes an empty set."),
    q("concept", "What does d.get(\"x\") return when x is not a key?", ["It raises a KeyError", "None", "0", "An empty string"], 1, "get returns None, or the default you pass, instead of raising an error."),
    qs("You write b = a, where a is a list, and then append to b.", "What happens to a?", ["Nothing", "It shows the new item too, because both names point to one list", "It is deleted", "A TypeError"], 1, "Assignment shares the object. Use a.copy() for an independent list."),
    qs("You build a 3 by 3 grid with [[0] * 3] * 3 and set grid[0][0] = 1.", "What do you see?", ["Only the first row changes", "All three rows change, because they are the same list", "An IndexError", "The grid is unchanged"], 1, "The outer multiplication repeats a reference to one row. Build each row separately with a comprehension."),
    qs("A program checks `user in allowed_users` in a loop over a million records, and allowed_users is a list of ten thousand names.", "How can it be made much faster?", ["Convert allowed_users to a set", "Sort the list", "Use a tuple", "Use a for loop instead of in"], 0, "Membership in a set is a hash lookup, so it takes roughly the same time however large the set is. Searching a list looks at items one by one."),
    qs("You want to count how many times each word appears in a text.", "Which structure is the best fit?", ["A tuple", "A dictionary mapping each word to a count", "A frozenset", "A list of lists"], 1, "A dictionary lets you look up and update the count of each word by the word itself."),
    qs("A key for a dictionary must record a (row, column) position.", "Which key type works?", ["A list [1, 2]", "A tuple (1, 2)", "A set {1, 2}", "A dictionary"], 1, "A tuple of numbers is hashable. Lists, sets and dictionaries are mutable and cannot be keys."),
    q("advanced", "Why can a list not be a dictionary key?", ["It is too long", "It is mutable, so its hash could change", "Lists have no hash method on purpose, and they are slow", "Keys must be text"], 1, "A key’s hash has to stay the same while it is in the dictionary. A mutable object’s value, and so its hash, could change."),
    q("advanced", "What do {1, 2, 3} ^ {3, 4} give?", ["{3}", "{1, 2, 4}", "{1, 2, 3, 4}", "{1, 2}"], 1, "The symmetric difference keeps the items that are in exactly one of the two sets: 1, 2 and 4."),
    q("advanced", "Why did Python make string hashes random by default (from version 3.3)?", ["To make dictionaries smaller", "So that an attacker cannot predict which keys will collide and overload a hash table", "To sort the keys", "To make hashes shorter"], 1, "Predictable hashes let an attacker choose keys that all collide, making each insertion slow. A random seed per run prevents it."),
  ],
});
