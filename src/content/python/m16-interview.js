import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m16-interview", module: 16,
  title: "Module 16 interview questions: Functional Programming",
  about: "functional programming",
  basic: [
    a("What is a pure function?", "basic", ["A function whose result depends only on its arguments, and which changes nothing outside itself: no printing, no modifying arguments or globals, no reading the clock. The same arguments always give the same result."]),
    a("What do map and filter do?", "basic", ["map applies a function to every item of an iterable, and filter keeps the items for which a function returns true. In Python 3 both return lazy iterators, so you use list() to see the results."], code("print(list(map(len, ['a', 'bcd'])))\nprint(list(filter(None, [0, 1, 2])))", "[1, 3]\n[1, 2]")),
    a("What is immutability, and which built-in types have it?", "basic", ["An immutable value cannot be changed after it is made, so any change gives a new value. Numbers, strings, tuples, frozensets and bytes are immutable, and lists, dictionaries and sets are not."]),
    a("What does reduce do?", "basic", ["It combines the items of an iterable into one value by applying a two-argument function from left to right, starting from an optional initial value. In Python 3 it lives in functools."]),
    a("What do any and all do?", "basic", ["any is true if at least one item is true, and all is true if every item is. Both stop as soon as the answer is known, and all of an empty collection is True, and any is False."]),
  ],
  intermediate: [
    a("Why are pure functions easier to test?", "intermediate", ["They need no set-up and no clean-up, since the result depends only on the arguments. You call them and compare the result, with no mocks, files or global state."]),
    a("What is memoization, and how do you do it in Python?", "intermediate", ["Storing the results of a function by its arguments, so that a repeated call returns the stored result. functools.lru_cache, or cache from 3.9, does it as a decorator. It is only correct for pure functions with hashable arguments."], code("from functools import cache\n\n@cache\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nprint(fib(30))", "832040")),
    a("What does zip do, and what happens with lists of different lengths?", "intermediate", ["It pairs items by position and gives tuples. It stops at the shortest input, unless you pass strict=True from Python 3.10, which raises an error, or use itertools.zip_longest."]),
    a("Why must the input to groupby be sorted?", "intermediate", ["groupby only groups consecutive items with the same key. Equal keys that are not next to each other produce separate groups, so sort by the same key first."]),
    a("When would you use a comprehension rather than map and filter?", "intermediate", ["When it reads better, which is usually the case when a lambda would be needed. [x * 2 for x in items if x > 0] is clearer than map with filter and two lambdas. map is nice when a named function exists, as in map(str, numbers)."]),
    a("What is the difference between an iterator pipeline and a list pipeline?", "intermediate", ["A pipeline of generators or lazy tools handles one item at a time, so it uses little memory and can stop early. A pipeline of lists builds each stage fully before the next begins. The lazy kind is also used up after one pass."]),
  ],
  advanced: [
    a("Does Python support tail-call optimisation, and what does that mean for recursion?", "advanced", ["No. CPython keeps a stack frame for every call, so a deeply recursive function hits the recursion limit, 1000 by default, even when the recursion is in tail position. Use a loop for long chains, and recursion for naturally nested data."]),
    a("What are the risks of caching with lru_cache?", "advanced", ["A cached impure function returns stale results. Arguments must be hashable. An unbounded cache grows without limit. And caching a method keeps a reference to the instance, so it stays alive. Use maxsize, and cache pure functions."]),
    a("How do you decide between a functional and an object-oriented design?", "advanced", ["Use functions to transform data, which means pipelines, parsing and calculations. Use objects for things with identity, state and a lifetime, such as an account or a connection. Combine them by passing immutable records to pure functions, and by keeping state in a small object."]),
    a("What is the functional core, imperative shell idea?", "advanced", ["Keep the logic in pure functions that take values and return values, and put input, output and other side effects in a thin outer layer that calls them. The core is easy to test and reason about, and the shell is small."]),
    a("What does functools.singledispatch do?", "advanced", ["It makes a function that chooses an implementation by the type of its first argument. You register versions for types with @func.register, and the base function handles the rest. It replaces a chain of isinstance tests."]),
  ],
  takeaways: ["Define purity and immutability, and say why they help.", "Know map, filter, reduce, zip, any and all, and when a comprehension is better.", "Explain memoization and the rules for lru_cache.", "Know the main itertools and operator tools, and the groupby trap.", "Give a reasoned answer to when you would choose a functional design."],
  references: [{ title: "Python HOWTO: functional programming", author: "Python Software Foundation", url: "https://docs.python.org/3/howto/functional.html", note: "The functional style in Python." }, { title: "functools", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html", note: "reduce, lru_cache, cache and the rest." }],
});
