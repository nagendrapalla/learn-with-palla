import { lesson, p, note, warn, code, part, ex, table } from "./_kit.js";

export default lesson({
  id: "m46-promises-symbols",
  n: 184,
  module: 46,
  title: "Promises, Symbols, iterators and generators",
  subtitle: "ES2015 Promise, Symbol, iteration protocol and generator functions.",
  intro:
    "ES2015 standardised asynchronous composition with `Promise`, unique property keys with `Symbol`, custom iteration via `Symbol.iterator`, and pausable functions with `function*` generators.",
  objectives: [
    "Chain and compose Promises with `.then()`, `.catch()`, `Promise.all`, and `Promise.race`",
    "Create unique property keys with `Symbol()` and implement `Symbol.iterator` on custom objects",
    "Write generator functions (`function*` / `yield`) for lazy sequences and custom iterables",
  ],
  parts: [
    part(
      "01",
      "Promises — flattening callback chains",
      3,
      p(
        "A `Promise` represents an eventual value in one of three states: `pending`, `fulfilled`, or `rejected`. Chaining `.then()` avoids nested callbacks and centralises errors in `.catch()`."
      ),
      code(
        `const fetchValue = (v) => new Promise((resolve) => resolve(v));

fetchValue(10)
  .then((n) => n * 2)
  .then((n) => n + 5)
  .then((result) => console.log(result))
  .catch((err) => console.error(err));

Promise.all([fetchValue('a'), fetchValue('b')]).then((vals) =>
  console.log(vals.join('-'))
);`,
        `a-b\n25`
      ),
      note(
        "Promise combinators in ES2015",
        "ES2015 shipped `Promise.all` (all must fulfil) and `Promise.race` (first settled wins). `Promise.allSettled` (ES2020) and `Promise.any` (ES2021) came later."
      )
    ),
    part(
      "02",
      "Symbols — unique, non-colliding keys",
      3,
      p(
        "`Symbol()` creates a guaranteed-unique primitive value. Symbol-keyed properties do not appear in `for...in` or `Object.keys()`, making them ideal for metadata and well-known protocol hooks like `Symbol.iterator`."
      ),
      code(
        `const id = Symbol('id');
const user = { name: 'Ada', [id]: 42 };

console.log(user[id]);
console.log(Object.keys(user));
console.log(Symbol('id') === Symbol('id'));`,
        `42\n[ 'name' ]\nfalse`
      )
    ),
    part(
      "03",
      "The iteration protocol and generators",
      3,
      p(
        "Any object with a `[Symbol.iterator]()` method returning `{ next() { return { value, done }; } }` works with `for...of`, spread `...`, and destructuring. Generator functions (`function*`) implement this protocol automatically using `yield`."
      ),
      code(
        `function* range(start, end) {
  for (let i = start; i <= end; i++) {
    yield i;
  }
}

console.log([...range(1, 5)]);

const custom = {
  *[Symbol.iterator]() {
    yield 'first';
    yield 'second';
  },
};
for (const item of custom) {
  console.log(item);
}`,
        `[ 1, 2, 3, 4, 5 ]\nfirst\nsecond`
      ),
      warn(
        "Generators are single-use",
        "Calling a generator function returns a generator iterator. Once exhausted (`done: true`), iterating it again yields nothing — call the generator function again for a fresh sequence."
      )
    ),
  ],
  mistakes: [
    {
      title: "Forgetting to `return` inside `.then()`",
      body: "If a `.then()` callback does not `return` a value or Promise, the next `.then()` receives `undefined`.",
    },
    {
      title: "Expecting `JSON.stringify` to include Symbol keys",
      body: "`JSON.stringify` and `Object.keys()` ignore Symbol-keyed properties. Use `Object.getOwnPropertySymbols(obj)` when you need to inspect them.",
    },
  ],
  exercises: [
    ex(
      "m46-e5",
      "code",
      "Fibonacci generator",
      "Write a generator `function* fib(limit)` that yields the first `limit` Fibonacci numbers starting with `0, 1`. Spread `fib(7)` into an array and log it.",
      `function* fib(limit) { /* ... */ }`,
      `[\n  0, 1, 1, 2,\n  3, 5, 8\n]`,
      [
        "Track `let a = 0, b = 1;` and loop `limit` times.",
        "In each step, `yield a;` then `[a, b] = [b, a + b];`.",
      ],
      `function* fib(limit) {
  let a = 0, b = 1;
  for (let i = 0; i < limit; i++) {
    yield a;
    [a, b] = [b, a + b];
  }
}
console.log([...fib(7)]);`,
      "Generators pause at each `yield`, producing values lazily on demand.",
      {
        starter: `function* fib(limit) {
  // yield first limit Fibonacci numbers
}`,
        packCode: `export function* fib(limit) {
  let a = 0, b = 1;
  for (let i = 0; i < limit; i++) {
    yield a;
    [a, b] = [b, a + b];
  }
}`,
        tests: `assert.deepEqual([...ex.fib(7)], [0, 1, 1, 2, 3, 5, 8]);
assert.deepEqual([...ex.fib(1)], [0]);`,
      }
    ),
  ],
  takeaways: [
    "Promises represent eventual values and flatten nested async callbacks into `.then()` chains.",
    "`Symbol` creates unique keys; well-known symbols like `Symbol.iterator` hook into language syntax.",
    "Generator functions (`function*` + `yield`) build lazy iterators with minimal boilerplate.",
  ],
  next: {
    id: "m46-collections-proxy",
    title: "Map, Set, WeakMap, WeakSet, Proxy and Reflect",
    why: "Finish the ES2015 tour with the new collection types and the first metaprogramming APIs.",
  },
});
