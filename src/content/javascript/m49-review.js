import { review, q, qs } from "./_kit.js";

export default review({
  id: "m49-review",
  module: 49,
  title: "Module 49 review: ES2021-2022 upgrade",
  intro:
    "ES2021 and ES2022 brought short-circuiting logical assignment (`??=`, `||=`, `&&=`), `replaceAll`, `Promise.any`, runtime `#private` class fields, `static {}` blocks, `.at()`, `Object.hasOwn`, `Error.cause`, and top-level `await`.",
  objectives: [
    "Apply logical assignment operators and `Promise.any` accurately",
    "Use `#private` fields, `static {}` blocks, and `#field in obj` brand checks",
    "Adopt `.at()`, `Object.hasOwn()`, and `Error.cause` in everyday code",
  ],
  ids: ["m49-es2021", "m49-es2022-class", "m49-es2022-other"],
  notes: {
    "m49-es2021": "Logical assignment (&&=, ||=, ??=), replaceAll, Promise.any, WeakRef.",
    "m49-es2022-class": "#private fields/methods, static blocks, #field in obj.",
    "m49-es2022-other": "at(), Object.hasOwn, Error.cause, top-level await, regex /d flag.",
  },
  project: {
    short: "CodeUpgrade",
    block: {
      title: "CodeUpgrade",
      description:
        "Write an ES2022 `ConfigStore` class with a `#data` private field, `??=` default merging, `Object.hasOwn()` lookup, and `Error` wrapping with `{ cause }`.",
      solution: {
        code: `class ConfigStore {
  #data = {};

  load(rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      for (const k of Object.keys(parsed)) {
        if (Object.hasOwn(parsed, k)) this.#data[k] = parsed[k];
      }
      this.#data.retries ??= 3;
    } catch (err) {
      throw new Error('Config load failed', { cause: err });
    }
  }

  get(key) {
    return Object.hasOwn(this.#data, key) ? this.#data[key] : undefined;
  }

  static isStore(obj) {
    return #data in obj;
  }
}

const store = new ConfigStore();
store.load('{"host":"api.local","retries":0}');
console.log(store.get('host'), store.get('retries'), ConfigStore.isStore(store));`,
        output: `api.local 0 true`,
      },
    },
  },
  real: {
    lead: "ES2022 features remove entire categories of security and prototype-pollution bugs.",
    helps: [
      "`Object.hasOwn()` prevents crashes on `Object.create(null)` dictionaries",
      "`#private` fields prevent external callers from mutating internal class state",
      "`Error.cause` keeps low-level stack traces intact when wrapping errors at API boundaries",
    ],
    title: "Tracing root causes across service layers with Error.cause",
    text:
      "A backend wrapped database errors in generic `ServiceUnavailableError('Failed to save')`, hiding the real `ECONNREFUSED` detail. Adding `{ cause: err }` preserved the original error chain for structured logging without leaking internal details to HTTP clients.",
    takeaway:
      "Always pass `{ cause: err }` when catching and rethrowing a higher-level `Error`.",
    tryIt: [
      "Replace `arr[arr.length - 1]` with `arr.at(-1)` in one module",
      "Replace `Object.prototype.hasOwnProperty.call(o, k)` with `Object.hasOwn(o, k)`",
    ],
  },
  quiz: [
    q("basic", "When does `x ??= 10` assign `10` to `x`?", ["Only when `x` is `null` or `undefined`", "Whenever `x` is falsy", "Always", "Only when `x` is `0`"], 0, "`??=` assigns only if `x` is nullish (`null` or `undefined`)."),
    q("basic", "What does `'1.2.3'.replaceAll('.', '-')` return?", ["`'1-2-3'`", "`'1-2.3'`", "Throws TypeError", "`['1', '2', '3']`"], 0, "`replaceAll` replaces every literal occurrence of `'.'` with `'-'`."),
    q("basic", "What does `[10, 20, 30].at(-1)` return?", ["`30`", "`10`", "`undefined`", "Throws RangeError"], 0, "Negative indices in `.at()` count backward from the end of the array."),
    q("basic", "Which method safely checks own properties even on `Object.create(null)`?", ["`Object.hasOwn(obj, key)`", "`obj.hasOwnProperty(key)`", "`key in obj`", "`Object.keys(obj)`"], 0, "`Object.hasOwn` is a static helper that does not depend on `Object.prototype`."),
    q("basic", "How do you declare a runtime-private field on an ES2022 class?", ["`#balance = 0;`", "`private balance = 0;`", "`_balance = 0;`", "`@private balance = 0;`"], 0, "The `#` prefix defines a spec-enforced private field."),
    q("intermediate", "What happens when all Promises passed to `Promise.any` reject?", ["It rejects with an `AggregateError` containing `.errors`", "It resolves to `undefined`", "It rejects with the first error only", "It hangs forever"], 0, "`Promise.any` aggregates all rejection reasons into an `AggregateError`."),
    q("intermediate", "How do you check if an object `x` has private field `#id` without throwing?", ["`#id in x` inside the class", "`x.#id !== undefined`", "`Object.hasOwn(x, '#id')`", "`'#id' in x`"], 0, "ES2022 ergonomic brand checks allow `#field in obj` inside the declaring class."),
    q("intermediate", "What does the regex `/d` flag add to match results?", ["`.indices` containing `[start, end]` pairs for matches and groups", "Case-insensitive matching", "Dot-matches-newline", "Unicode property escapes"], 0, "`/d` (hasIndices) populates `match.indices`."),
    q("intermediate", "Why does `x ||= y` differ from `x = x || y` on an object getter/setter?", ["`x ||= y` skips the setter write when `x` is already truthy", "They behave identically", "`x ||= y` always calls the setter", "`x = x || y` short-circuits the getter"], 0, "Logical assignment only performs the write when the logical check requires the fallback."),
    q("intermediate", "Where is top-level `await` valid?", ["Inside ES modules (`.mjs` or `\"type\": \"module\"`)", "Inside CommonJS `.cjs` files", "Inside classic browser `<script>` tags", "Inside any `function`"], 0, "Top-level `await` is only valid in ES module scope."),
    qs(
      "You run `'foo bar foo'.replaceAll(/foo/, 'baz')` without `/g`.",
      "What happens?",
      ["Throws `TypeError` because RegExp arguments to `replaceAll` must have `/g`", "Replaces only the first `'foo'`", "Replaces all `'foo'`", "Returns `'foo bar foo'`"],
      0,
      "Passing a non-global RegExp to `replaceAll` throws `TypeError` to catch accidental misuse."
    ),
    qs(
      "A class tries to read `this['#secret']` to access `#secret` dynamically.",
      "What does `this['#secret']` actually do?",
      ["Reads a normal public property literally named `'#secret'`, returning `undefined`", "Returns the private `#secret` value", "Throws `SyntaxError`", "Throws `TypeError`"],
      0,
      "Private `#` names are not string property keys and cannot be accessed with bracket notation."
    ),
    q("advanced", "Why shouldn't `FinalizationRegistry` be used to close database connections?", ["GC timing is non-deterministic and callbacks may never run before process exit", "It runs synchronously on the main thread and blocks UI", "It throws in strict mode", "It only works on primitives"], 0, "Garbage collection timing is unspecified; use explicit `try/finally` or `using` for resource cleanup."),
    q("advanced", "When do `static {}` blocks execute?", ["Once when the class declaration is evaluated, in order with static fields", "Every time `new MyClass()` is called", "Only when a static method is invoked", "After top-level `await` finishes"], 0, "Static blocks run once during class definition evaluation."),
    q("advanced", "How do you inspect the underlying error wrapped via `new Error('outer', { cause: inner })`?", ["Read `err.cause`", "Read `err.inner`", "Call `err.getCause()`", "Read `err.stack[1]`"], 0, "ES2022 attaches `cause` directly as a property on the `Error` instance."),
  ],
  takeaways: [
    "ES2021–2022 polished assignments, error chaining, own-property checks, and true class encapsulation.",
  ],
  next: {
    id: "m49-interview",
    title: "Module 49 interview questions",
    why: "Practise explaining `#private` fields, `WeakRef`, logical assignment, and ES2022 features.",
  },
});
