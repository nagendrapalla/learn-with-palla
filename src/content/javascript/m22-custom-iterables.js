import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m22-custom-iterables",
  n: 86,
  module: 22,
  title: "Custom iterables and infinite sequences",
  subtitle: "Making objects iterable, lazy sequences and ES2025 iterator helpers.",
  intro:
    "Because iterators compute values one .next() call at a time, an iterable can represent an infinite sequence—like all positive integers or Fibonacci numbers—in constant memory, and ES2025 Iterator helpers let you map, filter, and take from it lazily.",
  objectives: [
    "Make custom classes iterable with [Symbol.iterator]()",
    "Design infinite lazy sequences safely bounded by consumer take/break",
    "Use ES2025 Iterator.from and Iterator.prototype.{map, filter, take, drop, toArray}",
  ],
  parts: [
    part(
      "01",
      "Making custom classes iterable",
      3,
      p(
        "Any class can plug directly into `for...of`, spread, and `Set`/`Array.from` by defining `[Symbol.iterator]()`."
      ),
      code(
        `class Range {
  constructor(start, end, step = 1) {
    this.start = start;
    this.end = end;
    this.step = step;
  }

  [Symbol.iterator]() {
    let current = this.start;
    const { end, step } = this;
    return {
      next() {
        if (current <= end) {
          const value = current;
          current += step;
          return { value, done: false };
        }
        return { value: undefined, done: true };
      },
    };
  }
}

console.log([...new Range(2, 10, 2)]);`,
        `[ 2, 4, 6, 8, 10 ]`
      )
    ),
    part(
      "02",
      "ES2025 Iterator helpers (lazy pipelines)",
      3,
      p(
        "Before ES2025, using `.map()` or `.filter()` meant converting an iterable into an Array first—allocating intermediate arrays and breaking infinite sequences. ES2025 adds lazy `.map()`, `.filter()`, `.take()`, `.drop()`, and `.toArray()` directly on `Iterator.prototype`."
      ),
      code(
        `const naturals = {
  [Symbol.iterator]() {
    let n = 1;
    return { next: () => ({ value: n++, done: false }) };
  },
};

const firstFiveEvenSquares = Iterator.from(naturals)
  .filter((n) => n % 2 === 0)
  .map((n) => n * n)
  .take(5)
  .toArray();

console.log(firstFiveEvenSquares);`,
        `[ 4, 16, 36, 64, 100 ]`,
        { since: "ES2025" }
      ),
      warn(
        "Never call .toArray() or [...seq] on an unbounded infinite iterator",
        "Always bound an infinite iterator with .take(n) or break inside for-of before materializing into an array."
      )
    ),
    part(
      "03",
      "Why lazy iteration saves work",
      2,
      p(
        "In `[1..1_000_000].filter(...).map(...).slice(0, 3)`, eager arrays process all one million items twice. With lazy `Iterator` helpers, processing stops the moment the 3rd item is produced."
      ),
      note(
        "Iterator.from()",
        "Iterator.from(iterableOrIterator) wraps any custom iterable or plain { next() } object so it inherits all Iterator.prototype helper methods."
      )
    ),
  ],
  mistakes: [
    {
      title: "Spreading an infinite iterable without .take()",
      body: "[...naturals] loops forever until Node runs out of memory. Always slice lazily with .take(k) or break.",
    },
    {
      title: "Assuming custom { [Symbol.iterator]() } objects automatically inherit Iterator.prototype",
      body: "Plain iterator objects `{ next() {} }` do not inherit Iterator.prototype unless wrapped with Iterator.from(...) or created via a generator.",
    },
  ],
  exercises: [
    ex(
      "m22-e2",
      "code",
      "Lazy Fibonacci sequence",
      "Write `fibSequence()` returning an iterable of Fibonacci numbers starting `0, 1, 1, 2, 3, 5, ...` and `firstNFib(n)` returning an array of the first `n` Fibonacci numbers using `Iterator.from(...).take(n).toArray()`.",
      `function fibSequence() {
  // infinite Fibonacci iterable
}

function firstNFib(n) {
  // return array of first n numbers
}

console.log(firstNFib(7));`,
      `[
  0, 1, 1, 2,
  3, 5, 8
]`,
      [
        "Inside `[Symbol.iterator]()`, keep `let a = 0, b = 1`.",
        "On each `next()`, save `const value = a; [a, b] = [b, a + b]; return { value, done: false };`.",
      ],
      `export function fibSequence() {
  return {
    [Symbol.iterator]() {
      let a = 0;
      let b = 1;
      return {
        next() {
          const value = a;
          [a, b] = [b, a + b];
          return { value, done: false };
        },
      };
    },
  };
}

export function firstNFib(n) {
  return Iterator.from(fibSequence()).take(n).toArray();
}

console.log(firstNFib(7));`,
      "Each consumer gets its own [a, b] pair because state lives inside [Symbol.iterator](), and Iterator.from().take(n).toArray() pulls only n values.",
      {
        starter: `export function fibSequence() {
  // TODO: infinite iterable yielding 0, 1, 1, 2, 3, ...
}

export function firstNFib(n) {
  // TODO: return first n Fibonacci numbers as an array
}`,
        packCode: `export function fibSequence() {
  return {
    [Symbol.iterator]() {
      let a = 0;
      let b = 1;
      return {
        next() {
          const value = a;
          [a, b] = [b, a + b];
          return { value, done: false };
        },
      };
    },
  };
}

export function firstNFib(n) {
  return Iterator.from(fibSequence()).take(n).toArray();
}`,
        tests: `assert.deepEqual(ex.firstNFib(0), []);
assert.deepEqual(ex.firstNFib(7), [0, 1, 1, 2, 3, 5, 8]);`,
      }
    ),
  ],
  takeaways: [
    "Custom classes become for-of and spread compatible by implementing [Symbol.iterator]().",
    "Infinite sequences are safe and constant-memory when consumed lazily.",
    "ES2025 Iterator.from and Iterator.prototype helpers bring map/filter/take/toArray to any iterator.",
  ],
  next: {
    id: "m22-review",
    title: "Module 22 review: lazy range iterable",
    why: "Consolidate iteration protocols with a LazyRange mini project and 15-question quiz.",
  },
});
