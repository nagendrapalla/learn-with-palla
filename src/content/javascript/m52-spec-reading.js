import { lesson, p, note, code, part, ex, pack, table } from "./_kit.js";

export default lesson({
  id: "m52-spec-reading",
  n: 200,
  module: 52,
  packTitle: "Module 52 practice pack",
  title: "Reading ECMA-262: abstract operations and internal slots",
  subtitle: "[[Notation]], specification types, abstract operations and how engines map to spec.",
  intro:
    "When MDN isn't specific enough, ECMA-262 (tc39.es/ecma262) is the authoritative source. Learning three conventions — `[[InternalSlots]]`, Specification Types (like Completion Records), and Abstract Operations (`ToNumber`, `SameValueZero`) — makes the spec surprisingly readable.",
  introExtra: [
    pack("m52", "ECMA-262, TC39 & Compatibility", "Spec abstract operations, TC39 stage tracker, feature detection and polyfill guards."),
  ],
  objectives: [
    "Interpret `[[InternalSlot]]` and `[[InternalMethod]]` notation in ECMA-262",
    "Distinguish ECMAScript Language Types from Specification Types (Completion Record, Reference Record)",
    "Trace how abstract operations (`SameValue`, `SameValueZero`, `ToPropertyKey`) map to observable JS behaviour",
  ],
  parts: [
    part(
      "01",
      "Internal slots [[...]] and internal methods",
      3,
      p(
        "Double square brackets `[[...]]` denote engine-internal state or behaviour not directly exposed as JS properties — such as `[[Prototype]]`, `[[PromiseState]]`, and `[[Call]]`."
      ),
      table(
        ["Spec Notation", "Meaning", "Observable in JS via"],
        ["`[[Prototype]]`", "Parent object in prototype chain", "`Object.getPrototypeOf(obj)`"],
        ["`[[PromiseState]]`", "`pending`, `fulfilled`, or `rejected`", "`.then()` / `.catch()`"],
        ["`[[Call]]`", "Makes an object callable as a function", "`typeof x === 'function'`"],
        ["`[[Extensible]]`", "Whether new properties can be added", "`Object.isExtensible(obj)`"]
      )
    ),
    part(
      "02",
      "Abstract operations: SameValue vs SameValueZero vs ===",
      3,
      p(
        "ECMA-262 defines reusable helper algorithms called Abstract Operations. For example, equality has three distinct spec algorithms you can observe directly in JS:"
      ),
      code(
        `// Strict Equality (===): NaN !== NaN, +0 === -0
console.log(NaN === NaN, +0 === -0);

// SameValue (Object.is): NaN is NaN, +0 is NOT -0
console.log(Object.is(NaN, NaN), Object.is(+0, -0));

// SameValueZero (Array.includes, Map/Set keys): NaN is NaN, +0 is -0
console.log([NaN].includes(NaN), new Set([+0, -0]).size);`,
        `false true\ntrue false\ntrue 1`
      ),
      note(
        "Completion Records",
        "Every spec step returns a Completion Record `{ [[Type]]: normal | return | throw | break | continue, [[Value]], [[Target]] }`. Macros like `? Op()` mean 'if abrupt (throw), return immediately'; `! Op()` means 'guaranteed not to throw'."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming `[[Prototype]]` is the same as `.prototype`",
      body: "`obj.[[Prototype]]` is the object's actual parent (read via `Object.getPrototypeOf(obj)`). `Fn.prototype` is simply a property on constructor functions used to set `[[Prototype]]` on instances created with `new Fn()`.",
    },
  ],
  exercises: [
    ex(
      "m52-e1",
      "code",
      "Implement SameValueZero in JS",
      "Write `sameValueZero(a, b)` matching ECMA-262's `SameValueZero` abstract operation (`NaN` equals `NaN`, `+0` equals `-0`, otherwise `a === b`). Log results for `(NaN, NaN)`, `(+0, -0)`, and `(1, '1')`.",
      `function sameValueZero(a, b) { /* ... */ }`,
      `true true false`,
      [
        "Check `if (a === b) return true;` (handles `+0 === -0` too), then `return Number.isNaN(a) && Number.isNaN(b);`.",
      ],
      `function sameValueZero(a, b) {
  return a === b || (Number.isNaN(a) && Number.isNaN(b));
}
console.log(sameValueZero(NaN, NaN), sameValueZero(+0, -0), sameValueZero(1, '1'));`,
      "SameValueZero is the exact equality algorithm used by Map, Set, and Array.prototype.includes.",
      {
        starter: `function sameValueZero(a, b) {
  // match ECMA-262 SameValueZero
}`,
        packCode: `export function sameValueZero(a, b) {
  return a === b || (Number.isNaN(a) && Number.isNaN(b));
}`,
        tests: `assert.equal(ex.sameValueZero(NaN, NaN), true);
assert.equal(ex.sameValueZero(+0, -0), true);
assert.equal(ex.sameValueZero(1, '1'), false);`,
      }
    ),
  ],
  takeaways: [
    "`[[InternalSlots]]` describe engine-held state exposed only through dedicated APIs or syntax.",
    "Abstract Operations like `SameValue` and `SameValueZero` explain subtle differences between `===`, `Object.is`, and `includes`.",
    "`?` and `!` in spec steps are shorthand for handling abrupt `throw` Completion Records.",
  ],
  next: {
    id: "m52-tc39",
    title: "The TC39 process: Stage 0 to Stage 4",
    why: "Next, learn how new JavaScript features are proposed, debated, tested, and standardised.",
  },
});
