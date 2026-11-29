import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m22-interview",
  module: 22,
  title: "Module 22 interview questions",
  about: "iteration protocol, Symbol.iterator, custom iterables and ES2025 helpers",
  basic: [
    a(
      "What is the difference between an iterable and an iterator?",
      "basic",
      "An iterable is an object implementing [Symbol.iterator]() that returns an iterator. An iterator is an object with a .next() method returning { value, done }."
    ),
    a(
      "Why can you not loop over a plain object with for-of?",
      "basic",
      "Plain objects do not define [Symbol.iterator](). To iterate their keys, values, or pairs with for-of, use Object.keys(), Object.values(), or Object.entries()."
    ),
  ],
  intermediate: [
    a(
      "How do you make a custom class work with spread and for-of?",
      "intermediate",
      "Implement a [Symbol.iterator]() method on the class that returns an iterator object with next() returning { value, done }. Keeping the cursor inside [Symbol.iterator]() allows multiple independent loops.",
      code(
        `class Pair {
  constructor(a, b) { this.a = a; this.b = b; }
  [Symbol.iterator]() {
    let step = 0;
    return {
      next: () => step++ === 0 ? { value: this.a, done: false }
                : step === 2   ? { value: this.b, done: false }
                               : { value: undefined, done: true }
    };
  }
}
console.log([...new Pair("x", "y")]);`,
        `[ 'x', 'y' ]`
      )
    ),
    a(
      "What happens when you break out of a for-of loop early?",
      "intermediate",
      "JavaScript automatically calls iterator.return() if the iterator defines it, letting custom iterables close file handles, timers, or subscriptions."
    ),
  ],
  advanced: [
    a(
      "How do ES2025 Iterator helpers improve on Array.prototype.map/filter?",
      "advanced",
      "Array methods allocate a full intermediate array at every step and cannot work on infinite sequences. Iterator.prototype.{map, filter, take, drop} evaluate lazily one item at a time and stop pulling as soon as .take(n) is satisfied."
    ),
  ],
  takeaways: [
    "Always distinguish iterable ([Symbol.iterator]) from iterator (.next()).",
    "Mention return() for early-exit cleanup.",
    "Highlight lazy evaluation with ES2025 Iterator helpers.",
  ],
  next: {
    id: "m23-overview",
    title: "Module 23: Generators",
    why: "Next, write iterators in half the code using function* and yield.",
  },
});
