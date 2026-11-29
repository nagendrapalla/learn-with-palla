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
  id: "m41-reflect",
  n: 158,
  module: 41,
  title: "The Reflect API",
  subtitle: "Reflect.apply, construct, defineProperty, ownKeys and why Reflect mirrors [[internals]].",
  intro:
    "`Reflect` is a built-in namespace object (not a constructor!) providing functional equivalents for every low-level JS object operation (`get`, `set`, `has`, `deleteProperty`, `apply`, `construct`, `ownKeys`, `defineProperty`). Every `Proxy` trap has a 1-to-1 matching `Reflect` method.",
  objectives: [
    "Use `Reflect.get`, `Reflect.set`, `Reflect.has`, `Reflect.ownKeys`, `Reflect.apply`, and `Reflect.construct`",
    "Pass `receiver` properly so inherited getters/setters bind `this` to the Proxy",
    "Prefer boolean-returning `Reflect.defineProperty` / `deleteProperty` when you want status booleans",
  ],
  parts: [
    part(
      "01",
      "Why Reflect exists (and the receiver argument)",
      3,
      p(
        "1. **Consistent return values**: `Object.defineProperty` throws on failure; `Reflect.defineProperty` returns `true`/`false`.\n2. **1-to-1 Proxy forwarding**: Inside a `Proxy` `get(target, prop, receiver)` trap, `target[prop]` would bind `this` inside any getter to `target` instead of `receiver` (the Proxy)! `Reflect.get(target, prop, receiver)` passes `receiver` as `this`."
      ),
      code(
        `const user = {
  first: "Ada",
  last: "Lovelace",
  get fullName() {
    return \`\${this.first} \${this.last}\`;
  },
};

const proxy = new Proxy(user, {
  get(target, prop, receiver) {
    return Reflect.get(target, prop, receiver);
  },
});

const child = Object.create(proxy);
child.first = "Grace";
console.log(child.fullName); // receiver is child -> "Grace Lovelace"!`,
        `Grace Lovelace`
      ),
      warn(
        "target[prop] inside Proxy get() breaks inherited getters",
        "Had the trap returned `target[prop]`, `child.fullName` would have printed `'Ada Lovelace'` instead of `'Grace Lovelace'` because `this` inside `fullName` would have been `user` instead of `child`."
      )
    ),
    part(
      "02",
      "Reflect.ownKeys, apply, and construct",
      2,
      p(
        "- `Reflect.ownKeys(obj)` returns **all** own keys—both string keys (enumerable AND non-enumerable) and Symbol keys (`Object.getOwnPropertyNames(o).concat(Object.getOwnPropertySymbols(o))`).\n- `Reflect.apply(fn, thisArg, args)` safely invokes a function without worrying if `fn.apply` was shadowed.\n- `Reflect.construct(Target, args, newTarget)` invokes a constructor with a custom `new.target`."
      ),
      note(
        "Reflect is not constructible",
        "`new Reflect()` throws TypeError—it is a static namespace like `Math` or `JSON`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Omitting `receiver` in `Reflect.get(target, prop, receiver)` inside Proxy traps",
      body: "Always pass `receiver` so getters and setters bind `this` to the proxy/subclass instance.",
    },
    {
      title: "Using `Object.keys()` expecting non-enumerable or Symbol keys",
      body: "`Object.keys()` only returns own enumerable string keys; `Reflect.ownKeys()` returns all own string and Symbol keys.",
    },
  ],
  exercises: [
    ex(
      "m41-e2",
      "code",
      "Clone all own keys with Reflect.ownKeys",
      "Write `inspectOwnKeys(obj)` using `Reflect.ownKeys(obj)` that returns `{ stringCount, symbolCount }` counting own string keys (enumerable or not) and own Symbol keys separately.",
      `function inspectOwnKeys(obj) {
  // use Reflect.ownKeys(obj)
}`,
      `{ stringCount: 2, symbolCount: 1 }`,
      [
        "Call `const keys = Reflect.ownKeys(obj)`.",
        "Count keys where `typeof k === 'string'` vs `typeof k === 'symbol'`.",
      ],
      `export function inspectOwnKeys(obj) {
  const keys = Reflect.ownKeys(obj);
  let stringCount = 0;
  let symbolCount = 0;
  for (const k of keys) {
    if (typeof k === "symbol") symbolCount++;
    else stringCount++;
  }
  return { stringCount, symbolCount };
}

const sym = Symbol("id");
const sample = { a: 1, [sym]: 2 };
Object.defineProperty(sample, "hidden", { value: 3, enumerable: false });
console.log(inspectOwnKeys(sample));`,
      "Reflect.ownKeys() captures enumerable strings, non-enumerable strings, and Symbols in one call.",
      {
        starter: `export function inspectOwnKeys(obj) {
  // TODO
}`,
        packCode: `export function inspectOwnKeys(obj) {
  const keys = Reflect.ownKeys(obj);
  let stringCount = 0;
  let symbolCount = 0;
  for (const k of keys) {
    if (typeof k === "symbol") symbolCount++;
    else stringCount++;
  }
  return { stringCount, symbolCount };
}`,
        tests: `const s = Symbol("s");
const o = { a: 1, [s]: 2 };
Object.defineProperty(o, "b", { value: 3, enumerable: false });
assert.deepEqual(ex.inspectOwnKeys(o), { stringCount: 2, symbolCount: 1 });`,
      }
    ),
  ],
  takeaways: [
    "Reflect mirrors every Proxy trap 1-to-1 and returns booleans for defineProperty/deleteProperty.",
    "Always forward `receiver` in `Reflect.get` / `Reflect.set` inside Proxy handlers.",
    "`Reflect.ownKeys()` returns all own string (even non-enumerable) and Symbol keys.",
  ],
  next: {
    id: "m41-proxy-traps",
    title: "Proxy traps and revocable Proxies",
    why: "Next, intercept property reads, writes, `in`, `delete`, function calls, and revoke access dynamically.",
  },
});
