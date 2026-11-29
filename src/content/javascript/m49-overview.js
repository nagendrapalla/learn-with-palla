import { overview } from "./_kit.js";

export default overview({
  id: "m49-overview",
  module: 49,
  title: "Module 49: ECMAScript 2021–2022",
  subtitle: "Logical assignment, replaceAll, WeakRef, class private fields, at(), Object.hasOwn and top-level await.",
  intro:
    "ES2021 added logical assignment operators (`&&=`, `||=`, `??=`), `String.prototype.replaceAll`, `Promise.any`, and `WeakRef`/`FinalizationRegistry`. ES2022 completed JavaScript's modern class system (`#private` fields/methods, static blocks, `#x in obj`), plus `.at()`, `Object.hasOwn()`, `Error.cause`, and top-level `await`.",
  fits:
    "Continues the annual ECMAScript timeline from ES2020 into 2021–2022, where classes gained true runtime privacy and error/collection ergonomics got sharper.",
  objectives: [
    "Use `&&=`, `||=`, `??=`, `String.prototype.replaceAll`, `Promise.any`, and `WeakRef`",
    "Write ES2022 classes with `#private` fields, private methods, `static {}` blocks, and `#field in obj` brand checks",
    "Apply `.at()`, `Object.hasOwn()`, `Error(..., { cause })`, top-level `await`, and regex `/d` indices",
  ],
  ids: [
    "m49-es2021",
    "m49-es2022-class",
    "m49-es2022-other",
    "m49-review",
    "m49-interview",
  ],
  notes: {
    "m49-es2021": "&&=, ||=, ??=, String.replaceAll, WeakRef, FinalizationRegistry and AggregateError.",
    "m49-es2022-class": "#field syntax, private methods, static blocks and #field in obj check.",
    "m49-es2022-other": "at(), hasOwn, .cause on Error, TLA in modules and regex indices flag.",
    "m49-review": "Recap, CodeUpgrade mini project, real-world case and 15-question quiz.",
    "m49-interview": "Q&A on private fields, logical assignment, WeakRef and ES2022 highlights.",
  },
  aside: [
    "Short-circuiting assignment",
    "`a ??= b` does NOT assign if `a` is already non-nullish — avoiding unnecessary setter calls or property writes.",
  ],
  takeaways: [
    "Logical assignment (`??=`, `||=`, `&&=`) short-circuits writes, unlike `a = a ?? b`.",
    "ES2022 `#private` fields are enforced at runtime by the engine — not just at compile time.",
    "`Object.hasOwn(obj, key)` and `arr.at(-1)` replace error-prone legacy idioms.",
  ],
  next: {
    id: "m49-es2021",
    title: "ES2021: logical assignment, replaceAll, WeakRef and Promise.any",
    why: "Start with ES2021's assignment operators, `replaceAll`, `Promise.any`, and weak references.",
  },
});
