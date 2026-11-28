import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m14-interview", module: 14,
  title: "Module 14 interview questions: Iterators and Generators",
  about: "iterators and generators",
  basic: [
    a("What is the difference between an iterable and an iterator?", "basic", ["An iterable is anything you can loop over, and it can give you an iterator through __iter__. An iterator does the stepping, remembers its position and produces the next item through __next__. Lists are iterables, and iter(a_list) is an iterator."]),
    a("What does StopIteration mean?", "basic", ["It is how an iterator says that it has no more items. A for loop catches it and ends quietly. Calling next on an exhausted iterator raises it, unless you give next a default."]),
    a("What is a generator?", "basic", ["A function that contains yield. Calling it returns a generator object, which is an iterator, and the function body runs in steps, pausing at each yield with its local variables kept."], code("def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\nprint(list(countdown(3)))", "[3, 2, 1]")),
    a("What is the difference between yield and return?", "basic", ["return ends the function and gives back one value. yield hands out a value and pauses, so the function can be resumed and produce more. A function with yield is a generator."]),
    a("What is a generator expression?", "basic", ["A comprehension in round brackets, such as (n * n for n in range(10)). It makes a generator that computes each item when asked, instead of building a list."]),
  ],
  intermediate: [
    a("How does a for loop work?", "intermediate", ["It calls iter() on the object once to get an iterator, then calls next() on it repeatedly, running the body for each item, until StopIteration is raised, which it catches."], code("it = iter([1, 2])\nprint(next(it), next(it))", "1 2")),
    a("Why is a second loop over a map object empty?", "intermediate", ["map returns an iterator, and an iterator is used up after one pass. A list is an iterable that hands out a fresh iterator for each loop. If you need the values twice, store them in a list first."]),
    a("What do __iter__ and __next__ do in an iterator class?", "intermediate", ["__next__ returns the next value, or raises StopIteration when there are none. __iter__ returns the iterator itself, so that it can be used in a for loop. An iterable class instead returns a new iterator from __iter__, so that it can be looped over again."]),
    a("What is yield from?", "intermediate", ["It delegates to another iterable inside a generator, producing all of its items. It replaces a for loop that yields each item, and it is how a generator can call another generator."]),
    a("When would you use a generator instead of a list?", "intermediate", ["When the data is large or endless, when you loop over it once and in order, or when you may stop early. A generator holds one item at a time. A list is better if you need to index it, take its length or loop over it again."]),
    a("What does lazy evaluation mean?", "intermediate", ["A value is only computed when it is needed. A generator does no work until you ask for an item, so it can represent an endless sequence, start quickly and stop early."]),
  ],
  advanced: [
    a("What does send() do, and why must a generator be primed?", "advanced", ["send(value) resumes the generator and makes the paused yield expression evaluate to value, and it returns the next value that the generator yields. A generator that has not started has no yield to receive the value, so you start it with next() first, which runs it to its first yield."], code("def echo():\n    received = None\n    while True:\n        received = yield received\n\ng = echo()\nnext(g)\nprint(g.send('hi'))", "hi")),
    a("What happens when you call close() on a generator?", "advanced", ["GeneratorExit is raised inside the generator at the point where it is paused, so a finally block or a with statement runs, and the generator ends. If the generator yields again instead of finishing, Python raises a RuntimeError."]),
    a("What are the four states of a generator?", "advanced", ["GEN_CREATED, not yet started, GEN_RUNNING, executing, GEN_SUSPENDED, paused at a yield, and GEN_CLOSED, finished or closed. inspect.getgeneratorstate reports it."]),
    a("What does the return statement do in a generator?", "advanced", ["It ends the generator. The value is not produced as an item. It is carried by the StopIteration as its value attribute, which yield from uses as its own result."]),
    a("How would you process a file of a hundred gigabytes?", "advanced", ["Iterate over the open file, which gives one line at a time, and pass the lines through a pipeline of generators that parse, filter and aggregate. Memory use is one line plus the results you keep, and nothing is read before it is needed."]),
  ],
  takeaways: ["Describe the iterator protocol and what a for loop does with it.", "Explain why an iterator is used up and a list is not.", "Write a generator, with yield and yield from, from memory.", "Explain lazy evaluation and when it is the right choice.", "Describe send, throw and close, and the generator states."],
  references: [{ title: "Python tutorial: iterators and generators", author: "Python Software Foundation", url: "https://docs.python.org/3/tutorial/classes.html#iterators", note: "Iterators, generators and generator expressions." }, { title: "Generator-iterator methods", author: "Python Software Foundation", url: "https://docs.python.org/3/reference/expressions.html#generator-iterator-methods", note: "send, throw and close." }],
});
