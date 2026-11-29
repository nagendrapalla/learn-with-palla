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
  id: "m21-recursion",
  n: 84,
  module: 21,
  title: "Recursion and tail call optimisation",
  subtitle: "Recursive algorithms, TCO status in JS engines and iterative alternatives.",
  intro:
    "In functional programming, iteration over trees, nested JSON, or indeterminate depths is often expressed with recursion—a function calling itself on a smaller subproblem until it reaches a base case.",
  objectives: [
    "Structure recursive functions with clear base cases and shrinking subproblems",
    "Traverse nested objects and arrays recursively without mutation",
    "Explain tail call optimisation (TCO) status in V8/Node/browsers and convert deep recursion to loops or trampolines",
  ],
  parts: [
    part(
      "01",
      "Base case and recursive step",
      2,
      p(
        "Every recursive function needs at least one **base case** that returns without recursing, and a **recursive step** that moves closer to that base case."
      ),
      code(
        `const tree = {
  value: 10,
  children: [
    { value: 5, children: [] },
    { value: 8, children: [{ value: 2, children: [] }] },
  ],
};

function sumTree(node) {
  if (!node) return 0;
  return node.value + node.children.reduce((acc, child) => acc + sumTree(child), 0);
}

console.log(sumTree(tree));`,
        `25`
      )
    ),
    part(
      "02",
      "Tail call optimisation reality in JS",
      3,
      p(
        "ES6 specified **Proper Tail Calls (PTC)** in strict mode when the recursive call is the exact final return expression (`return fact(n - 1, n * acc)`). However, only Safari/JavaScriptCore implements PTC; **V8 (Chrome, Node.js) and SpiderMonkey (Firefox) do not**."
      ),
      code(
        `function sumTail(n, acc = 0) {
  if (n <= 0) return acc;
  return sumTail(n - 1, acc + n);
}

function sumIterative(n) {
  let acc = 0;
  for (let i = 1; i <= n; i++) acc += i;
  return acc;
}

console.log(sumTail(100), sumIterative(100));`,
        `5050 5050`
      ),
      warn(
        "Do not rely on TCO in V8",
        "Never rely on tail-call optimisation for deep linear recursion in Node.js or Chrome—stack sizes are around 10,000 frames and will throw RangeError: Maximum call stack size exceeded."
      )
    ),
    part(
      "03",
      "Trampolines for stack-safe recursion",
      2,
      p(
        "If you want recursive style without blowing the stack, a **trampoline** returns a thunk (zero-arg function) instead of recursing directly, and a `while` loop invokes thunks until a non-function value is returned."
      ),
      code(
        `function trampoline(fn) {
  return (...args) => {
    let result = fn(...args);
    while (typeof result === "function") {
      result = result();
    }
    return result;
  };
}

const sumSafe = trampoline(function step(n, acc = 0) {
  if (n <= 0) return acc;
  return () => step(n - 1, acc + n);
});

console.log(sumSafe(50000));`,
        `1250025000`
      ),
      note(
        "When plain recursion is best",
        "For tree traversal with shallow depth (DOM trees, menus, JSON configs), plain recursion is clearer and fast. Use explicit stacks or trampolines when depth can exceed a few thousand levels."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming Node.js optimizes tail calls",
      body: "V8 does not implement ES6 proper tail calls. Use a loop, an explicit stack, or a trampoline when depth can grow unbounded.",
    },
    {
      title: "Missing or unreachable base case",
      body: "Forgetting negative or empty inputs causes infinite recursion and a RangeError stack overflow.",
    },
  ],
  exercises: [
    ex(
      "m21-e4",
      "code",
      "Deep flatten with recursion",
      "Write `deepFlatten(arr)` recursively so any nested arrays of arbitrary depth are flattened into a single new one-dimensional array (without using `Array.prototype.flat`).",
      `function deepFlatten(arr) {
  // your code here
}

console.log(deepFlatten([1, [2, [3, 4]], 5]));`,
      `[ 1, 2, 3, 4, 5 ]`,
      [
        "Use `arr.reduce((acc, item) => ..., [])`.",
        "If `Array.isArray(item)`, concatenate `deepFlatten(item)`; otherwise append `item`.",
      ],
      `export function deepFlatten(arr) {
  return arr.reduce(
    (acc, item) => acc.concat(Array.isArray(item) ? deepFlatten(item) : item),
    []
  );
}

console.log(deepFlatten([1, [2, [3, 4]], 5]));`,
      "Checking Array.isArray(item) separates the recursive step from the base element case cleanly.",
      {
        starter: `export function deepFlatten(arr) {
  // TODO: flatten arbitrarily nested arrays without Array.prototype.flat
}`,
        packCode: `export function deepFlatten(arr) {
  return arr.reduce(
    (acc, item) => acc.concat(Array.isArray(item) ? deepFlatten(item) : item),
    []
  );
}`,
        tests: `assert.deepEqual(ex.deepFlatten([1, [2, [3, [4]]], 5]), [1, 2, 3, 4, 5]);
assert.deepEqual(ex.deepFlatten([]), []);`,
      }
    ),
  ],
  takeaways: [
    "Recursion shines on tree-shaped and arbitrarily nested data structures.",
    "V8 and Firefox do not implement ES6 proper tail calls; Safari is the main exception.",
    "Use explicit loops, stacks, or trampolines when recursion depth can reach thousands of frames.",
  ],
  next: {
    id: "m21-review",
    title: "Module 21 review: functional data transformer",
    why: "Combine purity, pipelines, currying and recursion in a mini project and quiz.",
  },
});
