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
  id: "m21-currying-and-pointfree",
  n: 83,
  module: 21,
  title: "Currying, partial application and point-free style",
  subtitle: "Data-last vs data-first APIs, partial application and point-free composition.",
  intro:
    "Two classic techniques make functions fit into pipe and map: currying (turning a multi-argument function into a chain of single-argument functions) and partial application (pre-filling some arguments now and supplying the rest later).",
  objectives: [
    "Distinguish currying from partial application",
    "Design data-last curried helpers for pipelines",
    "Use point-free style where it improves clarity—and avoid it when it hurts readability",
  ],
  parts: [
    part(
      "01",
      "Currying vs partial application",
      3,
      p(
        "**Currying** transforms `f(a, b, c)` into `f(a)(b)(c)`. **Partial application** fixes one or more arguments to produce a function taking the remaining arguments."
      ),
      code(
        `function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (...more) => curried(...args, ...more);
  };
}

const add3 = (a, b, c) => a + b + c;
const curriedAdd = curry(add3);

console.log(curriedAdd(1)(2)(3));
console.log(curriedAdd(1, 2)(3));`,
        `6
6`
      ),
      note(
        "fn.length limitation",
        "fn.length counts parameters before the first default or rest parameter. If a function uses default parameters or ...rest, pass the arity explicitly instead of relying on fn.length."
      )
    ),
    part(
      "02",
      "Data-last order for pipelines",
      2,
      p(
        "To use a helper inside `pipe`, put the configuration arguments first and the **data last**."
      ),
      code(
        `const map = (fn) => (arr) => arr.map(fn);
const filter = (pred) => (arr) => arr.filter(pred);
const prop = (key) => (obj) => obj[key];
const gt = (min) => (n) => n > min;

const pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);

const highScores = pipe(
  filter((u) => gt(80)(u.score)),
  map(prop("name"))
);

console.log(highScores([
  { name: "Mia", score: 92 },
  { name: "Leo", score: 74 },
  { name: "Zoe", score: 85 },
]));`,
        `[ 'Mia', 'Zoe' ]`
      )
    ),
    part(
      "03",
      "Point-free style and its traps",
      2,
      p(
        "**Point-free** (tacit) style defines functions without naming their data argument: `const names = map(prop('name'))` instead of `(users) => users.map((u) => u.name)`."
      ),
      code(
        `// Trap: Array.prototype.map passes (value, index, array)!
console.log(["10", "10", "10"].map(parseInt));

// Safe: explicit unary wrapper
console.log(["10", "10", "10"].map((s) => Number.parseInt(s, 10)));`,
        `[ 10, NaN, 2 ]
[ 10, 10, 10 ]`
      ),
      warn(
        "Extra callback arguments",
        "Passing a multi-argument function directly to .map() or .filter() passes (value, index, array) as extra arguments. Wrap callbacks explicitly unless you know the function ignores extra parameters."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using point-free callbacks with multi-arity built-ins",
      body: "['1', '2', '3'].map(parseInt) passes the index as the radix (1, 2, ...), producing NaN. Wrap it as (s) => parseInt(s, 10).",
    },
    {
      title: "Putting data first in curried pipeline helpers",
      body: "filter(arr)(pred) forces you to know the array upfront. filter(pred)(arr) lets you pre-configure the predicate and pass data later in pipe().",
    },
  ],
  exercises: [
    ex(
      "m21-e3",
      "code",
      "Generic curry helper",
      "Write `curry(fn)` so that any fixed-arity function `fn` can be called either with all arguments at once or incrementally one or more arguments at a time.",
      `function curry(fn) {
  // your code here
}

const multiply3 = curry((a, b, c) => a * b * c);
console.log(multiply3(2)(3)(4));
console.log(multiply3(2, 3)(4));`,
      `24
24`,
      [
        "Compare `args.length >= fn.length`.",
        "When fewer arguments are given, return `(...rest) => curried(...args, ...rest)`.",
      ],
      `export function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (...rest) => curried(...args, ...rest);
  };
}

const multiply3 = curry((a, b, c) => a * b * c);
console.log(multiply3(2)(3)(4));
console.log(multiply3(2, 3)(4));`,
      "Checking args.length against fn.length supports both strict single-arg calls and grouped partial calls.",
      {
        starter: `export function curry(fn) {
  // TODO
}`,
        packCode: `export function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {
      return fn(...args);
    }
    return (...rest) => curried(...args, ...rest);
  };
}`,
        tests: `const sum4 = ex.curry((a, b, c, d) => a + b + c + d);
assert.equal(sum4(1)(2)(3)(4), 10);
assert.equal(sum4(1, 2)(3, 4), 10);
assert.equal(sum4(1, 2, 3, 4), 10);`,
      }
    ),
  ],
  takeaways: [
    "Currying converts f(a, b) into f(a)(b); partial application fixes some arguments early.",
    "Data-last parameter order makes helpers directly composable in pipe().",
    "Be careful with point-free callbacks on .map() because extra (index, array) arguments are passed.",
  ],
  next: {
    id: "m21-recursion",
    title: "Recursion and tail call optimisation",
    why: "Next, solve tree and nested data problems cleanly with recursion—and know JS stack limits.",
  },
});
