// JavaScript course, Module 15, Lesson 61: The Temporal Dead Zone and block scope.
import { lesson, p, warn, code, ex } from "./_kit.js";

export default lesson({
  id: "m15-tdz",
  n: 61,
  module: 15,
  title: "The Temporal Dead Zone and block scope",
  subtitle: "let/const TDZ errors, loop let capture, module scope and class body scope",
  intro:
    "`let` and `const` ARE hoisted during the creation phase—just without initializing them! The region from the start of their enclosing block until their declaration line runs is called the **Temporal Dead Zone (TDZ)**.",
  objectives: [
    "Explain why accessing `let`/`const` in the TDZ throws `ReferenceError` (even if an outer variable has the same name!)",
    "Recognize TDZ bugs in default parameters (`function f(a = b, b = 1)`) and `typeof` checks",
    "Contrast module scope, class body scope, and block scope",
  ],
  parts: [
    {
      id: "tdz-mechanics",
      short: "What the TDZ is",
      title: "Hoisted, yet uninitialized: the Temporal Dead Zone",
      minutes: 3,
      blocks: [
        p("Because `let x` is registered at the top of its block in the creation phase, an inner `let x` shadows any outer `x` from line 1 of the block—and touching `x` before `let x = ...` executes throws `ReferenceError: Cannot access 'x' before initialization` (even with `typeof x`!):"),
        code('const x = "outer";\n{\n  try {\n    console.log(typeof x);\n  } catch (err) {\n    console.log(err.name);\n  }\n  const x = "inner";\n}', "ReferenceError", { filename: "tdz-typeof.mjs" }),
        warn("TDZ in default parameters", "`function bad(a = b, b = 1) {}` throws `ReferenceError` when `a` is omitted because `b` is still in its TDZ when `a = b` evaluates left-to-right!"),
      ],
    },
  ],
  mistakes: [
    { title: "Thinking `typeof x` is always safe", text: "`typeof` is safe on *undeclared* variables, NOT on a `let`/`const` currently in its TDZ!" },
  ],
  exercises: [
    ex(
      "predict-tdz-shadow", "predict", "Inner const shadows outer even in TDZ",
      "Decide what this script prints before running it.",
      'let x = 10;\nfunction test() {\n  try {\n    return x;\n  } catch (e) {\n    return e.name;\n  }\n  let x = 20;\n}\nconsole.log(test());',
      "ReferenceError",
      ["`let x = 20` is hoisted inside `test`, putting `x` in the TDZ at `return x;`."],
      'let x = 10;\nfunction test() {\n  try {\n    return x;\n  } catch (e) {\n    return e.name;\n  }\n  let x = 20;\n}\nconsole.log(test());',
      "Even though `let x = 20` is below `return x`, it still claims `x` for the entire `test` scope.",
    ),
    ex(
      "predict-param-tdz", "predict", "Default parameter TDZ",
      "What happens when `f()` is called with `a = b`?",
      'function f(a = b, b = 2) {\n  return a + b;\n}\ntry {\n  console.log(f());\n} catch (e) {\n  console.log(e.name);\n}',
      "ReferenceError",
      ["Parameters evaluate left-to-right, so `b` is in the TDZ while `a = b` runs."],
      'function f(a = b, b = 2) {\n  return a + b;\n}\ntry {\n  console.log(f());\n} catch (e) {\n  console.log(e.name);\n}',
      "Always order default parameters so later defaults only reference earlier parameters (`a = 2, b = a`).",
    ),
    ex(
      "fix-tdz-order", "fix", "Move declaration above first read",
      "`greet()` crashes with `ReferenceError` because `prefix` is in the TDZ. Move `const prefix = \"Hi\";` before `greet()`.",
      'function greet() { return `${prefix}!`; }\nconsole.log(greet());\nconst prefix = "Hi";',
      "Hi!",
      ["Declare `const prefix = \"Hi\";` before calling `greet()`."],
      'const prefix = "Hi";\nfunction greet() { return `${prefix}!`; }\nconsole.log(greet());',
      "`greet()` reads `prefix` when called, so `prefix` must be initialized before `greet()` runs.",
      { verify: false, reason: "Starter code throws ReferenceError on purpose." },
    ),
    ex(
      "complete-param-order", "complete", "Fix default parameter order",
      "Replace `___` so `rectArea(5)` defaults `h` to `w` (`25`).",
      'function rectArea(w, h = ___) {\n  return w * h;\n}\nconsole.log(rectArea(5), rectArea(5, 2));',
      "25 10",
      ["Use `w` (already initialized on the left)."],
      'function rectArea(w, h = w) {\n  return w * h;\n}\nconsole.log(rectArea(5), rectArea(5, 2));',
      "Left-to-right parameter evaluation means `w` is ready when `h = w` runs.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-block-isolated", "build", "Block-scoped temporary state",
      "Write `sumPairs(pairs)` that uses a block-scoped `const` inside `for (const [a, b] of pairs)` to return an array of `a + b` sums.",
      'function sumPairs(pairs) {\n  return [];\n}\n\nconsole.log(sumPairs([[1, 2], [3, 4]]).join(","));',
      "3,7",
      ["Loop `for (const [a, b] of pairs)` and push `a + b`."],
      'function sumPairs(pairs) {\n  const out = [];\n  for (const [a, b] of pairs) {\n    const total = a + b;\n    out.push(total);\n  }\n  return out;\n}\n\nconsole.log(sumPairs([[1, 2], [3, 4]]).join(","));',
      "Each loop pass gets a fresh `total` binding scoped to that iteration block.",
      {
        starter: 'export function sumPairs(pairs) {\n  return [];\n}',
        packCode: 'export function sumPairs(pairs) {\n  const out = [];\n  for (const [a, b] of pairs) {\n    const total = a + b;\n    out.push(total);\n  }\n  return out;\n}',
        tests: 'assert.deepEqual(ex.sumPairs([[1, 2], [3, 4]]), [3, 7]);',
      },
    ),
    ex(
      "challenge-tdz-safe", "challenge", "Capture outer value before shadowing",
      "Write `doubleOuter(n)` that takes `n`, creates an inner block where `const doubled = n * 2;` is returned, while keeping `n` unchanged outside.",
      'function doubleOuter(n) {\n  return n;\n}\n\nconsole.log(doubleOuter(7));',
      "14",
      ["Inside a `{ const doubled = n * 2; return doubled; }` block, return `doubled`."],
      'function doubleOuter(n) {\n  {\n    const doubled = n * 2;\n    return doubled;\n  }\n}\n\nconsole.log(doubleOuter(7));',
      "Block scope cleanly isolates temporary calculations.",
      {
        starter: 'export function doubleOuter(n) {\n  return n;\n}',
        packCode: 'export function doubleOuter(n) {\n  {\n    const doubled = n * 2;\n    return doubled;\n  }\n}',
        tests: 'assert.equal(ex.doubleOuter(7), 14);\nassert.equal(ex.doubleOuter(0), 0);',
      },
    ),
  ],
  takeaways: [
    "`let` and `const` are hoisted without initialization; reading them before their declaration throws `ReferenceError` (TDZ).",
    "Order declarations and default parameters so variables are initialized before they are read.",
  ],
  next: { id: "m15-eval-and-with", connection: "Next, see why with is forbidden in strict mode and why eval hurts security and performance." },
  references: [
    { title: "MDN: Temporal dead zone (TDZ)", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz", note: "How TDZ works for let, const, and class." },
  ],
});
