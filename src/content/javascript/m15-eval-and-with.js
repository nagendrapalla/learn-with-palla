// JavaScript course, Module 15, Lesson 62: eval, with and dynamic scope hazards.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m15-eval-and-with",
  n: 62,
  module: 15,
  title: "eval, with and dynamic scope hazards",
  subtitle: "Why with is forbidden, eval scope and performance penalties, safer alternatives",
  intro:
    "JavaScript's lexical scope allows engines like V8 to resolve variable locations at compile time. Two legacy constructs—`with` and direct `eval()`—break that guarantee, which is why `with` is banned in strict mode and `eval` should almost never be used.",
  objectives: [
    "Explain why `with (obj)` is a `SyntaxError` in strict mode and ES modules",
    "Contrast direct `eval(...)` (can see local scope) vs indirect `(0, eval)(...)` (runs in global scope)",
    "Replace `eval` with `JSON.parse`, `Map` dispatch, or destructuring",
  ],
  parts: [
    {
      id: "with-eval",
      short: "with & eval",
      title: "Why with is banned and eval is hazardous",
      minutes: 3,
      blocks: [
        p("`with (obj) { x = 1; }` injects `obj`'s properties into the scope chain at runtime, making it impossible to know statically whether `x` is a local variable or `obj.x`—so strict mode forbids `with` completely."),
        p("Direct `eval(\"...\")` can read and mutate local scope (in non-strict mode, even inject variables!), forcing V8 to skip scope optimisations—AND opening huge **XSS / code-injection** holes if any user string reaches `eval` or `new Function`."),
        code('const ops = new Map([["add", (a, b) => a + b], ["mul", (a, b) => a * b]]);\nconsole.log(ops.get("add")(4, 5));', "9", { filename: "safe-dispatch.mjs" }),
        warn("Never pass user input to eval() or new Function()", "Use `JSON.parse` for data and a `Map` of functions for dynamic dispatch."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `eval(expr)` to parse JSON or math expressions", text: "Use `JSON.parse` for data or write a small safe expression evaluator." },
  ],
  exercises: [
    ex(
      "predict-indirect-eval", "predict", "Indirect eval uses global scope",
      "Decide what `(0, eval)(\"1 + 2\")` prints.",
      'const x = 100;\nconsole.log((0, eval)("1 + 2"));',
      "3",
      ["Indirect `(0, eval)(code)` evaluates in global scope and cannot see local `x`."],
      'const x = 100;\nconsole.log((0, eval)("1 + 2"));',
      "Indirect eval runs in global scope rather than capturing local variables.",
    ),
    ex(
      "predict-json-over-eval", "predict", "JSON.parse instead of eval",
      "What does `JSON.parse('{\"a\":10}')` return safely?",
      'const data = JSON.parse(\'{"a":10}\');\nconsole.log(data.a * 2);',
      "20",
      ["`JSON.parse` parses data without executing any JavaScript code."],
      'const data = JSON.parse(\'{"a":10}\');\nconsole.log(data.a * 2);',
      "`JSON.parse` is both faster and immune to code execution.",
    ),
    ex(
      "fix-replace-eval-prop", "fix", "Replace eval property access with bracket notation",
      "Replace `eval(\"user.\" + field)` with safe bracket access `user[field]`.",
      'const user = { name: "Asha" };\nconst field = "name";\nconsole.log(eval("user." + field));',
      "Asha",
      ["Write `user[field]`."],
      'const user = { name: "Asha" };\nconst field = "name";\nconsole.log(user[field]);',
      "Bracket notation `user[field]` reads dynamic keys safely in O(1) without `eval`.",
    ),
    ex(
      "complete-safe-dispatch", "complete", "Safe Map dispatch instead of eval",
      "Replace `___` so `runOp(\"sub\", 10, 3)` returns `7` without `eval`.",
      'const OPS = new Map([["add", (a, b) => a + b], ["sub", (a, b) => a - b]]);\nfunction runOp(name, a, b) {\n  return OPS.___(name)?.(a, b);\n}\nconsole.log(runOp("sub", 10, 3));',
      "7",
      ["Call `OPS.get(name)`."],
      'const OPS = new Map([["add", (a, b) => a + b], ["sub", (a, b) => a - b]]);\nfunction runOp(name, a, b) {\n  return OPS.get(name)?.(a, b);\n}\nconsole.log(runOp("sub", 10, 3));',
      "A `Map` allowlist guarantees only approved operations can run.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-safe-calc", "build", "Build an allowlisted operator evaluator",
      "Write `evalBinary(op, a, b)` supporting `\"+\"`, `\"-\"`, `\"*\"`, `\"/\"` via a `Map`, throwing `Error(\"Unsupported operator\")` for anything else.",
      'function evalBinary(op, a, b) {\n  return 0;\n}\n\nconsole.log(evalBinary("*", 6, 7));',
      "42",
      ["Look up `op` in a `Map` of functions; if missing, throw `new Error(\"Unsupported operator\")`."],
      'const OPS = new Map([\n  ["+", (a, b) => a + b],\n  ["-", (a, b) => a - b],\n  ["*", (a, b) => a * b],\n  ["/", (a, b) => a / b],\n]);\nfunction evalBinary(op, a, b) {\n  const fn = OPS.get(op);\n  if (!fn) throw new Error("Unsupported operator");\n  return fn(a, b);\n}\n\nconsole.log(evalBinary("*", 6, 7));',
      "Allowlisting operators via `Map` completely replaces `eval`.",
      {
        starter: 'export function evalBinary(op, a, b) {\n  return 0;\n}',
        packCode: 'const OPS = new Map([\n  ["+", (a, b) => a + b],\n  ["-", (a, b) => a - b],\n  ["*", (a, b) => a * b],\n  ["/", (a, b) => a / b],\n]);\nexport function evalBinary(op, a, b) {\n  const fn = OPS.get(op);\n  if (!fn) throw new Error("Unsupported operator");\n  return fn(a, b);\n}',
        tests: 'assert.equal(ex.evalBinary("*", 6, 7), 42);\nassert.throws(() => ex.evalBinary("process.exit()", 1, 2), Error);',
      },
    ),
    ex(
      "challenge-safe-template", "challenge", "Interpolate placeholders without eval",
      "Write `fillTemplate(tpl, vars)` that replaces `{{key}}` tokens in `tpl` using `Object.hasOwn(vars, key) ? String(vars[key]) : \"\"`.",
      'function fillTemplate(tpl, vars) {\n  return tpl;\n}\n\nconsole.log(fillTemplate("Hi {{name}}, score={{score}}", { name: "Asha", score: 95 }));',
      "Hi Asha, score=95",
      ["Use `tpl.replaceAll(/\\{\\{(\\w+)\\}\\}/g, (_, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : \"\"))`."],
      'function fillTemplate(tpl, vars) {\n  return tpl.replaceAll(/\\{\\{(\\w+)\\}\\}/g, (_, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : ""));\n}\n\nconsole.log(fillTemplate("Hi {{name}}, score={{score}}", { name: "Asha", score: 95 }));',
      "Regex + `Object.hasOwn` safely substitutes template placeholders without `eval`.",
      {
        starter: 'export function fillTemplate(tpl, vars) {\n  return tpl;\n}',
        packCode: 'export function fillTemplate(tpl, vars) {\n  return tpl.replaceAll(/\\{\\{(\\w+)\\}\\}/g, (_, k) => (Object.hasOwn(vars, k) ? String(vars[k]) : ""));\n}',
        tests: 'assert.equal(ex.fillTemplate("Hi {{name}}", { name: "Asha" }), "Hi Asha");\nassert.equal(ex.fillTemplate("{{missing}}", {}), "");',
      },
    ),
  ],
  takeaways: [
    "`with` is banned in strict mode/ES modules because it breaks static scope analysis.",
    "Avoid `eval` and `new Function`; use `JSON.parse`, bracket access, and `Map` allowlists instead.",
  ],
  next: { id: "m15-review", connection: "Review Module 15 with the ScopeDetective mini project and 15-question quiz." },
  references: [
    { title: "MDN: eval()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval", note: "Direct vs indirect eval and security risks." },
  ],
});
