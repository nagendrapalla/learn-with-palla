// JavaScript course, Module 5 interview questions.
import { interview, a, code } from "./_kit.js";

export default interview({
  id: "m05-interview",
  module: 5,
  title: "Module 5 interview questions",
  about: "explicit conversion, implicit coercion, ToPrimitive and JSON",
  basic: [
    a("What is the difference between `Number(\"42px\")` and `parseInt(\"42px\", 10)`?", "basic", [
      "`Number(\"42px\")` converts the whole string strictly and returns `NaN`. `parseInt(\"42px\", 10)` parses the leading integer `42` and stops at `'p'`.",
    ]),
    a("Why should you avoid `Boolean(\"false\")` when parsing configuration flags?", "basic", [
      "Any non-empty string is truthy in JavaScript, so `Boolean(\"false\")` returns `true`. Compare `str.trim().toLowerCase() === \"true\"` explicitly instead.",
    ]),
    a("Why is `String(x)` safer than `x.toString()`?", "basic", [
      "`x.toString()` throws a `TypeError` if `x` is `null` or `undefined`, whereas `String(null)` returns `\"null\"` and `String(undefined)` returns `\"undefined\"`.",
    ]),
    a("What does `JSON.stringify` do with `undefined` and `NaN`?", "basic", [
      "In objects, `undefined` properties are omitted. In arrays, `undefined` becomes `null`. `NaN` and `Infinity` always become `null`.",
    ]),
  ],
  intermediate: [
    a("How do `Number(\"\")`, `Number(null)`, and `Number(undefined)` differ?", "intermediate", [
      "`Number(\"\")` is `0`, `Number(null)` is `0`, and `Number(undefined)` is `NaN`.",
    ], code('console.log(Number(""), Number(null), Number(undefined));', "0 0 NaN")),
    a("Why does `\"10\" - 2` give `8` while `\"10\" + 2` gives `\"102\"`?", "intermediate", [
      "Arithmetic operators like `-`, `*`, and `/` always coerce operands to numbers (`10 - 2 = 8`). Binary `+` performs string concatenation if either operand is a string.",
    ]),
    a("What is the `ToPrimitive` algorithm in ECMAScript?", "intermediate", [
      "When an object must become a primitive, JS first checks for `[Symbol.toPrimitive](hint)`. If absent, for `\"string\"` hint it tries `toString()` then `valueOf()`; for `\"number\"` or `\"default\"` hint it tries `valueOf()` then `toString()`.",
    ]),
    a("Why should you always pass radix `10` to `parseInt(str, 10)`?", "intermediate", [
      "Without a radix, `parseInt(\"0x10\")` parses hexadecimal `16`, and older engines treated leading `0` as octal. Passing `10` makes base-10 parsing explicit.",
    ]),
    a("What happens if `JSON.stringify` encounters a `BigInt` or circular reference?", "intermediate", [
      "Both throw a `TypeError`. For `BigInt`, pass a replacer function to convert `bigint` values to strings.",
    ]),
  ],
  advanced: [
    a("Explain why `[] == ![]` evaluates to `true`.", "advanced", [
      "`![]` is `false`. Abstract equality (`==`) converts `false` to `0`, then converts `[]` via `ToPrimitive` (`[].toString()` = `\"\"`) and `ToNumber(\"\")` = `0`, so `0 == 0` is `true`. Strict `===` avoids this completely.",
    ]),
    a("How does `JSON.parse(text, reviver)` help when deserializing dates or BigInts?", "advanced", [
      "The second `reviver(key, value)` callback transforms parsed values bottom-up as `JSON.parse` reconstructs the object, letting you turn ISO date strings back into `Date` instances.",
    ]),
    a("When does `ToPrimitive` receive the `\"default\"` hint vs `\"number\"` vs `\"string\"`?", "advanced", [
      "`\"string\"` is passed by `String(obj)` and template literals `` `${obj}` ``. `\"number\"` is passed by `Number(obj)` and `-`/`*`/`<`. `\"default\"` is passed by binary `+` and `==`.",
    ]),
    a("Why does `Number([5])` return `5` while `Number([5, 6])` returns `NaN`?", "advanced", [
      "`Array.prototype.toString()` joins elements with commas: `[5]` becomes `\"5\"` (`Number(\"5\") === 5`), whereas `[5, 6]` becomes `\"5,6\"` (`Number(\"5,6\") === NaN`).",
    ]),
  ],
  takeaways: [
    "Know `Number(\"\") === 0`, `Number(undefined) === NaN`, `ToPrimitive` order, and JSON's omitted/null/BigInt rules.",
  ],
  next: { id: "m06-overview", connection: "Continue to Module 6 to master conditional statements and guard clauses." },
});
