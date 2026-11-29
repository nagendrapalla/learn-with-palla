import { interview, a } from "./_kit.js";

export default interview({
  id: "m33-interview",
  module: 33,
  title: "Module 33 interview questions",
  about: "closure deoptimisation, WeakRef patterns and async closure safety",
  basic: [
    a(
      "Why can't you use a string as a key in WeakMap?",
      "basic",
      "WeakMap keys must be garbage-collectable values (objects or unregistered Symbols). Primitive strings are value types managed by interning/copying rather than object identity, so WeakMap rejects them with a TypeError."
    ),
    a(
      "What is a stale closure in async code?",
      "basic",
      "An async callback captures values from the render/call when it was created. After an `await`, outer state may have changed, causing the resumed callback to read outdated values or overwrite newer results."
    ),
  ],
  intermediate: [
    a(
      "How does direct eval() affect closures in V8?",
      "intermediate",
      "Normally V8 statically determines which outer variables inner functions capture and only retains those in a heap Context. Direct eval() can access any local identifier by string name at runtime, forcing V8 to retain all variables in the scope and fall back to slower dynamic lookups."
    ),
    a(
      "How do you build a string-keyed cache that doesn't leak large objects?",
      "intermediate",
      "Store `new WeakRef(obj)` in a regular `Map<string, WeakRef>`, and register `obj` with a `FinalizationRegistry` whose callback deletes the key only if `map.get(key) === ref`."
    ),
  ],
  advanced: [
    a(
      "Why should an async memoiser delete its cache entry on Promise rejection?",
      "advanced",
      "Storing the Promise synchronously deduplicates concurrent calls, but if the Promise rejects due to a transient error and stays cached, every future caller would immediately receive the same rejection. Deleting the key in `.catch()` allows retries."
    ),
  ],
  takeaways: [
    "Connect shared V8 Contexts and eval() to real memory/perf effects.",
    "Know Map + WeakRef + FinalizationRegistry with identity verification.",
    "Mention request IDs / AbortSignal and rejection eviction for async closures.",
  ],
  next: {
    id: "m34-overview",
    title: "Module 34: Advanced Prototypes and Objects",
    why: "Next, dive into prototype performance, descriptor flags, Symbol.species, and #private brand checks.",
  },
});
