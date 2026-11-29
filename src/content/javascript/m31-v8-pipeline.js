import {
  lesson,
  p,
  note,
  warn,
  analogy,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m31-v8-pipeline",
  n: 120,
  module: 31,
  packTitle: "Module 31 practice pack",
  title: "V8 parsing, Ignition bytecode and TurboFan JIT",
  subtitle: "AST generation, bytecode compilation, optimistic JIT and deoptimisation triggers.",
  intro:
    "When V8 loads a JavaScript file, it balances startup speed against peak throughput using a tiered compilation pipeline: lazy parsing, Ignition bytecode interpretation, mid-tier Maglev, and top-tier TurboFan speculative JIT.",
  introExtra: [
    analogy(
      "Ignition is like reading sheet music immediately at sight; TurboFan is memorizing a song you play a thousand times so your fingers move automatically—until a surprise wrong note forces you back to reading the sheet (deoptimisation)."
    ),
    pack("m31", "Engine Internals", "Shape stability, polymorphic vs monomorphic benchmarks and execution context exercises."),
  ],
  objectives: [
    "Trace V8's pipeline from source text to AST, Ignition bytecode, and TurboFan machine code",
    "Understand why engines lazy-parse inner functions until first called",
    "Recognize what triggers speculative optimisation and deoptimisation (bailout)",
  ],
  parts: [
    part(
      "01",
      "From source to bytecode to JIT",
      3,
      p(
        "1. **Scanner & Parser**: tokenizes UTF-16 source into an **Abstract Syntax Tree (AST)**. Functions not called immediately are *pre-parsed* (lazy parsed) just enough to check syntax and capture outer closure bindings.\n2. **Ignition**: compiles the AST into compact **bytecode** and executes it while collecting type feedback (what types each variable and property access actually sees).\n3. **Maglev & TurboFan**: once a function becomes *hot* (called often or loops many times), V8's optimizing compilers use that type feedback to emit specialized machine code."
      ),
      code(
        `function add(a, b) {
  return a + b;
}

// Hot with numbers -> TurboFan specializes for fast integer/float addition
let sum = 0;
for (let i = 0; i < 10_000; i++) {
  sum = add(sum, i);
}
console.log(sum);`,
        `49995000`
      )
    ),
    part(
      "02",
      "Speculative optimisation and deoptimisation",
      3,
      p(
        "Because JavaScript has no static type annotations, TurboFan **speculates** based on Ignition's feedback—for example, assuming `a` and `b` in `add(a, b)` are always small integers (Smis). Before running the fast path, it emits a tiny **type guard**. If you later call `add('x', 'y')`, the guard fails and V8 performs **deoptimisation (bailout)** back to Ignition bytecode."
      ),
      code(
        `function multiply(a, b) {
  return a * b;
}

for (let i = 0; i < 1000; i++) multiply(i, 2);
// Passing a different type later forces a guard failure / deopt in optimized code
console.log(multiply(3, 4), multiply("3", "4"));`,
        `12 12`
      ),
      warn(
        "Avoid mixing types at hot call sites",
        "Passing numbers 99% of the time and strings or undefined occasionally to a hot math function forces repeated deoptimisations."
      ),
      note(
        "Deopt is safe, not a crash",
        "Deoptimisation never changes program semantics—it simply discards the specialized machine code and resumes cleanly at the matching Ignition bytecode offset."
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling JavaScript 'purely interpreted'",
      body: "All major JS engines (V8, SpiderMonkey, JSC) use multi-tier JIT compilers that emit native machine code for hot functions.",
    },
    {
      title: "Assuming microbenchmarks of 5 iterations measure JIT performance",
      body: "Cold runs only exercise Ignition bytecode; warm up functions before benchmarking so JIT tiers actually engage.",
    },
  ],
  exercises: [
    ex(
      "m31-e1",
      "code",
      "Type-consistent hot helper",
      "Write `sumNumbers(arr)` that sums an array of numbers safely without mixing string concatenation or `undefined` arithmetic in the inner loop (coercing or skipping non-finite values cleanly).",
      `function sumNumbers(arr) {
  // sum finite numbers cleanly
}`,
      `15`,
      [
        "Initialize `let total = 0`.",
        "Check `typeof x === 'number' && Number.isFinite(x)` before adding `total += x`.",
      ],
      `export function sumNumbers(arr) {
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    const val = arr[i];
    if (typeof val === "number" && Number.isFinite(val)) {
      total += val;
    }
  }
  return total;
}

console.log(sumNumbers([1, 2, "bad", 5, NaN, 7]));`,
      "Keeping total strictly numeric inside the hot loop avoids accidental string concatenation or NaN poisoning.",
      {
        starter: `export function sumNumbers(arr) {
  // TODO
}`,
        packCode: `export function sumNumbers(arr) {
  let total = 0;
  for (let i = 0; i < arr.length; i++) {
    const val = arr[i];
    if (typeof val === "number" && Number.isFinite(val)) {
      total += val;
    }
  }
  return total;
}`,
        tests: `assert.equal(ex.sumNumbers([1, 2, "x", 3, Infinity, NaN]), 6);
assert.equal(ex.sumNumbers([]), 0);`,
      }
    ),
  ],
  takeaways: [
    "V8 uses Parser -> Ignition bytecode -> Maglev/TurboFan JIT tiers.",
    "Lazy parsing defers full compilation of functions until they are invoked.",
    "Type guards trigger safe deoptimisation back to Ignition when assumptions break.",
  ],
  next: {
    id: "m31-hidden-classes",
    title: "Hidden classes, inline caches and shape stability",
    why: "Next, see how V8 turns dynamic JS objects into fast fixed-offset structs.",
  },
});
