// JavaScript course, Module 17 review.
import { review, q, qs } from "./_kit.js";

export default review({
  id: "m17-review",
  module: 17,
  title: "Module 17 review: binding detective",
  intro:
    "Review the four `this` binding rules (`new`, explicit, implicit, default), `call()`/`apply()`/`bind()`, and lexical `this` in arrow functions.",
  objectives: [
    "Predict `this` for any function call site",
    "Use `call`, `apply`, and `bind` accurately",
    "Choose arrow functions for inner callbacks and method shorthand for object methods",
  ],
  ids: [
    "m17-binding-rules",
    "m17-call-apply-bind",
    "m17-arrow-and-class",
  ],
  notes: [
    "new > explicit > implicit > default binding precedence.",
    "call (comma args), apply (array args), bind (hard-bound new function).",
    "Arrow lexical this, class arrow fields and detached callback fixes.",
  ],
  project: {
    short: "BindingDetective test harness",
    block: {
      title: "BindingDetective",
      goal: "Write `inspectThis()` returning `this?.tag ?? \"none\"` and verify all four binding rules (default, implicit, `call`, `bind`, and `new`) in one script.",
      requirements: [
        "Demonstrate default (`\"none\"`), implicit (`\"implicit\"`), and `call` (`\"explicit\"`)",
        "Demonstrate `new` overriding `bind`",
      ],
      steps: [
        "Define `function inspectThis() { return this?.tag ?? \"none\"; }`.",
        "Call it directly, as `obj.inspectThis()`, via `.call()`, and via `bind()`.",
      ],
      starter: 'function inspectThis() { return this?.tag ?? "none"; }\nconsole.log(inspectThis());',
      stretch: [
        "Add an arrow function comparison showing `arrow.call({ tag: \"x\" })` still uses lexical `this`.",
      ],
      solution: {
        code: 'function inspectThis() { return this?.tag ?? "none"; }\nconst obj = { tag: "implicit", inspectThis };\nconst bound = inspectThis.bind({ tag: "bound" });\nconsole.log(inspectThis(), obj.inspectThis(), inspectThis.call({ tag: "call" }), bound());',
        output: "none implicit call bound",
        explanation: "Every call-site rule produces its exact expected `this`.",
      },
    },
  },
  real: {
    lead: "Detached method `this` loss is one of the most frequent bugs in DOM event listeners and class-based components.",
    helps: [
      "`btn.addEventListener(\"click\", widget.handleClick)` sets `this` to `btn` unless `handleClick` is bound or an arrow class field!",
      "Using arrow callbacks inside methods keeps `this` pointing at the instance.",
    ],
    title: "Why `element.addEventListener(\"click\", obj.onClick)` breaks `this`",
    text: "When you pass `obj.onClick` directly to `addEventListener`, the browser invokes the function with `this` set to the DOM `element`, not `obj`! Binding it (`obj.onClick.bind(obj)`), wrapping in `() => obj.onClick()`, or making `onClick = () => ...` a class field prevents the bug.",
    takeaway: "Always check how a method will be called when passing it as a callback.",
    tryIt: [
      "Destructure a method from an object in Node.js and fix it with `.bind(obj)`.",
    ],
  },
  quiz: [
    q("basic", "In strict mode / ES modules, what is `this` inside a plain function call `fn()`?", ["globalThis", "window", "undefined", "null"], 2, "Default binding in strict mode sets `this` to `undefined`."),
    q("basic", "Which binding rule has the HIGHEST precedence?", ["Implicit (obj.fn())", "Explicit (fn.call/bind)", "new (new Fn())", "Default (fn())"], 2, "Precedence order: `new` > explicit > implicit > default."),
    q("basic", "How do `fn.call(obj, a, b)` and `fn.apply(obj, [a, b])` differ?", ["call is async", "`call` takes comma-separated arguments; `apply` takes an array of arguments", "apply binds permanently", "No difference"], 1, "`call` = comma args, `apply` = array args."),
    q("basic", "What does `fn.bind(obj)` return?", ["The return value of fn()", "A new function with `this` permanently bound to `obj`", "undefined", "obj"], 1, "`bind` creates a new bound function without calling `fn` yet."),
    q("basic", "How do arrow functions determine `this`?", ["From the call site", "Lexically from the enclosing scope where the arrow was defined", "Always undefined", "Always globalThis"], 1, "Arrow functions have no own `this`; they capture it from the outer lexical scope."),
    q("intermediate", "What happens when you run `const g = user.greet; g();`?", ["this is user", "this falls back to default binding (`undefined` in strict mode)", "Throws SyntaxError", "this is g"], 1, "Detaching the method removes `user` from the call site."),
    q("intermediate", "What does `fn.bind(a).bind(b)()` use as `this`?", ["b", "a (the first bind wins)", "undefined", "globalThis"], 1, "Once hard-bound to `a`, subsequent `.bind(b)` or `.call(b)` calls cannot change `this`."),
    q("intermediate", "What happens when you call `arrowFn.call(customObj)`?", ["this is customObj", "Arrow functions ignore `call`'s `thisArg` and keep their lexical `this`", "Throws TypeError", "this is null"], 1, "`call`/`apply`/`bind` cannot rebind an arrow function's `this`."),
    q("intermediate", "Why does `const obj = { x: 1, getX: () => this.x };` fail in ES modules?", ["Arrow syntax is invalid in objects", "`this` in the arrow is the outer module's `this` (`undefined`), not `obj`", "x is private", "getX is not enumerable"], 1, "Use method shorthand `getX() { return this.x; }` instead."),
    q("intermediate", "In `a.b.fn()`, what is `this` inside `fn` (assuming `fn` is a regular function)?", ["a", "a.b (the immediate receiver before `.fn()`)", "undefined", "globalThis"], 1, "Implicit binding uses only the immediate object to the left of the dot."),
    q("advanced", "Can `new` override `fn.bind(obj)`?", ["No", "Yes — `new BoundFn()` creates a new instance as `this` instead of `obj`", "Only in sloppy mode", "Throws TypeError"], 1, "`new` binding has higher precedence than `bind`."),
    q("advanced", "Why does `class C { handle = () => this.id; }` work when `handle` is destructured?", ["Class methods are auto-bound", "Arrow class fields run inside the constructor where `this` is the new instance", "handle is static", "JS auto-binds all fields"], 1, "Each instance gets an arrow closure capturing that instance's `this`."),
    qs("You pass `setTimeout(user.greet, 10)` where `greet()` reads `this.name`.", "What is `this` when `greet` runs?", ["user", "undefined (in strict mode) or globalThis (in sloppy mode)", "setTimeout", "null"], 1, "`setTimeout` receives a detached function reference and calls it without `user.`."),
    qs("You write `const add5 = ((a, b) => a + b).bind(null, 5);` and call `add5(3)`.", "What does it return?", ["NaN", "8 (bind still partially applies arguments even on arrow functions)", "Throws TypeError", "5"], 1, "Even though `bind` cannot change an arrow's `this`, it STILL partially applies preset arguments (`5`)!"),
    q("advanced", "What is the trade-off of arrow class fields (`fn = () => {}`) vs prototype methods (`fn() {}`)?", ["Arrow fields cannot be called", "Arrow fields allocate a new function object per instance instead of sharing one method on `Class.prototype`", "Arrow fields don't work with private fields", "Prototype methods can't use `this`"], 1, "Use prototype methods by default and arrow fields/bound methods only for callbacks that will be detached."),
  ],
  takeaways: [
    "Remember: `new` > explicit > implicit > default, and arrow functions always use lexical `this`.",
  ],
  next: { id: "m17-interview", connection: "Practise explaining all this rules out loud in the Module 17 interview Q&A." },
});
