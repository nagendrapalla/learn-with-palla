// Module 34, Project 8: Custom iterator and generator library.
import { project, p, h3, ul, ol, t, note, warn, code, table } from "./_kit.js";

export default project({
  id: "m34-iterator-library", n: 179, base: 171, module: 34,
  title: "Project 8: a custom iterator and generator library",
  subtitle: "Custom iterator and generator library",
  intro: "The itertools module is a toolbox of lazy tools. Building a few of your own is the best way to understand how they work, and why they use so little memory. This project writes chunked, windowed, interleave, flatten, a function that drops repeats, and a Peekable iterator that can look ahead, and then proves that they are lazy by counting how many items their sources produced.",
  uses: "Modules 13, 14, 16: generators, iterators, yield from, deque and the iterator protocol",
  minutes: 40,
  objectives: ["Write generator functions that take any iterable", "Use yield from for recursion", "Build a class-based iterator with __iter__ and __next__", "Use deque with maxlen for a sliding window", "Prove laziness with a counting source"],
  plan: [
    p("Every tool takes an iterable, and returns a generator, so that nothing is built until someone asks for it, and a tool can be fed an endless source."), h3("The tools"), table(["How it works"], ["chunked(iterable, size)", "Collects items in a list, and yields the list when it is full, and the rest at the end."], ["windowed(iterable, size)", "Keeps the last size items in a deque with a maxlen, and yields a tuple once it is full."], ["interleave(*iterables)", "Takes one item from each iterator in turn, and drops an iterator when it is used up."], ["flatten(nested)", "Yields the leaves of nested lists and tuples, with yield from, treating strings as leaves."], ["Peekable", "An iterator class with peek, which keeps one item in a buffer."]), note("Prove it is lazy", "A source that counts the items it produces turns laziness into a number. If windowed takes the first window from a million-item source, and the count is three, the tool is lazy."),
  ],
  project: {
    title: "Custom iterator and generator library",
    goal: "A small library of lazy tools, demonstrated on small inputs, and proved lazy by taking one window from a source of a million items, and two chunks from a source of a billion.",
    requirements: ["Starts with a docstring, and every function and class has one", "chunked rejects a size below 1", "windowed uses deque(maxlen=size)", "flatten uses yield from, and treats strings as leaves", "Peekable has __iter__, __next__ and peek with a default", "counting(limit, log) is a generator that records what it produces", "main prints the results on small inputs, and the counts for the laziness checks"],
    steps: ["Write chunked, and test it on a string.", "Write windowed with a deque.", "Write interleave, flatten and the function that drops repeats.", "Write Peekable.", "Write counting, and prove the laziness."],
    starter: { filename: "iterlib.py", code: "\"\"\"...\"\"\"\nfrom collections import deque\n\n\ndef chunked(iterable, size):\n    ...\n" },
    stretch: ["Add a batched that matches itertools.batched, and compare.", "Add a function that yields items until a condition, and gives back the item that stopped it.", "Make Peekable support peeking several items ahead."],
    solution: { filename: "iterlib.py", output: `[['a', 'b', 'c'], ['d', 'e', 'f'], ['g']]
[(1, 2, 3), (2, 3, 4), (3, 4, 5)]
['a', 1, 'x', 'b', 2, 'y', 'c', 'z']
[1, 2, 3, 'four', 5]
[1, 2, 1, 3]
10 10 20 20 end
first window: (0, 1, 2) items produced: 3
[0, 1, 2, 3] [4, 5, 6, 7] items produced: 8`, code: `"""A small library of lazy iterators and generators, with tests that prove the laziness."""
from collections import deque


def chunked(iterable, size):
    """Yield lists of size items, with a shorter list at the end."""
    if size < 1:
        raise ValueError("size must be at least 1")
    chunk = []
    for item in iterable:
        chunk.append(item)
        if len(chunk) == size:
            yield chunk
            chunk = []
    if chunk:
        yield chunk


def windowed(iterable, size):
    """Yield tuples of size consecutive items, sliding by one."""
    window = deque(maxlen=size)
    for item in iterable:
        window.append(item)
        if len(window) == size:
            yield tuple(window)


def interleave(*iterables):
    """Take one item from each iterable in turn, until all are used up."""
    iterators = [iter(i) for i in iterables]
    while iterators:
        for iterator in list(iterators):
            try:
                yield next(iterator)
            except StopIteration:
                iterators.remove(iterator)


def flatten(nested):
    """Yield the leaves of lists and tuples nested to any depth. Strings are leaves."""
    for item in nested:
        if isinstance(item, (list, tuple)):
            yield from flatten(item)
        else:
            yield item


def take_while_changing(iterable):
    """Drop consecutive duplicates."""
    sentinel = object()
    previous = sentinel
    for item in iterable:
        if item is sentinel or previous is sentinel or item != previous:
            yield item
        previous = item


class Peekable:
    """An iterator that can show its next item without using it up."""

    _EMPTY = object()

    def __init__(self, iterable):
        self.iterator = iter(iterable)
        self.buffer = self._EMPTY

    def __iter__(self):
        return self

    def peek(self, default=None):
        if self.buffer is self._EMPTY:
            try:
                self.buffer = next(self.iterator)
            except StopIteration:
                return default
        return self.buffer

    def __next__(self):
        if self.buffer is not self._EMPTY:
            item, self.buffer = self.buffer, self._EMPTY
            return item
        return next(self.iterator)


def counting(limit, log):
    """A source that records how many items were actually produced."""
    for n in range(limit):
        log.append(n)
        yield n


def main():
    print(list(chunked("abcdefg", 3)))
    print(list(windowed([1, 2, 3, 4, 5], 3)))
    print(list(interleave("abc", [1, 2], "xyz")))
    print(list(flatten([1, [2, (3, ["four"])], 5])))
    print(list(take_while_changing([1, 1, 2, 2, 2, 1, 3, 3])))

    p = Peekable([10, 20])
    print(p.peek(), next(p), p.peek(), next(p), p.peek("end"))

    log = []
    first_window = next(windowed(counting(1_000_000, log), 3))
    print("first window:", first_window, "items produced:", len(log))
    log2 = []
    chunks = chunked(counting(10**9, log2), 4)
    print(next(chunks), next(chunks), "items produced:", len(log2))


if __name__ == "__main__":
    main()` },
    solutionNote: "Each tool holds only what it must: chunked a list of size items, windowed a deque of size items, interleave one iterator for each source. Nothing holds the whole input, which is why a source of a billion items is no problem. The counting source proves it. There are many correct answers.",
  },
  extend: ["Compare your tools with itertools on the same inputs.", "Write a tool that merges several sorted iterables into one sorted stream.", "Time your tools against the itertools ones."],
  takeaways: ["A generator function turns a loop into a lazy tool.", "yield from makes recursive generators short.", "deque with maxlen is the natural sliding window.", "The iterator protocol is __iter__ and __next__.", "Count the items that a source produced, to prove that a tool is lazy."],
  next: { id: "m34-event-bus", connection: "The next project connects parts of a program by events, with async handlers." },
  references: [{ title: "itertools", author: "Python Software Foundation", url: "https://docs.python.org/3/library/itertools.html", note: "The standard lazy tools." }, { title: "collections.deque", author: "Python Software Foundation", url: "https://docs.python.org/3/library/collections.html#collections.deque", note: "Sliding windows with maxlen." }],
});
