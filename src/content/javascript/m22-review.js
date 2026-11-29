import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m22-review",
  module: 22,
  title: "Module 22 review: lazy range iterable",
  intro:
    "In Module 22 you learned how the iterable and iterator protocols power for-of, spread, destructuring, custom classes, and ES2025 lazy iterator pipelines.",
  objectives: [
    "Implement [Symbol.iterator]() cleanly on custom objects and classes",
    "Avoid exhausting or mutating shared iterator state across loops",
    "Combine infinite iterables with ES2025 Iterator helpers",
  ],
  ids: ["m22-protocol", "m22-custom-iterables"],
  notes: {
    "m22-protocol": "Iterable vs iterator, { value, done }, early-exit return() cleanup.",
    "m22-custom-iterables": "Custom Range classes, infinite sequences, ES2025 Iterator.from/take/map.",
  },
  project: {
    short:
      "Build a LazyRange class that supports start, end, and step without allocating an array, then take the first 4 odd numbers squared using ES2025 Iterator helpers.",
    block: {
      title: "LazyRange",
      description:
        "Implement a reusable iterable Range class and pull only the needed elements lazily.",
      ...code(
        `class LazyRange {
  constructor(start, end, step = 1) {
    this.start = start;
    this.end = end;
    this.step = step;
  }

  [Symbol.iterator]() {
    let cur = this.start;
    const { end, step } = this;
    return {
      next() {
        if (cur <= end) {
          const value = cur;
          cur += step;
          return { value, done: false };
        }
        return { value: undefined, done: true };
      },
    };
  }
}

const result = Iterator.from(new LazyRange(1, 1000))
  .filter((n) => n % 2 === 1)
  .map((n) => n * n)
  .take(4)
  .toArray();

console.log(result);`,
        `[ 1, 9, 25, 49 ]`
      ),
    },
  },
  real: {
    lead: "Lazy iteration powers pagination cursors, log scanners, and large dataset streaming.",
    helps: [
      "Process million-line streams without loading every row into an Array",
      "Stop reading as soon as the first matching N items are found",
      "Expose clean for-of APIs on custom collections and trees",
    ],
    title: "Paginated API cursor",
    text: "Wrapping paginated data behind an iterable lets callers write for-of or .take(25) without manually tracking page offsets.",
    takeaway: "Use iterables whenever producing items on demand is cheaper than building an array upfront.",
    tryIt: [
      "Create a small iterable object and iterate it twice with for-of to verify state resets.",
      "Wrap it with Iterator.from() and chain .filter(), .take(3), and .toArray().",
    ],
  },
  quiz: [
    q(
      "recall",
      "Which well-known symbol makes an object iterable in JavaScript?",
      ["Symbol.iterable", "Symbol.iterator", "Symbol.next", "Symbol.forOf"],
      1,
      "An object is iterable if it implements [Symbol.iterator]()."
    ),
    q(
      "recall",
      "What shape must iterator.next() return?",
      ["The next value directly", "{ item, finished }", "{ value, done }", "[value, done]"],
      2,
      "The iterator protocol specifies an object with value and boolean done."
    ),
    q(
      "understand",
      "What happens if you run for (const k of { a: 1, b: 2 })?",
      ["Logs 'a', 'b'", "Logs 1, 2", "Throws TypeError: object is not iterable", "Logs ['a', 1]"],
      2,
      "Plain objects do not implement Symbol.iterator by default."
    ),
    q(
      "understand",
      "Why should cursor state live inside [Symbol.iterator]() rather than on `this`?",
      [
        "Symbols cannot read `this`",
        "So each new for-of or spread gets an independent fresh iterator",
        "To make the object frozen",
        "To prevent garbage collection",
      ],
      1,
      "Storing cursor state per [Symbol.iterator]() call lets the same iterable be looped multiple times."
    ),
    q(
      "recall",
      "Which optional method does for-of call if you break out of a loop early?",
      ["close()", "dispose()", "return()", "stop()"],
      2,
      "Breaking or throwing inside for-of triggers iterator.return() if defined."
    ),
    q(
      "apply",
      "How do you safely get the first 5 values from an infinite iterable `seq` in ES2025?",
      [
        "[...seq].slice(0, 5)",
        "Iterator.from(seq).take(5).toArray()",
        "seq.slice(0, 5)",
        "Array.from(seq).take(5)",
      ],
      1,
      "Spreading or Array.from on an infinite iterable hangs; .take(5) stops after 5 pulls."
    ),
    q(
      "recall",
      "What does Iterator.from(x) return?",
      [
        "An Array copy of x",
        "An Iterator wrapper inheriting Iterator.prototype helper methods",
        "A Promise",
        "A Set",
      ],
      1,
      "Iterator.from adapts iterables or iterator-like objects to standard Iterator helpers."
    ),
    q(
      "understand",
      "When does Iterator.from(arr).map(fn) execute `fn`?",
      [
        "Immediately for all elements",
        "Lazily, one element at a time as values are pulled",
        "On a background thread",
        "Only after .filter()",
      ],
      1,
      "ES2025 Iterator helpers are lazy and execute only when consumed."
    ),
    q(
      "analyse",
      "Why does [...'👍🏼'] have length 2 while [...'😀'] has length 1?",
      [
        "Strings are not iterable",
        "String[Symbol.iterator] iterates Unicode code points, and '👍🏼' is two code points (emoji + skin tone modifier)",
        "Spread splits UTF-8 bytes",
        "Array spread duplicates modifiers",
      ],
      1,
      "String's iterator yields one code point per step; skin-tone emoji combine two code points."
    ),
    q(
      "recall",
      "Which built-in method converts an Iterator helper chain back into an array?",
      ["collect()", "toArray()", "values()", "freeze()"],
      1,
      "Iterator.prototype.toArray() consumes the iterator and returns an Array."
    ),
    q(
      "understand",
      "What is an 'iterable iterator'?",
      [
        "An array of iterators",
        "An iterator whose [Symbol.iterator]() returns `this`",
        "A frozen Set",
        "A WeakMap key",
      ],
      1,
      "Built-in iterators like map.entries() return this from [Symbol.iterator]()."
    ),
    q(
      "apply",
      "Which built-in constructor accepts any iterable as its argument?",
      ["new Set(iterable)", "new Date(iterable)", "new RegExp(iterable)", "JSON.parse(iterable)"],
      0,
      "Set, Map, Array.from, Promise.all, and for-of all accept any iterable."
    ),
    q(
      "understand",
      "What does Iterator.prototype.drop(3) do?",
      [
        "Deletes 3 items from the underlying array",
        "Returns a lazy iterator that skips the first 3 yielded values",
        "Takes only the first 3 values",
        "Throws after 3 items",
      ],
      1,
      "drop(n) skips the first n values lazily without mutating the source."
    ),
    qs(
      "You iterate `const it = [1, 2][Symbol.iterator]();` once with `for (const x of it)` and then run `for (const y of it)` again.",
      "What does the second loop print?",
      ["1 and 2 again", "Nothing, because `it` is already exhausted", "undefined twice", "Throws TypeError"],
      1,
      "An iterator is stateful and single-pass; once done: true is reached, subsequent next() calls stay done."
    ),
    q(
      "recall",
      "What is the memory footprint of iterating an infinite counter iterable with for-of + break?",
      ["O(N) proportional to iterations", "O(1) constant memory", "O(log N)", "O(N^2)"],
      1,
      "Only the current state variables are kept in memory."
    ),
  ],
  takeaways: [
    "Symbol.iterator bridges custom data structures with JS syntax.",
    "Keep iterator state fresh per [Symbol.iterator]() call.",
    "ES2025 Iterator helpers bring lazy functional pipelines directly into standard JS.",
  ],
  next: {
    id: "m22-interview",
    title: "Module 22 interview questions",
    why: "Practise explaining iteration protocols and lazy pipelines in interviews.",
  },
});
