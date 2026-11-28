import { review, q, qs } from "./_kit.js";

export default review({
  id: "m13-review", module: 13,
  title: "Module 13 review: check yourself and build a word counter",
  intro: "You have finished the six lessons of Module 13. This page pulls them together: a recap, a program that counts and groups words with the collections module, a real-world case about how Python’s dictionaries came to remember their order, and a quiz.",
  objectives: ["Recall the main ideas of Module 13 without looking back", "Build a program that combines Counter, defaultdict, namedtuple and comprehensions", "See how a dictionary’s order went from an accident to a promise", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m13-comprehensions", "m13-unpacking", "m13-copying", "m13-hashing", "m13-counter-defaultdict-namedtuple", "m13-deque-chainmap"],
  notes: ["[expr for x in it if cond] builds a list, and braces build a dictionary or a set. Several fors read like nested loops.", "a, *rest = items. The counts must match without a star, and a, b = b, a swaps.", "Assignment shares. A shallow copy shares the items inside, deepcopy shares nothing, and [[0] * 3] * 3 repeats one row.", "A hash never changes for a hashable object. Keys and set members must be hashable, and tuples and frozensets are.", "Counter counts, defaultdict makes missing values, and namedtuple names the fields of a tuple.", "deque for both ends, OrderedDict for order-sensitive equality, ChainMap for layers. Pick by the operation you do most."],
  project: {
    short: "a word counter", block: {
      title: "Word counter",
      goal: "Write a program that reports the three most common words of a text and then lists every distinct word grouped by its first letter.",
      requirements: ["Starts with a docstring, and each function has one", "A namedtuple Stat with the fields word and count", "top_words(text, n) returns a list of Stat objects for the n most common words, built with Counter and a comprehension", "by_first_letter(text) returns a plain dictionary of letter to a sorted list of the distinct words, built with defaultdict(list)", "Prints each top word and its count on a line, then each letter with its words, in alphabetical order of the letters"],
      steps: ["Create the namedtuple and the text, and print Counter(text.split()) to see the counts.", "Write top_words with most_common and a list comprehension.", "Write by_first_letter, looping over the sorted set of words and appending to a defaultdict of lists.", "Print both reports, sorting the letters.", "Check that equal counts keep the order the words first appeared."],
      starter: { filename: "words.py", code: `"""..."""\nfrom collections import Counter, defaultdict, namedtuple\n\nTEXT = "the cat and the hat and the bat"\n\n\ndef top_words(text, n):\n    ...\n\n\ndef by_first_letter(text):\n    ...\n` },
      stretch: ["Ignore case and punctuation, so that The and the count together.", "Add a function that reports the words that appear only once.", "Read the text from a file instead of a string."],
      solution: { filename: "words.py", output: "the 3\nand 2\ncat 1\na: and\nb: bat\nc: cat\nh: hat\nt: the", code: `"""Count words, and group them by their first letter."""
from collections import Counter, defaultdict, namedtuple

Stat = namedtuple("Stat", ["word", "count"])

TEXT = "the cat and the hat and the bat"


def top_words(text, n):
    """Return the n most common words as Stat objects."""
    counts = Counter(text.split())
    return [Stat(word, count) for word, count in counts.most_common(n)]


def by_first_letter(text):
    """Return {first letter: sorted distinct words}."""
    groups = defaultdict(list)
    for word in sorted(set(text.split())):
        groups[word[0]].append(word)
    return dict(groups)


for stat in top_words(TEXT, 3):
    print(stat.word, stat.count)

for letter, words in sorted(by_first_letter(TEXT).items()):
    print(f"{letter}: {', '.join(words)}")` },
      solutionNote: "Counter does the counting, defaultdict removes the check for a new letter, and the namedtuple gives each result a readable name. There are many correct answers.",
    },
  },
  real: {
    lead: "The collections you pick, and what they promise, shape the programs built on them. Python’s own dictionaries are a good example of a promise that was added after people already relied on it. This module helps in four everyday ways.",
    helps: [
      { title: "Short, readable code", text: "Comprehensions, unpacking and the collections module replace many lines of loops and checks." },
      { title: "Fewer shared-data bugs", text: "Knowing what a copy shares removes a whole family of surprising changes." },
      { title: "Fast lookups", text: "Using a set or a dictionary for membership keeps programs quick as the data grows." },
      { title: "Clear data shapes", text: "A namedtuple or a Counter says what the data is, so the code explains itself." },
    ],
    title: "When dictionaries learned to remember their order",
    text: ["Until Python 3.6, a dictionary made no promise about the order of its keys. The Python 3.6 release notes describe a new dictionary implementation, and say that its order-preserving aspect is an implementation detail that should not be relied upon, with the language specification to be changed later.", "In Python 3.7 the position changed. The release highlights for 3.7 say that the insertion-order behaviour of dictionaries has been declared an official part of the language specification. From then on, programs could depend on keys being kept in the order they were added.", "The older OrderedDict did not become useless. Its documentation says that two of them are equal only when their order is the same, which an ordinary dictionary does not check, and it has methods for reordering, such as move_to_end."],
    takeaway: "A behaviour that works today is not the same as a behaviour that is promised. Rely on what the documentation promises, and read the release notes when the version you use changes.",
    tryIt: ["Find a dictionary in your own code where the order of the keys matters, and check the Python version it must support.", "Look at what the documentation promises for the order of a set, and compare it with a dictionary.", "Search a program of yours for an OrderedDict, and ask whether it relies on equality or reordering, or only on order."],
  },
  takeaways: ["Comprehensions and unpacking build and take apart collections in one line.", "A shallow copy shares the inner objects, and deepcopy shares nothing.", "Only hashable objects can be keys or set members, and the cost of a lookup depends on the collection.", "Counter, defaultdict and namedtuple replace common loops, and deque, OrderedDict and ChainMap serve the rest.", "Rely on documented promises, not on what happens to work."],
  next: { id: "m13-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [
    { title: "What’s New In Python 3.6: new dict implementation", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.6.html", note: "The order-preserving aspect, described as an implementation detail at that time." },
    { title: "What’s New In Python 3.7: release highlights", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.7.html", note: "Insertion order declared an official part of the language." },
    { title: "collections: OrderedDict objects", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html#ordereddict-objects", note: "How OrderedDict differs from a dictionary." },
  ],
  quiz: [
    q("concept", "What does [n * 2 for n in range(3) if n > 0] produce?", ["[0, 2, 4]", "[2, 4]", "[1, 2]", "[0, 1, 2]"], 1, "The filter keeps 1 and 2, and each is doubled."),
    q("concept", "What does first, *rest = [1, 2, 3] give rest?", ["2", "(2, 3)", "[2, 3]", "An error"], 2, "A starred name always collects the leftovers into a list."),
    q("concept", "Which of these can be a dictionary key?", ["[1, 2]", "{1, 2}", "(1, 2)", "{'a': 1}"], 2, "A tuple of hashable items is hashable. Lists, sets and dictionaries are not."),
    q("concept", "What does copy.copy(x) make for a list of lists?", ["A fully independent copy", "A new outer list that shares the inner lists", "The same list", "An error"], 1, "It is a shallow copy. Use copy.deepcopy for independence."),
    q("concept", "What does Counter return for an item it has not seen?", ["KeyError", "None", "0", "An empty list"], 2, "A missing item counts as 0, and it is not added."),
    q("concept", "What does defaultdict(list) do when you read a missing key?", ["Raises KeyError", "Adds the key with an empty list and returns it", "Returns None", "Returns an empty list without adding it"], 1, "Reading a missing key creates it, with a value from the factory."),
    q("concept", "Which is fast at both ends?", ["list", "tuple", "deque", "set"], 2, "A deque adds and removes at either end in constant time."),
    qs("You write grid = [[0] * 3] * 3 and set grid[0][0] = 1. All three rows show a 1.", "What happened?", ["The comprehension was wrong", "The * repeated one reference, so the three rows are the same list", "A set was used", "grid became a tuple"], 1, "Repeating a list repeats the reference. Build the rows with a comprehension."),
    qs("You copy a settings dictionary with .copy(), change a nested list in the copy, and the original changes too.", "What is the cause and the fix?", ["The copy was deep, so use a shallow one", "A shallow copy shares the nested list, so use copy.deepcopy", "Dictionaries cannot be copied", "Use a tuple"], 1, "copy() is shallow. deepcopy copies the nested objects as well."),
    qs("A function checks if word in words inside a loop over a very large list called words, and it is slow.", "What is the likely improvement?", ["Use a deque", "Convert words to a set once, so that each check is a hash lookup", "Sort the list each time", "Use a tuple"], 1, "A list check compares each item, and a set check goes straight to the item."),
    qs("You want to know which of 10,000 log lines occurs most often.", "What is the neatest tool?", ["A list and a loop", "collections.Counter and most_common", "A tuple", "A deque"], 1, "Counter counts the lines, and most_common(1) gives the biggest."),
    qs("You try to use a list as a dictionary key and get TypeError: unhashable type: 'list'.", "What is a good fix?", ["Convert the list to a tuple", "Use a bigger list", "Use a global", "Raise the recursion limit"], 0, "A tuple of the same items is hashable and compares equal whenever the items do."),
    q("advanced", "Why must a hashable object’s hash not change while it is a key?", ["To save memory", "The dictionary stores it at a position chosen from the hash, and it could no longer find it", "To allow sorting", "It is only a convention"], 1, "A changed hash would send the lookup to the wrong position."),
    q("advanced", "What is true of equal objects and their hashes?", ["They may differ", "They must have the same hash", "They must differ", "Only strings are affected"], 1, "If a == b, then hash(a) == hash(b)."),
    q("advanced", "According to the Python documentation, what changed for dictionary order in Python 3.7?", ["It became random", "It was declared an official part of the language, instead of an implementation detail of 3.6", "It was removed", "Only OrderedDict kept it"], 1, "The release notes for 3.7 declare insertion order an official part of the language specification."),
  ],
});
