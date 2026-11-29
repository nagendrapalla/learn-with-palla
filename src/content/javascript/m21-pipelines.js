import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m21-pipelines",
  n: 82,
  module: 21,
  title: "Pipelines and array method chaining",
  subtitle: "Method chains, compose/pipe utilities and functor containers.",
  intro:
    "Once you have small pure functions, you want a clean way to feed the output of one into the input of the next without deeply nested calls like f(g(h(x))). That linear data-flow style is a pipeline.",
  objectives: [
    "Write clear filter/map/reduce array chains without hidden side effects",
    "Implement and use pipe (left-to-right) and compose (right-to-left) utilities",
    "Understand the functor Box pattern for chaining transformations safely",
  ],
  parts: [
    part(
      "01",
      "Array method chaining",
      2,
      p(
        "Array methods that return arrays (`filter`, `map`, `flatMap`, `toSorted`) naturally form a left-to-right pipeline."
      ),
      code(
        `const orders = [
  { id: 1, total: 40, paid: true },
  { id: 2, total: 15, paid: false },
  { id: 3, total: 80, paid: true },
];

const paidRevenue = orders
  .filter((o) => o.paid)
  .map((o) => o.total * 1.1)
  .reduce((sum, n) => sum + n, 0);

console.log(Number(paidRevenue.toFixed(2)));`,
        `132`
      )
    ),
    part(
      "02",
      "Building pipe and compose",
      3,
      p(
        "`pipe(...fns)` runs functions left-to-right using `reduce`, matching how humans read data flow. `compose(...fns)` runs right-to-left using `reduceRight`, matching mathematical notation `(f ∘ g)(x) = f(g(x))`."
      ),
      code(
        `const pipe = (...fns) => (initial) =>
  fns.reduce((acc, fn) => fn(acc), initial);

const compose = (...fns) => (initial) =>
  fns.reduceRight((acc, fn) => fn(acc), initial);

const trim = (s) => s.trim();
const lower = (s) => s.toLowerCase();
const slugify = (s) => s.replace(/\\s+/g, "-");

const toSlugPipe = pipe(trim, lower, slugify);
const toSlugCompose = compose(slugify, lower, trim);

console.log(toSlugPipe("  Hello FP World  "));
console.log(toSlugCompose("  Hello FP World  "));`,
        `hello-fp-world
hello-fp-world`
      ),
      note(
        "Unary pipeline steps",
        "Every step in pipe/compose takes one input and returns one output. When a function needs configuration (like multiply by 2), currying or partial application supplies the config first."
      )
    ),
    part(
      "03",
      "Functor wrappers (Box)",
      2,
      p(
        "A **functor** is any container with a `.map(fn)` method that transforms the wrapped value and returns a new container of the same type—just like `Array.prototype.map` does."
      ),
      code(
        `const Box = (value) => ({
  map: (fn) => Box(fn(value)),
  fold: (fn) => fn(value),
});

const result = Box("  42 ")
  .map((s) => s.trim())
  .map(Number)
  .map((n) => n * 2)
  .fold((n) => \`Result: \${n}\`);

console.log(result);`,
        `Result: 84`
      )
    ),
  ],
  mistakes: [
    {
      title: "Confusing argument order in pipe vs compose",
      body: "pipe(a, b, c)(x) runs a then b then c. compose(a, b, c)(x) runs c then b then a. Pick one convention per codebase—most JS teams prefer pipe.",
    },
    {
      title: "Dropping the return value in a pipeline step",
      body: "If one function in pipe forgets to return a value, the next function receives undefined and fails downstream.",
    },
  ],
  exercises: [
    ex(
      "m21-e2",
      "code",
      "Implement pipe and normalize tags",
      "Implement `pipe(...fns)` and use it to build `cleanTags(csv)` that splits a comma-separated string, trims each tag, lowercases it, and removes empty tags.",
      `const pipe = (...fns) => (value) => { /* ... */ };
const cleanTags = pipe(/* ... */);
console.log(cleanTags(" JS,  , FP , Arrays "));`,
      `[ 'js', 'fp', 'arrays' ]`,
      [
        "In `pipe(...fns)`, return `(value) => fns.reduce((acc, fn) => fn(acc), value)`.",
        "Chain `split(',')`, `map(trim + toLowerCase)`, and `filter(Boolean)`.",
      ],
      `export const pipe = (...fns) => (value) =>
  fns.reduce((acc, fn) => fn(acc), value);

export const cleanTags = pipe(
  (csv) => csv.split(","),
  (arr) => arr.map((s) => s.trim().toLowerCase()),
  (arr) => arr.filter(Boolean)
);

console.log(cleanTags(" JS,  , FP , Arrays "));`,
      "pipe composes small unary transformations from left to right without intermediate variables.",
      {
        starter: `export const pipe = (...fns) => {
  // TODO
};

export const cleanTags = pipe(
  // TODO: split, trim+lowercase, filter non-empty
);`,
        packCode: `export const pipe = (...fns) => (value) =>
  fns.reduce((acc, fn) => fn(acc), value);

export const cleanTags = pipe(
  (csv) => csv.split(","),
  (arr) => arr.map((s) => s.trim().toLowerCase()),
  (arr) => arr.filter(Boolean)
);`,
        tests: `const fn = ex.pipe((n) => n + 1, (n) => n * 10);
assert.equal(fn(2), 30);
assert.deepEqual(ex.cleanTags(" JS,  , FP , Arrays "), ["js", "fp", "arrays"]);`,
      }
    ),
  ],
  takeaways: [
    "pipe executes functions left-to-right; compose executes right-to-left.",
    "Unary functions plug cleanly into pipelines without temporary variables.",
    "Functors wrap a value and expose .map(fn) to transform it safely.",
  ],
  next: {
    id: "m21-currying-and-pointfree",
    title: "Currying, partial application and point-free style",
    why: "Next, adapt multi-argument functions so they snap straight into pipe().",
  },
});
