import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m39-prototype-pollution",
  n: 150,
  module: 39,
  packTitle: "Module 39 practice pack",
  title: "Prototype pollution and CSRF defences",
  subtitle: "Pollution exploits, Object.freeze, null-prototype objects, CORS and SRI.",
  intro:
    "Prototype pollution occurs when an attacker-controlled JSON payload containing `__proto__` or `constructor.prototype` is recursively merged into a plain object, injecting properties onto `Object.prototype` across the entire application.",
  introExtra: [
    pack("m39", "JavaScript Security", "Prototype-pollution-safe merge, URL allowlist and SubtleCrypto exercises."),
  ],
  objectives: [
    "Prevent `__proto__`, `constructor`, and `prototype` traversal in deep-merge helpers",
    "Use `Object.create(null)` and `Object.hasOwn()` when handling untrusted keys",
    "Explain CSRF defences (SameSite cookies, CSRF tokens) and Subresource Integrity (SRI)",
  ],
  parts: [
    part(
      "01",
      "How prototype pollution happens and how to block it",
      3,
      p(
        "`JSON.parse('{\"__proto__\":{\"isAdmin\":true}}')` creates a normal own property named `'__proto__'`. If a recursive `merge(target, source)` reads `target['__proto__']` (which resolves to `Object.prototype`!) and writes `isAdmin = true` onto it, **every object in the Realm** inherits `isAdmin === true`!"
      ),
      code(
        `const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function safeMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    const val = source[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      if (!Object.hasOwn(target, key) || typeof target[key] !== "object") {
        target[key] = {};
      }
      safeMerge(target[key], val);
    } else {
      target[key] = val;
    }
  }
  return target;
}

const payload = JSON.parse('{"__proto__":{"polluted":true},"theme":"dark"}');
const cfg = safeMerge({}, payload);
console.log(cfg.theme, ({}).polluted);`,
        `dark undefined`
      ),
      warn(
        "Block all three dangerous keys",
        "Checking only `'__proto__'` is not enough—`constructor.prototype.polluted = true` reaches `Object.prototype` too! Block `__proto__`, `constructor`, and `prototype`."
      )
    ),
    part(
      "02",
      "CSRF and Subresource Integrity (SRI)",
      2,
      p(
        "**Cross-Site Request Forgery (CSRF)** tricks a logged-in user's browser into sending cookies automatically to your site from an attacker's page. Defend with `SameSite=Lax` (or `Strict`) cookies, anti-CSRF tokens on state-changing requests, and checking `Origin` headers. For third-party CDN scripts, add `<script src='...' integrity='sha384-...' crossorigin='anonymous'>` (**SRI**) so tampered CDN files fail to execute."
      ),
      note(
        "CORS is not a CSRF defence by itself",
        "Simple cross-origin form POSTs can still hit your server without a CORS preflight! Always use SameSite cookies and CSRF tokens."
      )
    ),
  ],
  mistakes: [
    {
      title: "Filtering only `__proto__` in deep-merge utilities",
      body: "Attackers can traverse `source.constructor.prototype` instead—block `__proto__`, `constructor`, and `prototype`.",
    },
    {
      title: "Assuming `JSON.parse` automatically sanitizes `__proto__`",
      body: "JSON.parse creates an own `'__proto__'` key, which becomes dangerous as soon as a custom merge/setPath utility traverses `target[key]`.",
    },
  ],
  exercises: [
    ex(
      "m39-e2",
      "code",
      "Safe nested property setter",
      "Write `safeSetPath(obj, path, value)` (where `path` is a dot-separated string like `'user.name'`) that refuses to traverse or set `'__proto__'`, `'constructor'`, or `'prototype'` (throwing an Error or ignoring them—throw `new Error('Unsafe key')`), creating intermediate objects safely.",
      `function safeSetPath(obj, path, value) {
  // reject __proto__, constructor, prototype
}`,
      `Ada`,
      [
        "Split `path.split('.')` and check each segment against `new Set(['__proto__', 'constructor', 'prototype'])`.",
        "If any segment is forbidden, `throw new Error('Unsafe key')`.",
      ],
      `const UNSAFE = new Set(["__proto__", "constructor", "prototype"]);

export function safeSetPath(obj, path, value) {
  const parts = path.split(".");
  for (const part of parts) {
    if (UNSAFE.has(part)) throw new Error("Unsafe key");
  }
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!Object.hasOwn(cur, k) || typeof cur[k] !== "object" || cur[k] === null) {
      cur[k] = {};
    }
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
  return obj;
}

const target = {};
safeSetPath(target, "user.name", "Ada");
console.log(target.user.name);`,
      "Validating every path segment upfront and checking Object.hasOwn before traversing prevents prototype pollution.",
      {
        starter: `export function safeSetPath(obj, path, value) {
  // TODO
}`,
        packCode: `const UNSAFE = new Set(["__proto__", "constructor", "prototype"]);

export function safeSetPath(obj, path, value) {
  const parts = path.split(".");
  for (const part of parts) {
    if (UNSAFE.has(part)) throw new Error("Unsafe key");
  }
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!Object.hasOwn(cur, k) || typeof cur[k] !== "object" || cur[k] === null) {
      cur[k] = {};
    }
    cur = cur[k];
  }
  cur[parts[parts.length - 1]] = value;
  return obj;
}`,
        tests: `const o = {};
ex.safeSetPath(o, "a.b.c", 99);
assert.equal(o.a.b.c, 99);
assert.throws(() => ex.safeSetPath({}, "__proto__.polluted", true), /Unsafe key/);
assert.throws(() => ex.safeSetPath({}, "constructor.prototype.x", 1), /Unsafe key/);`,
      }
    ),
  ],
  takeaways: [
    "Always block `__proto__`, `constructor`, and `prototype` in merge and path utilities.",
    "Use `Object.hasOwn()` and `Object.create(null)` for untrusted key maps.",
    "Pair `SameSite=Lax` cookies with anti-CSRF tokens and SRI for external scripts.",
  ],
  next: {
    id: "m39-secure-storage",
    title: "Secure storage, cookies and dependency security",
    why: "Next, review client-side credential storage, random token generation, and supply-chain hygiene.",
  },
});
