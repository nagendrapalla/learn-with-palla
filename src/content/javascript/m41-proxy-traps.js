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
  id: "m41-proxy-traps",
  n: 159,
  module: 41,
  title: "Proxy traps and revocable Proxies",
  subtitle: "get, set, has, deleteProperty, apply, construct, ownKeys and getOwnPropertyDescriptor traps.",
  intro:
    "`new Proxy(target, handler)` wraps an object or function so custom trap functions in `handler` intercept fundamental operations before (or instead of) forwarding them to `target`.",
  objectives: [
    "Implement `get`, `set`, `has` (`in`), `deleteProperty`, `apply`, and `construct` traps",
    "Understand Proxy invariants (non-configurable / non-writable properties)",
    "Create and revoke temporary access tokens with `Proxy.revocable()`",
  ],
  parts: [
    part(
      "01",
      "Common Proxy traps and invariants",
      3,
      p(
        "A `Proxy` can trap:\n- `get(target, prop, receiver)`\n- `set(target, prop, value, receiver)` (must return boolean `true` on success—returning `false` throws `TypeError` in strict mode!)\n- `has(target, prop)` (traps `prop in proxy`)\n- `deleteProperty(target, prop)` (traps `delete proxy[prop]`)\n- `apply(target, thisArg, args)` (traps function calls `proxy(...)`)\n- `construct(target, args, newTarget)` (traps `new proxy(...)`)"
      ),
      code(
        `const secretTarget = { publicKey: "pk_123", _token: "hidden" };

const safeView = new Proxy(secretTarget, {
  has(target, prop) {
    if (String(prop).startsWith("_")) return false;
    return Reflect.has(target, prop);
  },
  deleteProperty(target, prop) {
    if (String(prop).startsWith("_")) return false;
    return Reflect.deleteProperty(target, prop);
  },
});

console.log("publicKey" in safeView, "_token" in safeView);`,
        `true false`
      ),
      warn(
        "Proxy invariants cannot be violated",
        "If `target.x` is non-configurable and non-writable, a `get` trap MUST return the exact same value as `target.x`, or JS throws a `TypeError` invariant violation."
      )
    ),
    part(
      "02",
      "Proxy.revocable() for temporary access",
      2,
      p(
        "`const { proxy, revoke } = Proxy.revocable(target, handler)` creates a Proxy that can be permanently disabled by calling `revoke()`. Any subsequent operation on `proxy` throws `TypeError: Cannot perform 'get' on a proxy that has been revoked`."
      ),
      code(
        `const { proxy, revoke } = Proxy.revocable({ msg: "temp" }, {});
console.log(proxy.msg);
revoke();
try {
  console.log(proxy.msg);
} catch (err) {
  console.log(err.name);
}`,
        `temp
TypeError`
      ),
      note(
        "No traps on internal slots",
        "Proxying a `Map`, `Set`, or `Date` directly without binding methods fails when `proxy.get('k')` runs, because `Map.prototype.get` checks the `[[MapData]]` internal slot on `this` (`proxy`), which doesn't have it! Forward methods with `.bind(target)` if needed."
      )
    ),
  ],
  mistakes: [
    {
      title: "Forgetting to return `true` from a `set` trap",
      body: "In strict mode / ES modules, returning `undefined` (falsy) from `set` throws TypeError: 'set' on proxy: trap returned falsish.",
    },
    {
      title: "Proxying a `Map` or `Date` without binding method receivers",
      body: "Native built-in methods require `this` to be the real target with internal slots, not the Proxy wrapper.",
    },
  ],
  exercises: [
    ex(
      "m41-e3",
      "code",
      "Strict read-only Proxy",
      "Write `readOnly(target)` returning a `Proxy` that throws `new TypeError('Read-only')` on `set` and `deleteProperty` traps, while forwarding `get` via `Reflect.get(t, p, r)`.",
      `function readOnly(target) {
  // block set and deleteProperty with TypeError('Read-only')
}`,
      `1 TypeError TypeError`,
      [
        "Implement `get(t, p, r) { return Reflect.get(t, p, r); }`.",
        "In `set()` and `deleteProperty()`, `throw new TypeError('Read-only')`.",
      ],
      `export function readOnly(target) {
  return new Proxy(target, {
    get(t, p, r) {
      return Reflect.get(t, p, r);
    },
    set() {
      throw new TypeError("Read-only");
    },
    deleteProperty() {
      throw new TypeError("Read-only");
    },
  });
}

const ro = readOnly({ count: 1 });
let sErr = "";
let dErr = "";
try { ro.count = 2; } catch (e) { sErr = e.name; }
try { delete ro.count; } catch (e) { dErr = e.name; }
console.log(ro.count, sErr, dErr);`,
      "Trapping set and deleteProperty enforces immutability dynamically without mutating or freezing the underlying target.",
      {
        starter: `export function readOnly(target) {
  // TODO
}`,
        packCode: `export function readOnly(target) {
  return new Proxy(target, {
    get(t, p, r) {
      return Reflect.get(t, p, r);
    },
    set() {
      throw new TypeError("Read-only");
    },
    deleteProperty() {
      throw new TypeError("Read-only");
    },
  });
}`,
        tests: `const obj = { a: 10 };
const ro = ex.readOnly(obj);
assert.equal(ro.a, 10);
assert.throws(() => { ro.a = 20; }, /Read-only/);
assert.throws(() => { delete ro.a; }, /Read-only/);`,
      }
    ),
  ],
  takeaways: [
    "`set` and `deleteProperty` traps must return `true` (or throw) in strict mode.",
    "Proxy invariants prevent lying about non-configurable/non-writable target properties.",
    "`Proxy.revocable()` lets you shut down temporary object access immediately.",
  ],
  next: {
    id: "m41-proxy-patterns",
    title: "Proxy patterns: validation, observable and memoisation",
    why: "Next, build practical Proxy patterns—validation, reactive stores, negative array indexing—and know their performance limits.",
  },
});
