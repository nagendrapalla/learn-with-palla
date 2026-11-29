import { lesson, p, note, warn, code, part, ex, table } from "./_kit.js";

export default lesson({
  id: "m46-collections-proxy",
  n: 185,
  module: 46,
  title: "Map, Set, WeakMap, WeakSet, Proxy and Reflect",
  subtitle: "New collection types and the first metaprogramming APIs.",
  intro:
    "Before ES2015, plain objects doubled as hash maps (with string-only keys and prototype collisions) and arrays stood in for sets. ES2015 added `Map`, `Set`, `WeakMap`, `WeakSet`, plus `Proxy` and `Reflect` for intercepting object operations.",
  objectives: [
    "Use `Map` and `Set` for key-value lookups and unique collections",
    "Explain when `WeakMap` and `WeakSet` prevent memory leaks",
    "Intercept property reads and writes cleanly using `Proxy` and `Reflect`",
  ],
  parts: [
    part(
      "01",
      "Map and Set",
      3,
      p(
        "`Map` accepts any value (objects, functions, primitives) as keys, preserves insertion order, and exposes `.size`. `Set` stores unique values with O(1) `.has()` lookup."
      ),
      code(
        `const roles = new Map();
const alice = { name: 'Alice' };
roles.set(alice, 'admin');
roles.set('guest', 'viewer');

console.log(roles.get(alice), roles.size);

const tags = new Set(['js', 'es6', 'js', 'node']);
console.log([...tags]);
console.log(tags.has('es6'));`,
        `admin 2\n[ 'js', 'es6', 'node' ]\ntrue`
      )
    ),
    part(
      "02",
      "WeakMap and WeakSet",
      2,
      p(
        "`WeakMap` keys and `WeakSet` values must be objects (or non-registered Symbols in ES2023). They hold weak references: if no other reference to the key object exists, the garbage collector can reclaim it."
      ),
      code(
        `const privateData = new WeakMap();
class Session {
  constructor(token) {
    privateData.set(this, { token });
  }
  getToken() { return privateData.get(this).token; }
}
const s = new Session('xyz-123');
console.log(s.getToken());`,
        `xyz-123`
      ),
      note(
        "Why WeakMap is not iterable",
        "Because keys can be garbage-collected at any non-deterministic moment, `WeakMap` and `WeakSet` intentionally have no `.size`, `.keys()`, or `for...of`."
      )
    ),
    part(
      "03",
      "Proxy and Reflect",
      3,
      p(
        "`new Proxy(target, handler)` intercepts fundamental operations (`get`, `set`, `has`, `deleteProperty`). `Reflect` provides the default forwarding methods so traps stay clean and spec-compliant."
      ),
      code(
        `const target = { count: 0 };
const guarded = new Proxy(target, {
  set(obj, prop, value, receiver) {
    if (prop === 'count' && typeof value !== 'number') {
      throw new TypeError('count must be a number');
    }
    return Reflect.set(obj, prop, value, receiver);
  },
});

guarded.count = 5;
console.log(guarded.count);`,
        `5`
      ),
      warn(
        "Always return a boolean from `set` traps",
        "In strict mode, returning `false` from a `set` trap throws a `TypeError`. Forwarding with `Reflect.set(...)` returns the proper boolean automatically."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `map[key]` instead of `map.get(key)`",
      body: "Bracket notation sets a regular property on the `Map` object itself, bypassing `.size` and `.has()`. Always use `.get()`, `.set()`, and `.has()`.",
    },
    {
      title: "Mutating `target` directly inside a `set` trap without `Reflect.set`",
      body: "Passing `receiver` through `Reflect.get` / `Reflect.set` preserves `this` binding for getters and setters on prototype chains.",
    },
  ],
  exercises: [
    ex(
      "m46-e6",
      "code",
      "Read-only Proxy wrapper",
      "Write `readOnly(obj)` returning a `Proxy` that allows reading properties normally, but throws `TypeError('Read-only')` on any `set` or `deleteProperty`. Test reading `p.x` and catching `p.x = 2`.",
      `function readOnly(obj) { /* ... */ }`,
      `1\nRead-only`,
      [
        "Return `new Proxy(obj, { set() { throw new TypeError('Read-only'); }, deleteProperty() { throw new TypeError('Read-only'); } })`.",
        "Wrap `p.x = 2` in `try/catch` and log `e.message`.",
      ],
      `function readOnly(obj) {
  return new Proxy(obj, {
    set() { throw new TypeError('Read-only'); },
    deleteProperty() { throw new TypeError('Read-only'); },
  });
}
const p = readOnly({ x: 1 });
console.log(p.x);
try {
  p.x = 2;
} catch (e) {
  console.log(e.message);
}`,
      "Proxy traps intercept writes and deletes at runtime without mutating the underlying object.",
      {
        starter: `function readOnly(obj) {
  // return Proxy blocking set and deleteProperty
}`,
        packCode: `export function readOnly(obj) {
  return new Proxy(obj, {
    set() { throw new TypeError('Read-only'); },
    deleteProperty() { throw new TypeError('Read-only'); },
  });
}`,
        tests: `const p = ex.readOnly({ a: 10 });
assert.equal(p.a, 10);
assert.throws(() => { p.a = 20; }, /Read-only/);
assert.throws(() => { delete p.a; }, /Read-only/);`,
      }
    ),
  ],
  takeaways: [
    "Prefer `Map` over plain objects for dynamic key-value dictionaries, and `Set` for unique collections.",
    "`WeakMap` and `WeakSet` attach metadata to objects without blocking garbage collection.",
    "`Proxy` + `Reflect` power reactive frameworks, validation wrappers, and capability membranes.",
  ],
  next: {
    id: "m46-review",
    title: "Module 46 review",
    why: "Put all ES2015 features together in the ES6Rewrite challenge and 15-question quiz.",
  },
});
