import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m23-delegation-and-pipelines",
  n: 88,
  module: 23,
  title: "yield*, delegation and lazy pipelines",
  subtitle: "Delegating with yield*, infinite generators and data pipeline patterns.",
  intro:
    "Just as functions call other helper functions, generators can delegate iteration to another generator or any iterable using yield*. Combined with ES2025 Iterator helpers or small generator combinators, you can build zero-allocation lazy pipelines.",
  objectives: [
    "Delegate iteration from one generator to any iterable with yield*",
    "Traverse trees recursively in a few lines using yield*",
    "Build lazy generator pipelines (map, filter, take) without intermediate arrays",
  ],
  parts: [
    part(
      "01",
      "Delegating with yield*",
      3,
      p(
        "`yield* iterable` forwards every `.next()`, `.return()`, and `.throw()` call to the inner iterable until it finishes, then evaluates to the inner generator's `return` value (if any)."
      ),
      code(
        `function* inner() {
  yield "a";
  yield "b";
  return 2;
}

function* outer() {
  const count = yield* inner();
  yield* [10, 20];
  console.log("inner returned:", count);
}

console.log([...outer()]);`,
        `inner returned: 2
[ 'a', 'b', 10, 20 ]`
      )
    ),
    part(
      "02",
      "Recursive tree traversal with yield*",
      2,
      p(
        "Recursion plus `yield*` makes depth-first tree traversal remarkably concise and lazy—you can stop mid-tree with `break` without visiting remaining branches."
      ),
      code(
        `function* walkTree(node) {
  yield node.value;
  for (const child of node.children || []) {
    yield* walkTree(child);
  }
}

const tree = {
  value: "root",
  children: [
    { value: "left", children: [{ value: "leaf-1" }] },
    { value: "right" },
  ],
};

console.log([...walkTree(tree)]);`,
        `[ 'root', 'left', 'leaf-1', 'right' ]`
      )
    ),
    part(
      "03",
      "Lazy generator pipelines",
      3,
      p(
        "Generator combinators pull one item at a time through multiple stages. In modern Node/browsers, native `Iterator.prototype` helpers work directly on any generator because every Generator inherits from `Iterator.prototype`."
      ),
      code(
        `function* integers(start = 1) {
  let n = start;
  while (true) yield n++;
}

const evensSquared = integers(1)
  .filter((n) => n % 2 === 0)
  .map((n) => n * n)
  .take(4)
  .toArray();

console.log(evensSquared);`,
        `[ 4, 16, 36, 64 ]`,
        { since: "ES2025" }
      ),
      note(
        "Generator inherits Iterator.prototype",
        "Unlike plain { [Symbol.iterator]() } objects, generator objects returned by function* automatically inherit Iterator.prototype methods (.map, .filter, .take, .toArray) in ES2025."
      )
    ),
  ],
  mistakes: [
    {
      title: "Writing yield inner() instead of yield* inner()",
      body: "yield inner() yields the inner Generator object itself as a single item; yield* inner() forwards and yields each element produced by inner().",
    },
    {
      title: "Reusing an exhausted generator instance",
      body: "A generator object can only be iterated once. Call the generator function again to start a fresh traversal.",
    },
  ],
  exercises: [
    ex(
      "m23-e2",
      "code",
      "Recursive flatten generator with yield*",
      "Write `function* flattenGen(items)` using `yield*` so nested arrays of any depth are yielded lazily one scalar item at a time.",
      `function* flattenGen(items) {
  // your code here
}

console.log([...flattenGen([1, [2, [3, 4]], 5])]);`,
      `[ 1, 2, 3, 4, 5 ]`,
      [
        "Loop `for (const item of items)`.",
        "If `Array.isArray(item)`, do `yield* flattenGen(item)`; else `yield item`.",
      ],
      `export function* flattenGen(items) {
  for (const item of items) {
    if (Array.isArray(item)) {
      yield* flattenGen(item);
    } else {
      yield item;
    }
  }
}

console.log([...flattenGen([1, [2, [3, 4]], 5])]);`,
      "yield* delegates directly to the recursive generator call without allocating intermediate arrays.",
      {
        starter: `export function* flattenGen(items) {
  // TODO
}`,
        packCode: `export function* flattenGen(items) {
  for (const item of items) {
    if (Array.isArray(item)) {
      yield* flattenGen(item);
    } else {
      yield item;
    }
  }
}`,
        tests: `assert.deepEqual([...ex.flattenGen([1, [2, [3, 4]], 5])], [1, 2, 3, 4, 5]);
assert.deepEqual(ex.flattenGen([10, [20, 30]]).take(2).toArray(), [10, 20]);`,
      }
    ),
  ],
  takeaways: [
    "yield* delegates to any iterable (generator, array, string, Set) and returns its final return value.",
    "yield* + recursion writes lazy tree traversals in 5 lines.",
    "Generators directly inherit ES2025 Iterator.prototype helpers (.map, .filter, .take, .toArray).",
  ],
  next: {
    id: "m23-state-machines",
    title: "Generators for state machines and async foundations",
    why: "Next, model explicit state transitions with generators and see how async/await grew out of them.",
  },
});
