import {
  lesson,
  p,
  note,
  warn,
  analogy,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m22-protocol",
  n: 85,
  module: 22,
  packTitle: "Module 22 practice pack",
  title: "The iteration protocol and Symbol.iterator",
  subtitle: "Iterable vs iterator, Symbol.iterator, for-of integration and spread with iterables.",
  intro:
    "Whenever you use for-of, array destructuring, spread ([...x]), or Array.from(x), JavaScript talks to two simple contracts: the iterable protocol and the iterator protocol.",
  introExtra: [
    analogy(
      "An iterable is a book; calling [Symbol.iterator]() hands you a fresh bookmark (an iterator) whose .next() method reads one page at a time."
    ),
    pack("m22", "JavaScript Iterators", "Custom iterables, Symbol.iterator and lazy sequence exercises."),
  ],
  objectives: [
    "Explain the difference between an iterable and an iterator",
    "Drive an iterator manually with .next() and inspect { value, done }",
    "Recognize all language constructs that consume iterables",
  ],
  parts: [
    part(
      "01",
      "Iterable vs iterator",
      3,
      p(
        "An **iterable** is any object with a `[Symbol.iterator]()` method that returns an **iterator**. An **iterator** is any object with a `.next()` method returning `{ value, done }`."
      ),
      code(
        `const letters = ["a", "b"];
const iterator = letters[Symbol.iterator]();

console.log(iterator.next());
console.log(iterator.next());
console.log(iterator.next());`,
        `{ value: 'a', done: false }
{ value: 'b', done: false }
{ value: undefined, done: true }`
      ),
      note(
        "Iterable iterators",
        "Built-in iterators (like arr.values()) also implement [Symbol.iterator]() returning this, so you can pass an iterator directly to for-of."
      )
    ),
    part(
      "02",
      "Language features built on iterables",
      2,
      p(
        "`for...of`, spread (`[...]`), array destructuring (`const [a, b] = ...`), `new Set(...)`, `new Map(...)`, and `Promise.all(...)` all consume iterables—not just arrays."
      ),
      code(
        `const word = "JS";
const uniqueChars = new Set(word);
const [first, second] = uniqueChars;

console.log([...word]);
console.log(first, second);`,
        `[ 'J', 'S' ]
J S`
      ),
      warn(
        "Plain objects are not iterable",
        "Writing for (const x of { a: 1 }) throws TypeError: {...} is not iterable. Use Object.keys(), Object.values(), or Object.entries() to iterate plain objects."
      )
    ),
    part(
      "03",
      "Optional return() cleanup hook",
      2,
      p(
        "If a `for...of` loop exits early via `break` or `throw`, JavaScript calls `iterator.return()` if it exists, giving custom iterators a chance to release resources."
      ),
      code(
        `const tracked = {
  [Symbol.iterator]() {
    let i = 0;
    return {
      next: () => ({ value: ++i, done: false }),
      return() {
        console.log("cleaned up at", i);
        return { done: true };
      },
    };
  },
};

for (const n of tracked) {
  console.log(n);
  if (n === 2) break;
}`,
        `1
2
cleaned up at 2`
      )
    ),
  ],
  mistakes: [
    {
      title: "Iterating a one-shot iterator twice",
      body: "An iterator is stateful and exhausted after done: true. Calling [Symbol.iterator]() on the iterable creates a fresh iterator each time.",
    },
    {
      title: "Forgetting that strings iterate by Unicode code point",
      body: "for (const ch of '😀a') yields the full emoji '😀' then 'a', whereas string indexing s[0] reads UTF-16 code units.",
    },
  ],
  exercises: [
    ex(
      "m22-e1",
      "code",
      "Manual countdown iterable",
      "Create `countdown(start)` that returns an iterable object yielding integers from `start` down to `1` inclusive (empty if `start <= 0`).",
      `function countdown(start) {
  // return an object with [Symbol.iterator]()
}

console.log([...countdown(3)]);`,
      `[ 3, 2, 1 ]`,
      [
        "Return `{ [Symbol.iterator]() { let cur = start; return { next() { ... } }; } }`.",
        "When `cur >= 1`, return `{ value: cur--, done: false }`; otherwise `{ value: undefined, done: true }`.",
      ],
      `export function countdown(start) {
  return {
    [Symbol.iterator]() {
      let cur = start;
      return {
        next() {
          if (cur >= 1) return { value: cur--, done: false };
          return { value: undefined, done: true };
        },
      };
    },
  };
}

console.log([...countdown(3)]);`,
      "Putting let cur = start inside [Symbol.iterator]() ensures every spread or for-of loop starts fresh from start.",
      {
        starter: `export function countdown(start) {
  // TODO
}`,
        packCode: `export function countdown(start) {
  return {
    [Symbol.iterator]() {
      let cur = start;
      return {
        next() {
          if (cur >= 1) return { value: cur--, done: false };
          return { value: undefined, done: true };
        },
      };
    },
  };
}`,
        tests: `assert.deepEqual([...ex.countdown(4)], [4, 3, 2, 1]);
assert.deepEqual([...ex.countdown(0)], []);
const c = ex.countdown(2);
assert.deepEqual([...c], [2, 1]);
assert.deepEqual([...c], [2, 1]);`,
      }
    ),
  ],
  takeaways: [
    "Iterable = has [Symbol.iterator]() returning an iterator.",
    "Iterator = has next() returning { value, done }.",
    "Early exit in for-of invokes iterator.return() for cleanup.",
  ],
  next: {
    id: "m22-custom-iterables",
    title: "Custom iterables and infinite sequences",
    why: "Next, build lazy infinite iterables and transform them with ES2025 Iterator helpers.",
  },
});
