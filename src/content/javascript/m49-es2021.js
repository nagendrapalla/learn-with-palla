import { lesson, p, note, warn, code, part, ex, pack } from "./_kit.js";

export default lesson({
  id: "m49-es2021",
  n: 192,
  module: 49,
  packTitle: "Module 49 practice pack",
  title: "ES2021: logical assignment, replaceAll, WeakRef and Promise.any",
  subtitle: "&&=, ||=, ??=, String.replaceAll, WeakRef, FinalizationRegistry and AggregateError.",
  intro:
    "ES2021 introduced three short-circuiting logical assignment operators (`&&=`, `||=`, `??=`), `String.prototype.replaceAll`, `Promise.any` (resolving on the first fulfilment), and `WeakRef`/`FinalizationRegistry` for low-level cache management.",
  introExtra: [
    pack("m49", "ECMAScript 2021–2022", "Logical assignment, #private fields, static blocks, .at(), Object.hasOwn and Error.cause."),
  ],
  objectives: [
    "Use `??=`, `||=`, and `&&=` and explain how short-circuiting avoids redundant assignments",
    "Replace all occurrences safely with `String.prototype.replaceAll`",
    "Handle first-fulfilled races with `Promise.any` and understand `AggregateError` and `WeakRef`",
  ],
  parts: [
    part(
      "01",
      "Logical assignment operators (??=, ||=, &&=)",
      3,
      p(
        "`x ??= y` assigns `y` to `x` only if `x` is `null` or `undefined`. `x ||= y` assigns only if `x` is falsy. `x &&= y` assigns only if `x` is truthy. Because they short-circuit, setters on `x` are never triggered unless assignment actually happens."
      ),
      code(
        `const opts = { retries: 0 };
opts.retries ??= 3;
opts.timeout ??= 5000;
opts.label ||= 'default';
console.log(opts);`,
        `{ retries: 0, timeout: 5000, label: 'default' }`
      )
    ),
    part(
      "02",
      "String.prototype.replaceAll and Promise.any",
      3,
      p(
        "`replaceAll(search, replacement)` replaces every literal substring match without needing regex escaping. `Promise.any(iterable)` resolves as soon as **any** Promise fulfils; if all reject, it rejects with an `AggregateError` containing `.errors`."
      ),
      code(
        `console.log('a.b.c'.replaceAll('.', '/'));

Promise.any([
  Promise.reject(new Error('mirror-1 down')),
  Promise.resolve('mirror-2 ok'),
]).then((res) => console.log(res));

Promise.any([Promise.reject('e1'), Promise.reject('e2')]).catch((err) => {
  console.log(err instanceof AggregateError, err.errors);
});`,
        `a/b/c\nmirror-2 ok\ntrue [ 'e1', 'e2' ]`
      )
    ),
    part(
      "03",
      "WeakRef and FinalizationRegistry",
      2,
      p(
        "`new WeakRef(obj)` holds a weak reference to `obj` that you read with `.deref()` (returning `undefined` once GC reclaims `obj`). `FinalizationRegistry` schedules a cleanup callback after a registered object is collected."
      ),
      code(
        `let target = { big: true };
const ref = new WeakRef(target);
console.log(ref.deref()?.big);`,
        `true`
      ),
      warn(
        "Avoid relying on GC timing",
        "`WeakRef` and `FinalizationRegistry` are non-deterministic. Never use them for critical resource cleanup like file handles — use `try/finally` or `using` instead."
      )
    ),
  ],
  mistakes: [
    {
      title: "Passing a non-global RegExp to `replaceAll()`",
      body: "`'aaa'.replaceAll(/a/, 'b')` throws a `TypeError` — if you pass a RegExp to `replaceAll`, it must have the `/g` flag.",
    },
  ],
  exercises: [
    ex(
      "m49-e1",
      "code",
      "Fill defaults with ??=",
      "Write `withDefaults(cfg)` that uses `??=` to set `cfg.host ??= 'localhost'` and `cfg.port ??= 8080`, preserving `0` if passed, and returns `cfg`. Test with `{ port: 0 }`.",
      `function withDefaults(cfg) { /* ... */ }`,
      `{ port: 0, host: 'localhost' }`,
      [
        "Assign `cfg.host ??= 'localhost';` and `cfg.port ??= 8080;`.",
      ],
      `function withDefaults(cfg) {
  cfg.host ??= 'localhost';
  cfg.port ??= 8080;
  return cfg;
}
console.log(withDefaults({ port: 0 }));`,
      "??= skips writing cfg.port because 0 is not null or undefined.",
      {
        starter: `function withDefaults(cfg) {
  // use ??= for host and port
}`,
        packCode: `export function withDefaults(cfg) {
  cfg.host ??= 'localhost';
  cfg.port ??= 8080;
  return cfg;
}`,
        tests: `assert.deepEqual(ex.withDefaults({ port: 0 }), { port: 0, host: 'localhost' });`,
      }
    ),
  ],
  takeaways: [
    "`??=`, `||=`, and `&&=` short-circuit writes when the condition is not met.",
    "`replaceAll` replaces all literal substrings cleanly; `Promise.any` resolves on first fulfilment or throws `AggregateError`.",
    "`WeakRef` and `FinalizationRegistry` are specialised cache tools, not deterministic destructors.",
  ],
  next: {
    id: "m49-es2022-class",
    title: "ES2022 class features: private fields, static blocks and ergonomic brand checks",
    why: "Next, see how ES2022 finished the modern JavaScript class specification.",
  },
});
