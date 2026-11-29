import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m40-spec-reading",
  n: 156,
  module: 40,
  title: "Reading the ECMAScript specification",
  subtitle: "Abstract operations, [[internal slots]], algorithm notation and spec compliance.",
  intro:
    "When MDN or blog posts disagree on an edge case—like how `==` coerces objects or how `Array.prototype.includes` handles `NaN`—ECMA-262 (tc39.es/ecma262) is the authoritative source of truth. Its notation is surprisingly readable once you know a few conventions.",
  objectives: [
    "Read ECMA-262 step-by-step algorithm notation and `?` / `!` shorthand",
    "Understand `[[InternalSlots]]` and Abstract Operations (`ToPrimitive`, `SameValueZero`, `Get`)",
    "Distinguish `SameValue` (`Object.is`) from `SameValueZero` (`Map`/`Set`/`includes`) and `IsStrictlyEqual` (`===`)",
  ],
  parts: [
    part(
      "01",
      "Internal slots, ?, !, and Completion Records",
      3,
      p(
        "- **`[[SlotName]]`**: private engine-internal state on objects (e.g., `[[Prototype]]`, `[[PromiseState]]`, `[[Environment]]`) that JS code cannot read directly as a property.\n- **`? Op()`** (ReturnIfAbrupt): if `Op()` throws an exception, immediately propagate that abrupt completion.\n- **`! Op()`**: asserts `Op()` can never throw."
      ),
      code(
        `// Spec equality algorithms in action:
// 1. IsStrictlyEqual (===): NaN !== NaN, +0 === -0
console.log("===:", NaN === NaN, +0 === -0);

// 2. SameValueZero (Array.includes, Set, Map): NaN matches NaN, +0 === -0
console.log("SameValueZero:", [NaN].includes(NaN), new Set([+0]).has(-0));

// 3. SameValue (Object.is): NaN matches NaN, +0 !== -0
console.log("SameValue:", Object.is(NaN, NaN), Object.is(+0, -0));`,
        `===: false true
SameValueZero: true true
SameValue: true false`
      ),
      note(
        "ToPrimitive(input, preferredType)",
        "When JS needs a primitive for `+` or `==`, it calls `ToPrimitive`, checking `[Symbol.toPrimitive](hint)` first, then `valueOf()` / `toString()`."
      )
    ),
  ],
  mistakes: [
    {
      title: "Assuming `Array.prototype.includes` uses `===`",
      body: "`includes`, `Set`, and `Map` use `SameValueZero`, so `[NaN].includes(NaN)` is `true` (unlike `indexOf`, which uses `===` and returns `-1`).",
    },
    {
      title: "Thinking `[[Prototype]]` is a normal property named `[[Prototype]]`",
      body: "Double brackets denote spec internal slots, accessed via `Object.getPrototypeOf(obj)`, not `obj['[[Prototype]]']`.",
    },
  ],
  exercises: [
    ex(
      "m40-e4",
      "code",
      "Implement SameValueZero",
      "Write `sameValueZero(a, b)` matching the ECMAScript `SameValueZero(x, y)` abstract operation (`NaN` equals `NaN`, and `+0` equals `-0`).",
      `function sameValueZero(a, b) {
  // match ECMA-262 SameValueZero
}`,
      `true true false`,
      [
        "Use `a === b || (Number.isNaN(a) && Number.isNaN(b))`.",
      ],
      `export function sameValueZero(a, b) {
  return a === b || (Number.isNaN(a) && Number.isNaN(b));
}

console.log(sameValueZero(NaN, NaN), sameValueZero(+0, -0), sameValueZero(1, "1"));`,
      "a === b handles +0 === -0 and identical values, while Number.isNaN(a) && Number.isNaN(b) matches the NaN case.",
      {
        starter: `export function sameValueZero(a, b) {
  // TODO
}`,
        packCode: `export function sameValueZero(a, b) {
  return a === b || (Number.isNaN(a) && Number.isNaN(b));
}`,
        tests: `assert.equal(ex.sameValueZero(NaN, NaN), true);
assert.equal(ex.sameValueZero(+0, -0), true);
assert.equal(ex.sameValueZero(1, 1), true);
assert.equal(ex.sameValueZero(1, "1"), false);`,
      }
    ),
  ],
  takeaways: [
    "`[[InternalSlots]]` represent engine-private object state in ECMA-262.",
    "`?` propagates abrupt completions (throws); `!` asserts non-throwing calls.",
    "Know the three equality specs: `===` (IsStrictlyEqual), `SameValueZero` (Set/Map/includes), and `SameValue` (`Object.is`).",
  ],
  next: {
    id: "m40-review",
    title: "Module 40 review: template engine",
    why: "Consolidate destructuring, tagged templates, advanced regex, and spec notation with a mini project and quiz.",
  },
});
