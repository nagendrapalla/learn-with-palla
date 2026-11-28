import { review, q, qs } from "./_kit.js";

export default review({
  id: "m14-review", module: 14,
  title: "Module 14 review: check yourself and build a log pipeline",
  intro: "You have finished the five lessons of Module 14. This page pulls them together: a recap, a pipeline of generators that reads log lines, a real-world case about how Python 3 made more of the language lazy, and a quiz.",
  objectives: ["Recall the main ideas of Module 14 without looking back", "Build a pipeline of small generators over a stream of lines", "See how Python 3 changed several built-ins from lists to lazy iterators", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m14-iterables-iterators", "m14-custom-iterators", "m14-generators", "m14-lazy-pipelines", "m14-generator-methods"],
  notes: ["An iterable gives an iterator with iter(), and next() steps it until StopIteration. A for loop does exactly this.", "An iterator class has __iter__ and __next__. An iterable returns a new iterator, so it can be reused.", "yield makes a generator, which pauses with its variables kept. yield from delegates, and a generator expression has round brackets.", "Generators compute on demand, so they can be endless and chain into pipelines that handle one item at a time.", "send() receives a value, throw() raises an error at the pause, close() runs the cleanup, and inspect shows the state."],
  project: {
    short: "a log pipeline", block: {
      title: "Log pipeline",
      goal: "Write a pipeline of generators that reads log lines, and answers three questions: which messages were errors, how many lines were there of each level, and what was the first warning.",
      requirements: ["Starts with a docstring, and each function has one", "parse(lines) is a generator that yields a pair of the level and the message for each line, where the level is the first word", "only(level, entries) is a generator that yields the messages of the entries with that level", "Prints the list of error messages, the Counter of levels, and the first warning, or none if there is no warning, using next with a default", "Nothing builds a list of all the lines or entries, except where the output needs one"],
      steps: ["Write parse with str.partition, and test it with list(parse(LOG)).", "Write only, and test it for ERROR.", "Print the list of errors from the pipeline.", "Use Counter on a generator expression over the parsed entries to count the levels.", "Use next(only(...), \"none\") to get the first warning without reading the rest."],
      starter: { filename: "pipeline.py", code: `"""..."""\nfrom collections import Counter\n\nLOG = [\n    "INFO start",\n    "ERROR disk full",\n    "INFO ok",\n    "ERROR timeout",\n    "WARN slow",\n    "ERROR disk full",\n]\n\n\ndef parse(lines):\n    ...\n\n\ndef only(level, entries):\n    ...\n` },
      stretch: ["Add a generator that numbers the lines, using enumerate.", "Read the lines from a file, instead of a list.", "Add a step that drops repeated messages, using a set of those already seen."],
      solution: { filename: "pipeline.py", output: "['disk full', 'timeout', 'disk full']\nCounter({'ERROR': 3, 'INFO': 2, 'WARN': 1})\nslow", code: `"""A pipeline of generators that reads log lines."""
from collections import Counter

LOG = [
    "INFO start",
    "ERROR disk full",
    "INFO ok",
    "ERROR timeout",
    "WARN slow",
    "ERROR disk full",
]


def parse(lines):
    """Yield (level, message) for each line."""
    for line in lines:
        level, _, message = line.partition(" ")
        yield level, message


def only(level, entries):
    """Yield the messages of the entries that have the given level."""
    for entry_level, message in entries:
        if entry_level == level:
            yield message


print(list(only("ERROR", parse(LOG))))
print(Counter(level for level, _ in parse(LOG)))
print(next(only("WARN", parse(LOG)), "none"))` },
      solutionNote: "Each step is a small generator that can be tested alone. next stops the last pipeline at the first warning, and never reads the rest. There are many correct answers.",
    },
  },
  real: {
    lead: "Laziness is not a trick for experts. It is built into how Python 3 itself was designed. This module helps in four everyday ways.",
    helps: [
      { title: "Data larger than memory", text: "A pipeline over a file holds one line at a time, so the size of the file does not limit the program." },
      { title: "Early exit", text: "A search over a generator stops at the first match, and never does the rest of the work." },
      { title: "Endless streams", text: "Counters, sensors and event feeds can be modelled as generators that never finish." },
      { title: "Small, testable steps", text: "A pipeline breaks a job into functions that each do one thing." },
    ],
    title: "Python 3 made more of the language lazy",
    text: ["The Python 3.0 release notes have a section called views and iterators instead of lists, which lists a set of changes of the same kind. The methods dict.keys(), dict.items() and dict.values() return views instead of lists, and the older iterkeys, iteritems and itervalues methods are gone. The built-in map and filter return iterators, and so does zip.", "The same section says that range now behaves the way xrange used to, and that xrange no longer exists. In other words, the lazy version, which does not build all its numbers, became the only one.", "The effect for a learner is the behaviour you met in this module: print(map(...)) shows an object, a second pass over a map is empty, and you ask for a list with list() when you need one. The design chooses to do work only when it is needed."],
    takeaway: "Many of Python’s built-in tools hand you an iterator by default. Knowing that, you can expect a one-pass result, and convert to a list only when you need to look twice.",
    tryIt: ["Run type(map(str, [1])), type(range(3)) and type({}.keys()) and note what each one is.", "Take a loop of yours that builds a list only to loop over it once, and replace it with a generator expression.", "Wrap a pipeline in list() while debugging, and take the list() away when it works."],
  },
  takeaways: ["An iterable gives an iterator, and next() with StopIteration is how a for loop works.", "A generator is the short way to write an iterator, and yield pauses it with its variables intact.", "Laziness lets a program handle endless or huge data with a pipeline of small steps.", "send, throw and close make a generator a two-way channel with cleanup.", "Python 3’s built-ins, such as map, filter, zip and range, are lazy by design."],
  next: { id: "m14-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [{ title: "What’s New In Python 3.0: views and iterators instead of lists", author: "Python Software Foundation", url: "https://docs.python.org/3/whatsnew/3.0.html", note: "The changes to dict methods, map, filter, zip and range." }],
  quiz: [
    q("concept", "What does iter(my_list) return?", ["The list itself", "An iterator over the list", "A copy of the list", "The first item"], 1, "iter gives an iterator, which remembers its position in the list."),
    q("concept", "What does next(it) raise when there are no more items?", ["ValueError", "IndexError", "StopIteration", "KeyError"], 2, "StopIteration is how an iterator reports that it is finished."),
    q("concept", "Which keyword turns a function into a generator?", ["return", "yield", "lambda", "async"], 1, "A function with yield returns a generator when called."),
    q("concept", "What does calling a generator function do?", ["Runs it to the end", "Returns a generator without running the body", "Raises StopIteration", "Returns a list"], 1, "The body runs only when the generator is advanced."),
    q("concept", "What is (n * n for n in range(5))?", ["A tuple", "A list", "A generator expression", "A set"], 2, "Round brackets around a comprehension make a generator expression."),
    q("concept", "What does yield from do?", ["Ends the generator", "Produces every item of another iterable", "Sends a value", "Creates a list"], 1, "It delegates to another iterable."),
    q("concept", "What does an iterator class need?", ["__init__ only", "__iter__ returning itself and __next__", "__len__ and __getitem__ only", "A for loop"], 1, "__next__ gives the values, and __iter__ lets it be used in a for loop."),
    qs("You run squares = map(lambda n: n * n, [1, 2, 3]), print(list(squares)) twice. The second line shows [].", "Why?", ["A bug in map", "map returns an iterator, which is used up by the first pass", "The lambda is wrong", "The list was emptied"], 1, "An iterator is used up after one pass. Make a list if you need the values twice."),
    qs("You need the first number above 1000 that is a perfect square, from an endless generator naturals().", "What is the right tool?", ["list(naturals())", "next(n for n in naturals() if n >= 1000 and int(n ** 0.5) ** 2 == n)", "sorted(naturals())", "len(naturals())"], 1, "next with a generator expression stops at the first match, and never reads the rest. The others try to read an endless sequence."),
    qs("You must count the lines containing ERROR in a log file of many gigabytes, on a small machine.", "How should the program read it?", ["f.read().splitlines()", "Loop over the open file, and count the matching lines one at a time", "Load it with a list comprehension", "Use a dictionary of lines"], 1, "Iterating over the open file gives one line at a time, so memory use stays small."),
    qs("A generator is created with g = averager(), and g.send(10) fails with a TypeError.", "What is missing?", ["A return", "A call to next(g) first, to start it", "An import", "A second argument"], 1, "A new generator has no paused yield to receive the value. Prime it with next."),
    q("advanced", "What does g.close() do to a generator that is paused inside try and finally?", ["Nothing", "Raises GeneratorExit at the pause, so the finally block runs", "Yields None", "Restarts it"], 1, "The cleanup runs, and the generator becomes closed."),
    q("advanced", "What state does inspect.getgeneratorstate report for a generator paused at a yield?", ["GEN_CREATED", "GEN_SUSPENDED", "GEN_CLOSED", "GEN_RUNNING"], 1, "A paused generator is suspended."),
    q("advanced", "According to the Python 3.0 release notes, how did range() change?", ["It now returns a list", "It now behaves like xrange used to, and xrange no longer exists", "It was removed", "It returns a tuple"], 1, "The lazy version became the only one."),
  ],
});
