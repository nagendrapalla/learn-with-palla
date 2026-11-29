import { overview } from "./_kit.js";

export default overview({
  id: "m41-overview",
  module: 41,
  title: "Module 41: Metaprogramming — Proxy, Reflect and Symbols",
  subtitle: "Well-known Symbols, Reflect API, Proxy traps, revocable Proxies and reactive/validation patterns.",
  intro:
    "Metaprogramming lets JavaScript intercept and customize fundamental language operations—property lookup, assignment, `in`, `delete`, function calls, `new`, and coercion—using Well-known Symbols, `Reflect`, and `Proxy`.",
  fits:
    "Builds on Module 34 (Prototypes & Descriptors) and Module 40 (Spec Reading) and powers reactive state libraries (Vue 3, MobX) and test mocks.",
  objectives: [
    "Customize object conversion, `instanceof`, `toString`, and spread behavior with Well-known Symbols",
    "Use `Reflect` methods (`get`, `set`, `apply`, `construct`, `ownKeys`) and pass `receiver` properly",
    "Intercept operations with `Proxy` traps and tear down access with `Proxy.revocable`",
    "Build validation, observable/reactive, and negative-index Proxies while respecting invariants",
  ],
  ids: [
    "m41-well-known-symbols",
    "m41-reflect",
    "m41-proxy-traps",
    "m41-proxy-patterns",
    "m41-review",
    "m41-interview",
  ],
  notes: {
    "m41-well-known-symbols": "toPrimitive, hasInstance, toStringTag, isConcatSpreadable and iterator hooks.",
    "m41-reflect": "Reflect.get/set with receiver, Reflect.apply, construct and ownKeys.",
    "m41-proxy-traps": "get, set, has, deleteProperty, apply, construct, Proxy invariants and revocable.",
    "m41-proxy-patterns": "Validation, reactive stores, negative array indexing and Proxy overhead.",
    "m41-review": "ReactiveStore mini project, real-world Vue/Immer Proxy case and 15-question quiz.",
    "m41-interview": "Interview Q&A on Well-known Symbols, Reflect receiver and Proxy traps.",
  },
  aside: [
    "Always pair Proxy with Reflect",
    "Forwarding traps via `Reflect.get(target, prop, receiver)` instead of `target[prop]` preserves `this` inside getters on prototypes.",
  ],
  takeaways: [
    "Well-known Symbols hook into built-in operators (`+`, `instanceof`, `Object.prototype.toString`).",
    "Every Proxy trap has a matching Reflect method with the exact same signature.",
    "Proxy traps must obey target invariants (e.g. non-configurable/non-writable properties).",
  ],
  next: {
    id: "m41-well-known-symbols",
    title: "Well-known Symbols and custom overrides",
    why: "Start by hooking into JavaScript's built-in operators with Well-known Symbols.",
  },
});
