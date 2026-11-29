import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m23-review",
  module: 23,
  title: "Module 23 review: infinite Fibonacci generator",
  intro:
    "In Module 23 you saw how function* replaces boilerplate iterator objects, how next(value) enables two-way communication, how yield* delegates cleanly, and how generators model state machines.",
  objectives: [
    "Author lazy and infinite generators with function* and yield",
    "Delegate to sub-generators and iterables with yield*",
    "Use generators cleanly for state machines and understand async/await roots",
  ],
  ids: ["m23-basics", "m23-delegation-and-pipelines", "m23-state-machines"],
  notes: {
    "m23-basics": "function*, lazy start, two-way next(value), return() and throw().",
    "m23-delegation-and-pipelines": "yield* delegation, recursive tree walks, ES2025 Iterator helpers.",
    "m23-state-machines": "Sequential state machines and Promise-yielding runners.",
  },
  project: {
    short:
      "Build an infinite FibGenerator using function* and pull the first 6 even Fibonacci numbers using native Iterator helpers.",
    block: {
      title: "FibGenerator",
      description:
        "Generate an unbounded Fibonacci stream in 5 lines and lazily take the first 6 even terms.",
      ...code(
        `function* fibonacci() {
  let [a, b] = [0, 1];
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

const firstSixEven = fibonacci()
  .filter((n) => n % 2 === 0)
  .take(6)
  .toArray();

console.log(firstSixEven);`,
        `[ 0, 2, 8, 34, 144, 610 ]`
      ),
    },
  },
  real: {
    lead: "Generators simplify tree walkers, tokenizer streams, and Redux-Saga style effect orchestration.",
    helps: [
      "Write complex multi-step parsers and tree visitors without manual stack arrays",
      "Pause long-running computations cooperatively",
      "Build deterministic, testable step-by-step state machines",
    ],
    title: "AST & file-tree walker",
    text: "Recursively yielding nodes with yield* lets callers search a deep tree and break on the first match without collecting every node into an array.",
    takeaway: "Reach for function* whenever writing [Symbol.iterator]() manually feels noisy.",
    tryIt: [
      "Write a generator yielding lines from a multi-line string and filter non-empty lines lazily with .filter().take(2).toArray().",
    ],
  },
  quiz: [
    q(
      "recall",
      "What happens immediately when you call a generator function `const g = gen()`?",
      [
        "It runs until the end",
        "It returns a suspended Generator object without executing the body yet",
        "It runs until the second yield",
        "It returns a Promise",
      ],
      1,
      "The body does not start running until the first g.next() call."
    ),
    q(
      "understand",
      "Why is the argument to the very first `g.next(x)` ignored?",
      [
        "Generators only accept numbers",
        "There is no suspended `yield` expression waiting to receive a value yet",
        "Strict mode forbids arguments to next()",
        "x is passed to return() instead",
      ],
      1,
      "The first next() advances from the start of the function to the first yield."
    ),
    q(
      "understand",
      "What does `for (const v of gen())` do with a generator's final `return 'end'` value?",
      [
        "Logs 'end' as the last item",
        "Ignores it because done is true",
        "Throws a TypeError",
        "Repeats the loop",
      ],
      1,
      "for-of and spread stop when done: true and discard that final value."
    ),
    q(
      "recall",
      "What does `yield* sub()` do inside a generator?",
      [
        "Yields the sub Generator object once",
        "Delegates iteration to sub() and yields each of its items",
        "Runs sub() in parallel",
        "Converts sub() to an Array",
      ],
      1,
      "yield* delegates to another iterable or generator."
    ),
    q(
      "recall",
      "Can arrow functions be declared as generators (`() =>*`)?",
      ["Yes, in ES2020+", "No, only function* or *method() syntax is valid", "Only in strict mode", "Only inside classes"],
      1,
      "JavaScript syntax only allows function* declarations/expressions and *method()."
    ),
    q(
      "understand",
      "What happens when you call `g.return('stop')` on a paused generator?",
      [
        "It restarts the generator",
        "It runs any active finally block and finishes with { value: 'stop', done: true }",
        "It throws SyntaxError",
        "It ignores 'stop'",
      ],
      1,
      "return() terminates the generator early while still honoring finally blocks."
    ),
    q(
      "apply",
      "Given `function* g() { const x = yield 1; yield x * 2; }`, what does `const it = g(); it.next(); it.next(5)` return?",
      ["{ value: 2, done: false }", "{ value: 10, done: false }", "{ value: 5, done: false }", "{ value: undefined, done: true }"],
      1,
      "The second next(5) sets x = 5, so yield x * 2 yields 10."
    ),
    q(
      "recall",
      "Which protocols does a Generator object implement?",
      ["Only iterable", "Only iterator", "Both iterable and iterator", "Neither"],
      2,
      "A generator has both .next() and [Symbol.iterator]() returning itself."
    ),
    q(
      "understand",
      "What does `yield* inner()` evaluate to inside the outer generator?",
      [
        "undefined always",
        "The array of all yielded items",
        "The `return` value of inner()",
        "The last yielded value",
      ],
      2,
      "yield* evaluates to whatever inner() returned via `return ...`."
    ),
    q(
      "recall",
      "In ES2025, can you call `.take(5)` directly on a generator object `fib()`?",
      [
        "No, you must wrap it in Array.from()",
        "Yes, because generators inherit from Iterator.prototype",
        "Only if you bind this",
        "Only on async generators",
      ],
      1,
      "Generators inherit Iterator.prototype, which provides .map, .filter, .take, .drop, and .toArray."
    ),
    q(
      "understand",
      "How does `g.throw(new Error('boom'))` behave?",
      [
        "Logs the error and continues",
        "Throws the error inside the generator at the paused yield expression",
        "Always crashes Node immediately even with try/catch",
        "Restarts the generator",
      ],
      1,
      "If the generator wraps that yield in try/catch, it can catch and recover from g.throw()."
    ),
    q(
      "recall",
      "Which ES2017 feature replaced manual Promise-yielding generator runners for most async code?",
      ["Web Workers", "async / await", "Proxy", "WeakRef"],
      1,
      "async/await standardized the pause-on-Promise pattern natively."
    ),
    q(
      "analyse",
      "Why is `yield* walk(child)` preferred over `for (const v of walk(child)) yield v`?",
      [
        "It is shorter and also forwards .return()/.throw() calls to child",
        "for-of cannot loop over generators",
        "yield* runs on another thread",
        "yield* caches results",
      ],
      0,
      "yield* is both more concise and properly delegates return()/throw()."
    ),
    qs(
      "You write `function* nums() { yield [1, 2]; }` instead of `yield* [1, 2]`.",
      "What does `[...nums()]` produce?",
      ["[1, 2]", "[[1, 2]]", "[1]", "Throws TypeError"],
      1,
      "Without the asterisk, yield emits the array [1, 2] as a single yielded element."
    ),
    q(
      "understand",
      "Why are generators well suited for finite state machines?",
      [
        "They run faster than switch statements",
        "Each yield naturally represents a state and local variables persist across transitions",
        "They prevent all runtime errors",
        "They automatically serialize to JSON",
      ],
      1,
      "Preserved execution frame + next(event) input makes state transitions linear and explicit."
    ),
  ],
  takeaways: [
    "function* is the cleanest way to write custom iterables and state machines.",
    "yield* composes sub-generators and recursive traversals cleanly.",
    "Modern JS uses async/await for Promises and generators for lazy sequences.",
  ],
  next: {
    id: "m23-interview",
    title: "Module 23 interview questions",
    why: "Practise explaining generators, yield*, and async foundations in interviews.",
  },
});
