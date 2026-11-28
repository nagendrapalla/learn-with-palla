import { review, q, qs } from "./_kit.js";

export default review({
  id: "m16-review", module: 16,
  title: "Module 16 review: check yourself and build a sales report",
  intro: "You have finished the five lessons of Module 16. This page pulls them together: a recap, a sales report built from small pure functions, a real-world case about caching in the standard library and the rules its documentation gives, and a quiz.",
  objectives: ["Recall the main ideas of Module 16 without looking back", "Build a report from pure functions, a sort, groupby and operator tools", "See where the standard library uses caching, and when the documentation says not to", "Find the gaps in your understanding with a 15-question quiz"],
  ids: ["m16-functional-ideas", "m16-map-filter-reduce", "m16-functools-caching", "m16-itertools-operator", "m16-fp-vs-oop"],
  notes: ["Pure functions return the same result and change nothing. Build new values instead of changing old ones, and keep effects at the edges.", "map and filter are lazy, reduce needs a start value, zip stops at the shortest, and any and all stop early.", "lru_cache and cache remember the results of pure functions with hashable arguments. cached_property computes once.", "groupby needs sorted input. itemgetter and attrgetter replace lambdas, and combinations and product enumerate.", "Functions suit transforming data, objects suit state with a lifetime, and the two mix well with immutable records."],
  project: {
    short: "a sales report", block: {
      title: "Sales report",
      goal: "Write a report from a list of sales records, using only pure functions. It must give the total, the total for each region, the best region, and the items of the big sales.",
      requirements: ["Starts with a docstring, and each function has one", "total(sales) adds up the amounts, and works on any iterable of records", "totals_by_region(sales) returns a dictionary of region to total, using sorted, groupby and itemgetter, with the regions in alphabetical order", "best_region(totals) returns the region with the biggest total, using max with a key", "big_items(sales, minimum) returns the list of item names whose amount is at least the minimum", "No function changes SALES, and nothing is printed except at the end of the program"],
      steps: ["Write total with sum and a generator expression, and test it.", "Write totals_by_region: sort by region, group by region, and total each group.", "Write best_region with max(totals, key=totals.get).", "Write big_items with a list comprehension.", "Print the four answers, and then check that SALES is unchanged."],
      starter: { filename: "report.py", code: `"""..."""\nfrom itertools import groupby\nfrom operator import itemgetter\n\nSALES = [\n    {"region": "south", "item": "pen", "amount": 30},\n    {"region": "north", "item": "book", "amount": 120},\n    {"region": "south", "item": "bag", "amount": 200},\n    {"region": "north", "item": "pen", "amount": 45},\n    {"region": "east", "item": "pen", "amount": 15},\n]\n\n\ndef total(sales):\n    ...\n` },
      stretch: ["Add a function that returns the average sale for each region.", "Add a running total of the sales in their given order, with itertools.accumulate.", "Cache a function that returns the totals, and print cache_info after two calls."],
      solution: { filename: "report.py", output: "410\n{'east': 15, 'north': 165, 'south': 230}\nsouth\n['book', 'bag']", code: `"""A sales report made of small pure functions."""
from itertools import groupby
from operator import itemgetter

SALES = [
    {"region": "south", "item": "pen", "amount": 30},
    {"region": "north", "item": "book", "amount": 120},
    {"region": "south", "item": "bag", "amount": 200},
    {"region": "north", "item": "pen", "amount": 45},
    {"region": "east", "item": "pen", "amount": 15},
]


def total(sales):
    """Return the sum of the amounts."""
    return sum(sale["amount"] for sale in sales)


def totals_by_region(sales):
    """Return {region: total}, with the regions in alphabetical order."""
    ordered = sorted(sales, key=itemgetter("region"))
    return {region: total(group) for region, group in groupby(ordered, key=itemgetter("region"))}


def best_region(totals):
    """Return the region with the biggest total."""
    return max(totals, key=totals.get)


def big_items(sales, minimum):
    """Return the items of the sales of at least minimum."""
    return [sale["item"] for sale in sales if sale["amount"] >= minimum]


print(total(SALES))
print(totals_by_region(SALES))
print(best_region(totals_by_region(SALES)))
print(big_items(SALES, 100))` },
      solutionNote: "Every function takes its data in and returns a new value, so each can be tested alone, and SALES is never changed. sorted comes before groupby because groupby only groups neighbours. There are many correct answers.",
    },
  },
  real: {
    lead: "Caching is one of the oldest ways to make a program faster, and the standard library uses it itself. It is also a good example of a tool that comes with rules. This module helps in four everyday ways.",
    helps: [
      { title: "Fewer bugs from shared state", text: "Pure functions and new values mean that a change in one place cannot quietly break another." },
      { title: "Tests that need no set-up", text: "A function that depends only on its arguments is tested with one call and one comparison." },
      { title: "Speed for free", text: "A cache on a pure function can turn a very slow calculation into a fast one." },
      { title: "Shorter, clearer data code", text: "The built-in tools and itertools replace loops with a word that says what the loop was for." },
    ],
    title: "Caching in the standard library, and the rules that come with it",
    text: ["The documentation of the re module says that the compiled versions of the most recent patterns, given to re.compile and to the module-level matching functions, are cached. So a program that uses only a few regular expressions at a time does not need to worry about compiling them. This is memoization, done for you, and it is safe because compiling a pattern gives the same result every time.", "The documentation of functools.lru_cache says that the cache can save time when an expensive or input-and-output-bound function is called repeatedly with the same arguments. It also sets out the limits. The arguments must be hashable, since a dictionary is used to store the results. And it does not make sense to cache functions with side effects, functions that must create a distinct mutable object on each call, or impure functions such as time() or random().", "Those limits are the ideas of this module put in a sentence: a cache is only correct for a pure function."],
    takeaway: "Caching is a bargain only for pure functions with hashable arguments. Check both before you add @cache, and bound the cache if the arguments never repeat.",
    tryIt: ["Find a slow function of yours, and ask whether it is pure. If it is, time it with and without @cache.", "Look for a function with print or a global in it, and move the calculation into a pure helper.", "Call fib.cache_info() on a cached function after a few calls, and explain the hits and misses."],
  },
  takeaways: ["Pure functions and immutable values make code easy to test and reason about.", "map, filter, reduce, zip, any and all, with itertools and operator, replace many loops.", "lru_cache and cache speed up pure functions, within the limits that the documentation gives.", "groupby needs sorted input, and the lazy tools are used up after one pass.", "Choose functions for transforming data and objects for state, and mix them with immutable records."],
  next: { id: "m16-interview", connection: "Finish the module with the questions that interviewers and colleagues ask about these ideas, and practise answering them out loud." },
  references: [
    { title: "functools.lru_cache", author: "Python Software Foundation", url: "https://docs.python.org/3/library/functools.html#functools.lru_cache", note: "What the cache is for, and the cases where it does not make sense." },
    { title: "re.compile", author: "Python Software Foundation", url: "https://docs.python.org/3/library/re.html#re.compile", note: "The note that recent compiled patterns are cached." },
  ],
  quiz: [
    q("concept", "Which of these makes a function impure?", ["Returning a list", "Appending to a list that was passed in", "Using a loop", "Having a docstring"], 1, "Changing an argument is a side effect."),
    q("concept", "What does list(map(len, ['a', 'bcd'])) give?", ["['a', 'bcd']", "[1, 3]", "4", "An error"], 1, "map applies len to each item."),
    q("concept", "What does functools.reduce need so that it can handle an empty list?", ["A second function", "A starting value as a third argument", "A generator", "Nothing"], 1, "Without a start value, an empty sequence is a TypeError."),
    q("concept", "What does zip stop at?", ["The longest input", "The shortest input", "The first input", "A TypeError, always"], 1, "Extra items of the longer inputs are ignored, unless you use strict=True or zip_longest."),
    q("concept", "What does all([]) return?", ["False", "True", "None", "An error"], 1, "No item is false, so all is true."),
    q("concept", "What must be true of the arguments of an lru_cache function?", ["They must be numbers", "They must be hashable", "There can be only one", "They must be keyword arguments"], 1, "The arguments are used as a dictionary key."),
    q("concept", "What does itemgetter(1) do?", ["Gets the first item", "Builds a function that returns item 1 of its argument", "Sorts by item", "Makes a tuple"], 1, "It is the same as lambda x: x[1], and is faster."),
    qs("You call groupby on a list of words by first letter, and the same letter appears in two groups.", "What was missed?", ["A start value", "Sorting the list by the same key first", "A set", "A generator"], 1, "groupby only groups consecutive items with the same key."),
    qs("You decorate a function that reads the clock with @cache, and it keeps returning the first time.", "What is wrong?", ["The cache is too small", "The function is not pure, so its stored answer is stale", "cache needs maxsize", "Clocks cannot be cached"], 1, "Only pure functions are safe to cache."),
    qs("A function removes duplicate entries from a list that is passed in, by calling items.remove, and the caller’s list changes.", "How would you fix it in the functional style?", ["Return a new list, and leave the argument alone", "Use a global", "Make it recursive", "Wrap it in try"], 0, "Build and return a new value, so callers keep their data."),
    qs("You need the sum of squares of the odd numbers in a list, as a single readable line.", "Which is the best choice?", ["A while loop with an index", "sum(n * n for n in numbers if n % 2)", "reduce with three lambdas", "A class with three methods"], 1, "A generator expression with sum says it directly."),
    q("advanced", "Which of these should not be cached with lru_cache, according to the documentation?", ["A function that adds two numbers", "A function that calls random()", "A function that parses a fixed string", "A function that computes a factorial"], 1, "Impure functions, such as those using random or the time, do not make sense to cache."),
    q("advanced", "Why does CPython not make deep recursion as safe as in some functional languages?", ["It has no functions", "It has no tail-call optimisation, so each call keeps a frame, and the recursion limit applies", "It forbids recursion", "It only allows lambdas"], 1, "A loop is the right tool for long chains."),
    q("advanced", "What does the re module’s documentation say about compiled patterns?", ["They are never kept", "The compiled versions of the most recent patterns are cached", "They must be compiled by hand each time", "They are saved to disk"], 1, "So a program using a few regular expressions need not worry about compiling them."),
  ],
});
