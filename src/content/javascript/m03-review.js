// JavaScript course, Module 3 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m03-review",
  module: 3,
  title: "Module 3 review: types and type detective",
  intro:
    "Review `var`/`let`/`const`, all seven primitives, `typeof` quirks, truthy/falsy rules, IEEE 754 floats, `BigInt`, and value vs reference semantics.",
  objectives: [
    "Choose `const`, `let` and avoid `var`",
    "Identify every primitive type and handle `null`, `NaN` and `BigInt` safely",
    "Distinguish value copies from object references",
  ],
  ids: [
    "m03-variables",
    "m03-primitives",
    "m03-numbers-and-strings",
    "m03-reference-types",
  ],
  notes: [
    "const/let block scope, var function scope, const binding vs mutation.",
    "Seven primitives, typeof null === 'object', falsy values and Symbol.",
    "IEEE 754 precision, Number.isNaN, BigInt and template literals.",
    "Primitive copies vs object references and dynamic typing.",
  ],
  project: {
    short: "TypeDetective value inspector",
    block: {
      title: "TypeDetective Value Inspector",
      goal: "Write a `describeValue(v)` helper that accurately classifies any JavaScript value (`null`, `array`, `nan`, `bigint`, `symbol`, `number`, `string`, `boolean`, `undefined`, `function`, `object`) and reports whether it is truthy.",
      requirements: [
        "Distinguish `null` from `object`",
        "Distinguish `Array` from plain `object`",
        "Distinguish `NaN` from valid `number`",
        "Report `truthy: Boolean(v)`",
      ],
      steps: [
        "Write `describeValue(v)` returning `{ kind, truthy }`.",
        "Test it on `null`, `NaN`, `[]`, `42n`, `\"0\"`, and `{}`.",
      ],
      starter: 'function describeValue(v) {\n  // TODO\n  return { kind: "", truthy: false };\n}\nconsole.log(JSON.stringify(describeValue(null)));',
      stretch: [
        "Also distinguish `Infinity` / `-Infinity` from finite numbers.",
      ],
      solution: {
        code: 'function describeValue(v) {\n  let kind = typeof v;\n  if (v === null) kind = "null";\n  else if (Array.isArray(v)) kind = "array";\n  else if (kind === "number" && Number.isNaN(v)) kind = "nan";\n  return { kind, truthy: Boolean(v) };\n}\nconsole.log(JSON.stringify([describeValue(null), describeValue(NaN), describeValue("0")]));',
        output: '[{"kind":"null","truthy":false},{"kind":"nan","truthy":false},{"kind":"string","truthy":true}]',
        explanation: "Checking `null`, `Array.isArray`, and `Number.isNaN` fixes all three `typeof` blind spots.",
      },
    },
  },
  real: {
    lead: "Type bugs in JavaScript almost always come from `null`, `NaN`, float rounding, or unexpected object mutation.",
    helps: [
      "Representing money in integer cents avoids `0.1 + 0.2 !== 0.3` billing errors.",
      "Guarding `v !== null && typeof v === \"object\"` prevents `TypeError: Cannot read properties of null`.",
    ],
    title: "Integer cents in e-commerce checkouts",
    text: "Financial and checkout codebases store prices in integer minor units (cents or paise) rather than floating-point dollars. Adding `1999 + 1` in integers is always exact `2000`, whereas `19.99 + 0.01` in IEEE 754 floats can accumulate rounding drift across invoices.",
    takeaway: "Use integer units for money, `BigInt` for >53-bit IDs, and explicit `null` / `NaN` guards.",
    tryIt: [
      "Open Node REPL and check `0.1 + 0.2` and `Number.MAX_SAFE_INTEGER + 1 === Number.MAX_SAFE_INTEGER + 2`.",
    ],
  },
  quiz: [
    q("basic", "Which keyword creates a block-scoped variable that cannot be reassigned?", ["var", "let", "const", "static"], 2, "`const` creates a block-scoped constant binding."),
    q("basic", "What does `typeof null` return?", ["\"null\"", "\"undefined\"", "\"object\"", "\"boolean\""], 2, "`typeof null` returns `\"object\"` due to a legacy 1995 bug."),
    q("basic", "Which of these is NOT a JavaScript primitive?", ["symbol", "bigint", "array", "undefined"], 2, "Arrays are objects; the 7 primitives are `undefined`, `null`, `boolean`, `number`, `bigint`, `string`, `symbol`."),
    q("basic", "What does `NaN === NaN` evaluate to?", ["true", "false", "undefined", "Throws TypeError"], 1, "`NaN` is never equal to itself; use `Number.isNaN(x)`."),
    q("basic", "Which value is TRUTHY in JavaScript?", ["0", "\"\"", "null", "\"0\""], 3, "`\"0\"` is a non-empty string, so it is truthy."),
    q("intermediate", "What happens when you run `const a = [1, 2]; a.push(3);`?", ["Throws TypeError", "a becomes [1, 2, 3]", "a stays [1, 2]", "Throws SyntaxError"], 1, "`const` locks the binding `a`, not the array's contents."),
    q("intermediate", "What does `Symbol(\"id\") === Symbol(\"id\")` evaluate to?", ["true", "false", "undefined", "Throws TypeError"], 1, "Every `Symbol()` call creates a brand-new unique symbol."),
    q("intermediate", "What is the largest integer JavaScript `number` can represent safely without precision loss?", ["2^31 - 1", "2^53 - 1 (Number.MAX_SAFE_INTEGER)", "2^64 - 1", "Unlimited"], 1, "IEEE 754 double has 53 bits of significand precision (`9007199254740991`)."),
    q("intermediate", "What happens when you evaluate `10n + 5`?", ["15n", "15", "Throws TypeError", "\"105\""], 2, "JavaScript does not implicitly mix `BigInt` and `number` in arithmetic."),
    q("intermediate", "What does `{ a: 1 } === { a: 1 }` evaluate to?", ["true", "false", "undefined", "Throws TypeError"], 1, "Two separate object literals have different references in memory."),
    q("advanced", "Why does `var` inside an `if` block leak outside the block?", ["var is global", "var is function-scoped (or module-scoped), not block-scoped", "Strict mode disables blocks", "ASI removes braces"], 1, "`var` ignores `{ ... }` blocks unless they are function bodies."),
    q("advanced", "What is the value of `let x;` before assignment?", ["null", "0", "undefined", "Throws ReferenceError"], 2, "An uninitialized `let` declaration holds `undefined`."),
    qs("You write `const a = { user: { name: \"Asha\" } }; const b = { ...a }; b.user.name = \"Ravi\";`.", "What is `a.user.name`?", ["\"Asha\"", "\"Ravi\"", "undefined", "Throws TypeError"], 1, "Object spread `{ ...a }` is a shallow copy, so `a.user` and `b.user` still reference the same inner object."),
    qs("A function checks `if (x) { ... }` to test whether a numeric score was provided, and `score` is `0`.", "Why does the `if` branch skip `0`?", ["0 is nullish", "0 is falsy in JavaScript", "Numbers are always falsy", "typeof 0 is undefined"], 1, "`0` is one of the falsy values; check `x !== null && x !== undefined` (or `x ?? ...`) when `0` is valid."),
    q("advanced", "Which check accurately detects an array without confusing it with a plain object?", ["typeof x === \"array\"", "Array.isArray(x)", "x instanceof Object", "typeof x === \"object\""], 1, "`Array.isArray(x)` is the standard, cross-realm-safe array check."),
  ],
  takeaways: [
    "Keep `const` as default, guard `null` and `NaN` explicitly, and remember that objects copy by reference.",
  ],
  next: { id: "m03-interview", connection: "Practise explaining variables, primitives, and references out loud in the Module 3 interview Q&A." },
});
