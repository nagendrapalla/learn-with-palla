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
  id: "m23-basics",
  n: 87,
  module: 23,
  packTitle: "Module 23 practice pack",
  title: "Generator functions, yield and lifecycle",
  subtitle: "function*, yield, iterator interface, next(value) and generator state.",
  intro:
    "A generator function declared with function* can pause execution mid-function using yield, hand a value to its caller, and later resume right where it left off with all local variables intact.",
  introExtra: [
    analogy(
      "A generator is like a bookmark-able recipe: you read step 1, pause to wait for an ingredient, and resume at step 2 without restarting from the top."
    ),
    pack("m23", "Generators", "Generator lifecycle, yield* pipelines and state machine exercises."),
  ],
  objectives: [
    "Trace when a generator body starts executing and when it suspends",
    "Send values into a generator with next(value)",
    "Understand return() and throw() on generator objects",
  ],
  parts: [
    part(
      "01",
      "Lazy start and yield suspension",
      3,
      p(
        "Calling `gen()` returns a suspended Generator object without running any line inside the body yet. The first `.next()` runs until the first `yield`."
      ),
      code(
        `function* steps() {
  console.log("start");
  yield "one";
  console.log("middle");
  yield "two";
  return "done-val";
}

const g = steps();
console.log("created");
console.log(g.next());
console.log(g.next());
console.log(g.next());`,
        `created
start
{ value: 'one', done: false }
middle
{ value: 'two', done: false }
{ value: 'done-val', done: true }`
      ),
      note(
        "return vs yield in for-of",
        "for-of and spread consume values where done is false. A final `return value` produces { value, done: true }, which for-of ignores!"
      )
    ),
    part(
      "02",
      "Two-way communication with next(value)",
      3,
      p(
        "The argument passed to `g.next(val)` becomes the result of the `yield` expression that paused the generator. The very first `g.next()` only starts the generator up to the first `yield`, so any argument passed to the first `next()` is ignored."
      ),
      code(
        `function* accumulator(initial = 0) {
  let total = initial;
  while (true) {
    const delta = yield total;
    if (delta === undefined) break;
    total += delta;
  }
  return total;
}

const acc = accumulator(10);
console.log(acc.next());      // starts, yields 10
console.log(acc.next(5));     // delta = 5 -> total = 15
console.log(acc.next(-3));    // delta = -3 -> total = 12`,
        `{ value: 10, done: false }
{ value: 15, done: false }
{ value: 12, done: false }`
      ),
      warn(
        "First next() argument is discarded",
        "Pass initial configuration as function arguments (accumulator(10)), not to the first .next(10) call."
      )
    ),
    part(
      "03",
      "Early termination with return() and throw()",
      2,
      p(
        "Calling `g.return(val)` immediately finishes the generator (running any `finally` cleanup block). Calling `g.throw(err)` injects an error at the paused `yield` point."
      ),
      code(
        `function* resource() {
  try {
    yield "open";
    yield "reading";
  } finally {
    console.log("closed cleanly");
  }
}

const r = resource();
console.log(r.next().value);
console.log(r.return("aborted"));`,
        `open
closed cleanly
{ value: 'aborted', done: true }`
      )
    ),
  ],
  mistakes: [
    {
      title: "Expecting return value to show up in for-of",
      body: "for-of stops as soon as done: true, so `return x` at the end of a generator is skipped by for-of and [...gen()]. Use yield for emitted items.",
    },
    {
      title: "Using arrow syntax for generators",
      body: "Arrow functions cannot be generators (() =>* is a syntax error). Use function* or generator method shorthand *items() {}.",
    },
  ],
  exercises: [
    ex(
      "m23-e1",
      "code",
      "Id generator with optional reset",
      "Write `function* idGenerator(start = 1)` that yields sequential integers starting at `start`. If the caller passes `true` to `next(true)`, reset the next yielded id back to `start`.",
      `function* idGenerator(start = 1) {
  // your code here
}

const ids = idGenerator(100);
console.log(ids.next().value);
console.log(ids.next().value);
console.log(ids.next(true).value);`,
      `100
101
100`,
      [
        "Keep `let id = start;` inside `while (true)`.",
        "Store `const reset = yield id++;` and if `reset === true`, set `id = start`.",
      ],
      `export function* idGenerator(start = 1) {
  let id = start;
  while (true) {
    const reset = yield id++;
    if (reset === true) id = start;
  }
}

const ids = idGenerator(100);
console.log(ids.next().value);
console.log(ids.next().value);
console.log(ids.next(true).value);`,
      "yield id++ returns the current id before incrementing, and next(true) sets reset to true right before the next loop iteration.",
      {
        starter: `export function* idGenerator(start = 1) {
  // TODO
}`,
        packCode: `export function* idGenerator(start = 1) {
  let id = start;
  while (true) {
    const reset = yield id++;
    if (reset === true) id = start;
  }
}`,
        tests: `const ids = ex.idGenerator(10);
assert.equal(ids.next().value, 10);
assert.equal(ids.next().value, 11);
assert.equal(ids.next(true).value, 10);
assert.equal(ids.next().value, 11);`,
      }
    ),
  ],
  takeaways: [
    "function* returns a lazy Generator object that is both an iterable and an iterator.",
    "next(val) resumes execution and injects val as the result of the paused yield.",
    "finally blocks still execute when a generator finishes early via .return().",
  ],
  next: {
    id: "m23-delegation-and-pipelines",
    title: "yield*, delegation and lazy pipelines",
    why: "Next, compose generators with yield* and build lazy multi-stage pipelines.",
  },
});
