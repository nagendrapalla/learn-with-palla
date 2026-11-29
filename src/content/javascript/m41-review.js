import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m41-review",
  module: 41,
  title: "Module 41 review: reactive store",
  intro:
    "In Module 41 you mastered Well-known Symbols (`toPrimitive`, `hasInstance`, `toStringTag`), the `Reflect` API (especially forwarding `receiver`), `Proxy` traps and invariants, `Proxy.revocable()`, and observable/validation patterns.",
  objectives: [
    "Customize coercion and `instanceof` with Well-known Symbols",
    "Forward Proxy traps safely with `Reflect` and `receiver`",
    "Design reactive and validation Proxies while respecting invariants and performance",
  ],
  ids: [
    "m41-well-known-symbols",
    "m41-reflect",
    "m41-proxy-traps",
    "m41-proxy-patterns",
  ],
  notes: {
    "m41-well-known-symbols": "Symbol.toPrimitive, Symbol.toStringTag, Symbol.hasInstance, isConcatSpreadable.",
    "m41-reflect": "Reflect.get/set/has/ownKeys/apply/construct and forwarding receiver.",
    "m41-proxy-traps": "get, set, has, deleteProperty, Proxy invariants, Proxy.revocable.",
    "m41-proxy-patterns": "Observable/validation Proxies, WeakMap caching, Proxy trap overhead.",
  },
  project: {
    short:
      "Build a ReactiveStore using Proxy + Reflect + Set subscribers so property mutations trigger registered listeners automatically.",
    block: {
      title: "ReactiveStore",
      description:
        "Notify subscribers whenever a store property actually changes value.",
      ...code(
        `function createStore(initial) {
  const listeners = new Set();
  const state = new Proxy({ ...initial }, {
    set(t, prop, val, r) {
      const prev = Reflect.get(t, prop, r);
      const ok = Reflect.set(t, prop, val, r);
      if (ok && !Object.is(prev, val)) {
        for (const fn of listeners) fn(prop, val, prev);
      }
      return ok;
    },
  });
  return {
    state,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

const store = createStore({ theme: "light" });
store.subscribe((k, next) => console.log("changed:", String(k), "=", next));
store.state.theme = "dark";`,
        `changed: theme = dark`
      ),
    },
  },
  real: {
    lead: "Proxy + Reflect + WeakMap is the exact trio behind Vue 3's reactivity system and Immer's immutable draft API.",
    helps: [
      "Track which properties a computed selector reads via `get` traps",
      "Intercept writes in Immer `produce(state, draft => { ... })` without mutating the original state",
      "Revoke temporary capability objects cleanly with `Proxy.revocable()`",
    ],
    title: "Immutable draft proxies",
    text: "Wrapping an object in a copy-on-write Proxy lets developers write `draft.user.name = 'Ada'` while producing a structurally shared immutable update under the hood.",
    takeaway: "Pair every Proxy trap with Reflect (including `receiver`), cache nested proxies in WeakMap, and watch Proxy invariants.",
    tryIt: [
      "Test `Proxy.revocable()` in Node 24 and confirm accessing any property after `revoke()` throws `TypeError`.",
    ],
  },
  quiz: [
    q(
      "recall",
      "What three hint values can `[Symbol.toPrimitive](hint)` receive?",
      [
        "'int', 'float', 'str'",
        "'number', 'string', 'default'",
        "'boolean', 'object', 'symbol'",
        "'primitive', 'object', 'null'",
      ],
      1,
      "`Symbol.toPrimitive` receives `'number'`, `'string'`, or `'default'`."
    ),
    q(
      "recall",
      "Which Well-known Symbol customizes the output of `Object.prototype.toString.call(obj)`?",
      ["Symbol.toPrimitive", "Symbol.toStringTag", "Symbol.species", "Symbol.hasInstance"],
      1,
      "`[Symbol.toStringTag]` returns the tag `X` in `'[object X]'`."
    ),
    q(
      "understand",
      "Why should a Proxy `get(target, prop, receiver)` trap use `Reflect.get(target, prop, receiver)` instead of `target[prop]`?",
      [
        "target[prop] throws on Symbols",
        "Passing `receiver` ensures getters on `target` bind `this` to the Proxy/child receiver instead of the raw `target`",
        "Reflect.get is asynchronous",
        "target[prop] skips prototypes",
      ],
      1,
      "Forwarding `receiver` preserves proper `this` inside inherited getters and setters."
    ),
    q(
      "recall",
      "Which `Reflect` method returns ALL own keys of an object—including non-enumerable string keys and Symbol keys?",
      ["Reflect.keys()", "Reflect.ownKeys()", "Object.keys()", "Object.entries()"],
      1,
      "Reflect.ownKeys(obj) combines own string names (enumerable or not) and own Symbols."
    ),
    q(
      "understand",
      "What happens in strict mode / ES modules if a Proxy `set` trap modifies `target[prop]` and returns `undefined` instead of `true`?",
      [
        "Succeeds silently",
        "Throws TypeError: 'set' on proxy: trap returned falsish",
        "Reverts the property",
        "Calls Reflect.set automatically",
      ],
      1,
      "The `set` and `deleteProperty` traps must return `true` to indicate success."
    ),
    q(
      "recall",
      "Which Proxy trap intercepts `'key' in proxy`?",
      ["in", "has", "contains", "ownKeys"],
      1,
      "The `has(target, prop)` trap intercepts the `in` operator."
    ),
    q(
      "understand",
      "What does `Proxy.revocable(target, handler)` return?",
      [
        "The Proxy directly",
        "`{ proxy, revoke }` where calling `revoke()` permanently disables `proxy`",
        "A Promise",
        "A WeakRef",
      ],
      1,
      "After `revoke()` is called, any trapped operation on `proxy` throws `TypeError`."
    ),
    q(
      "analyse",
      "Why does `new Proxy(new Map(), {}).get('k')` throw `TypeError: Method Map.prototype.get called on incompatible receiver`?",
      [
        "Map cannot be proxied",
        "`Map.prototype.get` checks the `[[MapData]]` internal slot on `this` (`proxy`), which only exists on the raw `Map` target",
        "Map uses Symbol keys",
        "Proxy freezes Map",
      ],
      1,
      "Native methods with internal slots fail if `this` is the Proxy rather than the unwrapped target; bind functions to `target` in the `get` trap."
    ),
    q(
      "understand",
      "What Proxy invariant prevents a `get` trap from returning a different value for a non-configurable, non-writable property on `target`?",
      [
        "Strict mode invariant",
        "Proxy target invariant: a non-configurable, non-writable property must return its exact target value",
        "Frozen prototype rule",
        "GC invariant",
      ],
      1,
      "Violating a Proxy invariant throws `TypeError`."
    ),
    q(
      "apply",
      "In a deep-reactive Proxy, why should nested object proxies returned by `get` be cached in a `WeakMap`?",
      [
        "To prevent `state.nested === state.nested` from returning `false` and avoid re-allocating Proxies on every read",
        "WeakMap makes properties non-writable",
        "To support JSON.stringify",
        "To bypass Reflect",
      ],
      0,
      "Caching wrapped sub-objects in a WeakMap preserves reference identity."
    ),
    q(
      "recall",
      "Which Proxy traps only work when `target` is a function/constructor?",
      ["get and set", "apply and construct", "has and ownKeys", "defineProperty and deleteProperty"],
      1,
      "`apply` traps function calls `proxy(...)` and `construct` traps `new proxy(...)`."
    ),
    q(
      "understand",
      "What does `static [Symbol.hasInstance](val)` customize?",
      [
        "`typeof val`",
        "`val instanceof MyClass`",
        "`Array.isArray(val)`",
        "`Object.is(val)`",
      ],
      1,
      "`Symbol.hasInstance` lets a constructor/object define custom `instanceof` behavior."
    ),
    q(
      "recall",
      "Can you call `new Reflect()`?",
      ["Yes", "No—Reflect is a non-constructible namespace object like Math", "Only in strict mode", "Only with Proxy"],
      1,
      "Reflect has no `[[Construct]]` internal method."
    ),
    qs(
      "You write a `get` trap on an array `arr` to support negative indexing `arr[-1]`.",
      "Why shouldn't you use this Proxy inside a 1-million-iteration numeric kernel?",
      [
        "Proxies crash after 10,000 reads",
        "Every property access invokes a JS trap function instead of direct V8 array element indexing",
        "Negative indexing mutates the array",
        "Reflect.get is async",
      ],
      1,
      "Proxy traps bypass fast inline caches; use `arr.at(-1)` or unwrap the raw array in hot loops."
    ),
    q(
      "understand",
      "How does `Reflect.defineProperty(obj, key, desc)` differ from `Object.defineProperty(obj, key, desc)` on failure?",
      [
        "Reflect returns `false` instead of throwing `TypeError`",
        "Reflect throws SyntaxError",
        "Object.defineProperty returns false",
        "They behave identically",
      ],
      0,
      "Reflect.defineProperty and Reflect.deleteProperty return a boolean status."
    ),
  ],
  takeaways: [
    "Well-known Symbols hook into operators (`+`, `instanceof`, `toString`).",
    "Always pair `Proxy` with `Reflect` and forward `receiver`.",
    "Respect Proxy invariants, bind built-in internal-slot methods, and avoid Proxies in tight math loops.",
  ],
  next: {
    id: "m41-interview",
    title: "Module 41 interview questions",
    why: "Practise answering Well-known Symbols, Reflect, and Proxy interview questions.",
  },
});
