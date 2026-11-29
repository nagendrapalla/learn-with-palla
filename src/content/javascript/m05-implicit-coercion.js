// JavaScript course, Module 5, Lesson 19: Implicit coercion and the + trap.
import { lesson, p, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m05-implicit-coercion",
  n: 19,
  module: 5,
  title: "Implicit coercion and the + trap",
  subtitle: "Abstract equality, ToPrimitive, [Symbol.toPrimitive] and when coercion fires",
  intro:
    "JavaScript triggers implicit type conversion in three places: boolean conditions, arithmetic/relational operators (`-`, `*`, `<`), and binary `+` / loose `==`. Understanding the `ToPrimitive` algorithm explains even the weirdest JS memes.",
  objectives: [
    "Predict what `+`, `-`, `<`, and `==` do when mixing primitives, arrays, and objects",
    "Explain `ToPrimitive`: `[Symbol.toPrimitive]`, `valueOf()`, and `toString()`",
    "Customize object-to-primitive conversion with `[Symbol.toPrimitive]`",
  ],
  parts: [
    {
      id: "when-coercion-fires",
      short: "Coercion rules",
      title: "The three coercion rules",
      minutes: 3,
      blocks: [
        ul(
          t("Arithmetic except `+` (`-`, `*`, `/`, `%`)", "Always coerces both operands to **number**: `\"10\" - 2 === 8`, `true * 5 === 5`."),
          t("Binary `+`", "If either operand (after `ToPrimitive`) is a **string**, converts the other to string and concatenates. Otherwise converts both to **number**."),
          t("Loose equality (`==`)", "If types match, compares like `===`. Otherwise `null == undefined` is `true`, and strings/booleans/objects are coerced toward numbers!"),
        ),
        code('console.log("10" - 2, "10" + 2);\nconsole.log(JSON.stringify([] + []), [1, 2] + [3]);\nconsole.log([] == 0, [1] == 1);', '8 102\n"" 1,23\ntrue true', { filename: "implicit-coercion.mjs" }),
      ],
    },
    {
      id: "toprimitive",
      short: "ToPrimitive",
      title: "How objects convert to primitives",
      minutes: 2,
      blocks: [
        p("When an object is used with `+`, `==`, or `Number(obj)`, the engine runs `ToPrimitive(obj, hint)`:"),
        p("1. If `obj[Symbol.toPrimitive]` exists, call `obj[Symbol.toPrimitive](hint)`.\n2. Otherwise for `\"number\"`/`\"default\"` hint, try `valueOf()`, then `toString()`.\n3. For `\"string\"` hint (like template literals), try `toString()`, then `valueOf()`."),
        code('const money = {\n  cents: 250,\n  [Symbol.toPrimitive](hint) {\n    return hint === "string" ? `$${(this.cents / 100).toFixed(2)}` : this.cents;\n  },\n};\nconsole.log(`${money}`, money + 50);', "$2.50 300", { filename: "to-primitive.mjs" }),
      ],
    },
  ],
  mistakes: [
    t("Expecting `[] + []` or `{}` arithmetic to make sense", "Avoid applying `+` or `==` to objects/arrays without converting explicitly first."),
  ],
  exercises: [
    ex(
      "predict-minus-vs-plus", "predict", "Subtraction vs addition on strings",
      "Decide what this script prints before running it.",
      'console.log("5" - 1);\nconsole.log("5" + 1);\nconsole.log(true + true);',
      "4\n51\n2",
      ["`-` coerces to number; `+` with a string concatenates; `true + true` adds `1 + 1`."],
      'console.log("5" - 1);\nconsole.log("5" + 1);\nconsole.log(true + true);',
      "Only `+` prefers strings when one side is a string; `-` and boolean `+` coerce to numbers.",
    ),
    ex(
      "predict-toprimitive", "predict", "Custom [Symbol.toPrimitive]",
      "What does this object print in a template literal vs `+ 10`?",
      'const box = {\n  [Symbol.toPrimitive](hint) {\n    return hint === "string" ? "Box" : 5;\n  },\n};\nconsole.log(`${box}`, box + 10);',
      "Box 15",
      ["Template literal passes `\"string\"` hint; `+ 10` passes `\"default\"` hint."],
      'const box = {\n  [Symbol.toPrimitive](hint) {\n    return hint === "string" ? "Box" : 5;\n  },\n};\nconsole.log(`${box}`, box + 10);',
      "`[Symbol.toPrimitive]` lets an object control both string and numeric coercion.",
    ),
    ex(
      "fix-string-add", "fix", "Fix accidental string concatenation",
      "`addInputs(\"10\", \"5\")` prints `\"105\"` instead of `15`. Convert both inputs with `Number()`.",
      'function addInputs(a, b) {\n  return a + b;\n}\nconsole.log(addInputs("10", "5"));',
      "15",
      ["Use `Number(a) + Number(b)`."],
      'function addInputs(a, b) {\n  return Number(a) + Number(b);\n}\nconsole.log(addInputs("10", "5"));',
      "Converting explicitly guarantees numeric addition.",
    ),
    ex(
      "complete-to-primitive", "complete", "Implement Symbol.toPrimitive",
      "Replace `___` so `Number(score)` returns `95`.",
      'const score = {\n  value: 95,\n  [Symbol.___](hint) {\n    return this.value;\n  },\n};\nconsole.log(Number(score));',
      "95",
      ["Use `Symbol.toPrimitive`."],
      'const score = {\n  value: 95,\n  [Symbol.toPrimitive](hint) {\n    return this.value;\n  },\n};\nconsole.log(Number(score));',
      "`Symbol.toPrimitive` is the well-known symbol checked first by `ToPrimitive`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-unit-wrapper", "build", "Create a coercible metric object",
      "Write `meters(n)` returning an object whose `[Symbol.toPrimitive](hint)` returns `` `${n}m` `` for `\"string\"` and `n` otherwise.",
      'function meters(n) {\n  return {};\n}\n\nconst d = meters(12);\nconsole.log(`${d}`, d + 8);',
      "12m 20",
      ["Return `{ [Symbol.toPrimitive](hint) { return hint === \"string\" ? `${n}m` : n; } }`."],
      'function meters(n) {\n  return {\n    [Symbol.toPrimitive](hint) {\n      return hint === "string" ? `${n}m` : n;\n    },\n  };\n}\n\nconst d = meters(12);\nconsole.log(`${d}`, d + 8);',
      "`meters(12)` formats nicely in strings while still working in arithmetic.",
      {
        starter: 'export function meters(n) {\n  return {};\n}',
        packCode: 'export function meters(n) {\n  return {\n    [Symbol.toPrimitive](hint) {\n      return hint === "string" ? `${n}m` : n;\n    },\n  };\n}',
        tests: 'const d = ex.meters(12);\nassert.equal(`${d}`, "12m");\nassert.equal(d + 8, 20);',
      },
    ),
    ex(
      "challenge-strict-add", "challenge", "Add without coercion surprises",
      "Write `strictAdd(a, b)` that returns `a + b` only if both `a` and `b` are finite numbers, otherwise throws a `TypeError`.",
      'function strictAdd(a, b) {\n  return 0;\n}\n\nconsole.log(strictAdd(2, 3));',
      "5",
      ["Check `Number.isFinite(a) && Number.isFinite(b)`."],
      'function strictAdd(a, b) {\n  if (!Number.isFinite(a) || !Number.isFinite(b)) {\n    throw new TypeError("Expected two finite numbers");\n  }\n  return a + b;\n}\n\nconsole.log(strictAdd(2, 3));',
      "`Number.isFinite(x)` rejects strings, `null`, `undefined`, `NaN`, and `Infinity` in one check.",
      {
        starter: 'export function strictAdd(a, b) {\n  return 0;\n}',
        packCode: 'export function strictAdd(a, b) {\n  if (!Number.isFinite(a) || !Number.isFinite(b)) {\n    throw new TypeError("Expected two finite numbers");\n  }\n  return a + b;\n}',
        tests: 'assert.equal(ex.strictAdd(2, 3), 5);\nassert.throws(() => ex.strictAdd("2", 3), TypeError);\nassert.throws(() => ex.strictAdd(NaN, 1), TypeError);',
      },
    ),
  ],
  takeaways: [
    "Binary `+` concatenates if either side is a string; `-`, `*`, `/` always coerce to numbers.",
    "Objects coerce via `[Symbol.toPrimitive]`, `valueOf()`, and `toString()`.",
  ],
  next: { id: "m05-json-and-defensive", connection: "Next, look at JSON.stringify/parse serialization rules and defensive conversion patterns." },
  references: [
    { title: "MDN: Symbol.toPrimitive", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Symbol/toPrimitive", note: "Customizing object-to-primitive conversion." },
  ],
});
