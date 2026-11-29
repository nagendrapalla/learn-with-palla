import { interview, a } from "./_kit.js";

export default interview({
  id: "m41-interview",
  module: 41,
  title: "Module 41 interview questions",
  about: "well-known Symbols, Reflect and Proxy traps",
  basic: [
    a(
      "What is a Proxy in JavaScript, and what are common use cases?",
      "basic",
      "`new Proxy(target, handler)` wraps an object/function to intercept fundamental operations (`get`, `set`, `has`, `deleteProperty`, `apply`, `construct`). Common uses include schema validation, reactive state tracking (Vue 3), copy-on-write drafts (Immer), and revocable capabilities."
    ),
    a(
      "What is `Symbol.toPrimitive`?",
      "basic",
      "A well-known Symbol method `[Symbol.toPrimitive](hint)` that controls how an object converts to a primitive when used with operators (`'number'`, `'string'`, or `'default'`)."
    ),
  ],
  intermediate: [
    a(
      "Why do Proxy handlers almost always forward operations using `Reflect` (with `receiver`)?",
      "intermediate",
      "Every Proxy trap has a 1-to-1 matching `Reflect` method. Forwarding `Reflect.get(target, prop, receiver)` ensures that if `target[prop]` is an inherited getter, `this` inside that getter binds to `receiver` (the Proxy or child object) rather than the raw `target`."
    ),
    a(
      "What happens when you proxy a `Map` or `Date` and call `proxy.get('k')`?",
      "intermediate",
      "It throws `TypeError` because native methods like `Map.prototype.get` check internal slots (`[[MapData]]`) on `this`, and the Proxy wrapper doesn't have them. In the `get` trap, bind returned functions to `target` (`value.bind(target)`)."
    ),
  ],
  advanced: [
    a(
      "What are Proxy invariants?",
      "advanced",
      "Rules enforced by the JS engine so a Proxy cannot lie about fixed target guarantees—for example, if `target.x` is non-configurable and non-writable, a `get` trap must return `target.x` itself, and `ownKeys` must still include all non-configurable own keys."
    ),
  ],
  takeaways: [
    "Always explain the `receiver` argument in `Reflect.get` / `Reflect.set`.",
    "Know why native `Map`/`Set`/`Date` fail behind naive Proxies (internal slots).",
    "Mention Proxy invariants and `Proxy.revocable()`.",
  ],
  next: {
    id: "m42-overview",
    title: "Module 42: JavaScript Design Patterns and Architecture",
    why: "Next, apply classic Creational, Structural, Behavioural, and Plugin patterns idiomatically in JS.",
  },
});
