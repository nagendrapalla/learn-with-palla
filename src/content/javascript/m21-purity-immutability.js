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
  id: "m21-purity-immutability",
  n: 81,
  module: 21,
  packTitle: "Module 21 practice pack",
  title: "Pure functions and immutability",
  subtitle: "Side-effect isolation, referential transparency and persistent updates.",
  intro:
    "A pure function obeys two rules: given the same arguments it always returns the same value, and it produces no observable side effects. Because of those rules, any pure call can be replaced with its return value—a property called referential transparency.",
  introExtra: [
    analogy(
      "Think of a pure function like a pocket calculator button: pressing 2 + 3 always gives 5 without changing the calculator's memory or the room temperature."
    ),
    pack("m21", "Functional Programming", "Pure functions, compose/pipe, currying and recursion exercises."),
  ],
  objectives: [
    "Identify pure vs impure functions and isolate side effects at the edges",
    "Apply referential transparency to reason about and memoise code",
    "Update objects and arrays immutably using spread and non-mutating methods",
  ],
  parts: [
    part(
      "01",
      "Purity and referential transparency",
      3,
      p(
        "Impure functions depend on or modify state outside their parameters—such as mutating an array in place, reading `Date.now()`, or logging to the console."
      ),
      code(
        `let taxRate = 0.1;
function addTaxImpure(prices) {
  for (let i = 0; i < prices.length; i++) {
    prices[i] = Number((prices[i] * (1 + taxRate)).toFixed(2));
  }
  return prices;
}

function addTaxPure(prices, rate) {
  return prices.map((price) => Number((price * (1 + rate)).toFixed(2)));
}

const original = [10, 20];
console.log(addTaxPure(original, 0.1));
console.log(original);`,
        `[ 11, 22 ]
[ 10, 20 ]`
      ),
      note(
        "Isolate side effects",
        "You still need side effects to build real software (network calls, DOM updates, logs). The functional goal is keeping core logic pure and pushing side effects to the outer shell."
      )
    ),
    part(
      "02",
      "Immutable array and object updates",
      3,
      p(
        "Prefer non-mutating array methods (`map`, `filter`, `toSorted`, `toReversed`, `with`) and object spread over `push`, `splice`, or `sort`."
      ),
      code(
        `const user = {
  id: 1,
  name: "Asha",
  prefs: { theme: "light", compact: false },
};

const updatedUser = {
  ...user,
  prefs: { ...user.prefs, theme: "dark" },
};

const scores = [30, 10, 20];
const sorted = scores.toSorted((a, b) => a - b);
const replaced = scores.with(1, 99);

console.log(user.prefs.theme, updatedUser.prefs.theme);
console.log(scores);
console.log(sorted);
console.log(replaced);`,
        `light dark
[ 30, 10, 20 ]
[ 10, 20, 30 ]
[ 30, 99, 20 ]`
      ),
      warn(
        "Spread is shallow",
        "Object spread only copies one level deep. If you update a nested object without spreading that nested level too, both objects still share the same inner reference."
      )
    ),
    part(
      "03",
      "Persistent updates and structural sharing",
      2,
      p(
        "When updating one item in an array of records, return a new array whose unchanged elements still point to the original objects—this is **structural sharing**."
      ),
      code(
        `const toggleDone = (todos, targetId) =>
  todos.map((todo) =>
    todo.id === targetId ? { ...todo, done: !todo.done } : todo
  );

const removeItem = (todos, targetId) =>
  todos.filter((todo) => todo.id !== targetId);

const todos = [
  { id: 1, text: "Plan", done: false },
  { id: 2, text: "Code", done: false },
];

const next = toggleDone(todos, 2);
console.log(todos[1].done, next[1].done);
console.log(todos[0] === next[0]);
console.log(removeItem(next, 1).length);`,
        `false true
true
1`
      )
    ),
  ],
  mistakes: [
    {
      title: "Mutating with sort() or reverse() inside a pure function",
      body: "Array.prototype.sort() and reverse() mutate the receiver in place. Use [...arr].sort() or ES2023 arr.toSorted() / arr.toReversed().",
    },
    {
      title: "Assuming const makes objects immutable",
      body: "const only prevents reassigning the variable binding; properties inside the object or array can still be mutated unless you avoid mutation or freeze.",
    },
  ],
  exercises: [
    ex(
      "m21-e1",
      "code",
      "Immutable cart quantity update",
      "Write `updateQuantity(cart, id, delta)` that returns a new array where the matching item's `qty` is changed by `delta` (clamped to at least 0) without mutating `cart` or any untouched item.",
      `function updateQuantity(cart, id, delta) {
  // your code here
}

const cart = [{ id: "a", qty: 2 }, { id: "b", qty: 1 }];
console.log(updateQuantity(cart, "a", 2));
console.log(cart[0].qty);`,
      `[ { id: 'a', qty: 4 }, { id: 'b', qty: 1 } ]
2`,
      [
        "Use `cart.map(...)` to return a new array.",
        "Only clone and update the item whose `id === id`; use `Math.max(0, item.qty + delta)`.",
      ],
      `export function updateQuantity(cart, id, delta) {
  return cart.map((item) =>
    item.id === id
      ? { ...item, qty: Math.max(0, item.qty + delta) }
      : item
  );
}

const cart = [
  { id: "a", qty: 2 },
  { id: "b", qty: 1 },
];
const updated = updateQuantity(cart, "a", 2);
console.log(updated);
console.log(cart[0].qty);`,
      "Returning a new object only for the matching id preserves structural sharing for untouched items and leaves the input array untouched.",
      {
        starter: `export function updateQuantity(cart, id, delta) {
  // TODO: return a new cart array without mutating cart
}`,
        packCode: `export function updateQuantity(cart, id, delta) {
  return cart.map((item) =>
    item.id === id
      ? { ...item, qty: Math.max(0, item.qty + delta) }
      : item
  );
}`,
        tests: `const cart = [{ id: "a", qty: 2 }, { id: "b", qty: 1 }];
const next = ex.updateQuantity(cart, "a", 3);
assert.deepEqual(next, [{ id: "a", qty: 5 }, { id: "b", qty: 1 }]);
assert.equal(cart[0].qty, 2);
assert.equal(next[1], cart[1]);
assert.equal(ex.updateQuantity(cart, "b", -5)[1].qty, 0);`,
      }
    ),
  ],
  takeaways: [
    "Pure functions are deterministic and free of observable side effects.",
    "Referential transparency lets you replace pure calls with cached results safely.",
    "Structural sharing with spread and toSorted/toReversed/with avoids accidental mutation bugs.",
  ],
  next: {
    id: "m21-pipelines",
    title: "Pipelines and array method chaining",
    why: "Next, compose small pure functions into readable transformation pipelines.",
  },
});
