import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m31-execution-context",
  n: 122,
  module: 31,
  title: "Execution contexts, lexical environments and scope",
  subtitle: "Global/function/eval contexts, environment records, [[Environment]] and closures in V8.",
  intro:
    "In Module 15 you learned lexical scope intuitively. Inside the ECMAScript specification and V8, that scope model is implemented via Execution Contexts, Environment Records, and the hidden [[Environment]] slot on every function object.",
  objectives: [
    "Describe the components of an Execution Context (LexicalEnvironment, VariableEnvironment, ThisBinding)",
    "Distinguish Declarative, Object, Function, and Global Environment Records",
    "Explain how [[Environment]] and V8 Context objects implement closures",
  ],
  parts: [
    part(
      "01",
      "Execution Contexts and Environment Records",
      3,
      p(
        "Every time JavaScript enters global code, a module, or a function call, the engine pushes an **Execution Context** onto the execution context stack. Each context holds:\n- **LexicalEnvironment**: resolves `let`, `const`, `class`, and block scopes.\n- **VariableEnvironment**: holds `var` and function declarations.\n- **ThisBinding**: the `this` value for this execution."
      ),
      p(
        "Each Environment Record stores identifier bindings plus an `[[OuterEnv]]` pointer to its enclosing lexical parent—forming the runtime **scope chain**."
      )
    ),
    part(
      "02",
      "[[Environment]] and how V8 stores closures",
      3,
      p(
        "When a function is **created**, it saves a reference to its current LexicalEnvironment in a hidden internal slot `[[Environment]]`. When that function is later **called**, its new Execution Context sets `[[OuterEnv]]` to the function's saved `[[Environment]]`."
      ),
      code(
        `function makeCounter(start = 0) {
  let count = start; // V8 places 'count' in a heap Context object because inner fn captures it
  const unusedBig = "not captured"; // stays stack/register-only, not retained by closure!
  return () => ++count;
}

const c = makeCounter(10);
console.log(c(), c());`,
        `11 12`
      ),
      note(
        "V8's scope analysis optimization",
        "V8's parser determines which local variables are actually referenced by inner functions. Only captured variables are promoted into a heap-allocated Context object; uncaptured locals stay on the stack and are freed immediately when the outer function returns."
      )
    ),
  ],
  mistakes: [
    {
      title: "Thinking closures capture variables dynamically from the caller's stack",
      body: "[[Environment]] is captured at function CREATION time (lexical scope), not at call time.",
    },
    {
      title: "Assuming every local variable in an outer function leaks if one inner function exists",
      body: "Modern engines only allocate captured variables in the closure Context—unless `eval()` appears in the scope, which forces the engine to retain everything.",
    },
  ],
  exercises: [
    ex(
      "m31-e3",
      "code",
      "Isolated lexical environments",
      "Write `createMultipliers(factors)` that maps an array of numbers to functions `[f0, f1, ...]`, where each `fi(n)` multiplies `n` by `factors[i]` using its own block-scoped binding.",
      `function createMultipliers(factors) {
  // return array of (n) => n * factor
}`,
      `[ 20, 30, 50 ]`,
      [
        "Use `factors.map((factor) => (n) => n * factor)` (or a `for (const factor of factors)` loop).",
      ],
      `export function createMultipliers(factors) {
  return factors.map((factor) => (n) => n * factor);
}

const fns = createMultipliers([2, 3, 5]);
console.log(fns.map((fn) => fn(10)));`,
      "Each callback invocation creates a fresh LexicalEnvironment holding its own `factor` binding in [[Environment]].",
      {
        starter: `export function createMultipliers(factors) {
  // TODO
}`,
        packCode: `export function createMultipliers(factors) {
  return factors.map((factor) => (n) => n * factor);
}`,
        tests: `const fns = ex.createMultipliers([2, 4, 10]);
assert.deepEqual(fns.map((f) => f(3)), [6, 12, 30]);`,
      }
    ),
  ],
  takeaways: [
    "Execution Contexts track LexicalEnvironment, VariableEnvironment, and ThisBinding.",
    "Functions capture their birth LexicalEnvironment in [[Environment]].",
    "V8 promotes only captured variables into heap Context objects (unless eval disables static analysis).",
  ],
  next: {
    id: "m31-realms-and-other-engines",
    title: "Realms, OSR and other engines",
    why: "Next, explore Realms (why instanceof breaks across iframes), On-Stack Replacement, and SpiderMonkey/JSC.",
  },
});
