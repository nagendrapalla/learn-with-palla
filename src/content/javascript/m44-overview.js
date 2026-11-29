import { overview } from "./_kit.js";

export default overview({
  id: "m44-overview",
  module: 44,
  title: "Module 44: Advanced JavaScript Projects",
  subtitle: "Ten deep-dive projects spanning Proxy, Promises, VDOM, async streams, WeakRef, security and architecture.",
  intro:
    "Level 3 covered V8 internals, memory management, advanced prototypes and classes, async engineering, Web Workers, performance, security, metaprogramming, design patterns, and testing. These ten projects put those advanced building blocks to work in real library-scale implementations.",
  fits:
    "Capstone for Level 3 (Modules 31–43) before Level 4 (JavaScript and ECMAScript Evolution).",
  objectives: [
    "Implement Proxy-based deep reactivity, Promise/A+ state machines, and Virtual DOM diffing",
    "Build async-generator observable streams, TTL + WeakRef caches, and lazy module registries",
    "Apply Trusted Types, Web Workers, SubtleCrypto AES-GCM, and plugin middleware in realistic builds",
  ],
  ids: [
    "m44-reactive-store",
    "m44-promise-impl",
    "m44-virtual-dom",
    "m44-observable-stream",
    "m44-kv-store",
    "m44-markdown-renderer",
    "m44-worker-pipeline",
    "m44-plugin-event-system",
    "m44-password-manager",
    "m44-module-registry",
  ],
  notes: {
    "m44-reactive-store": "Proxy + Reflect + WeakMap deep reactivity with subscriber tracking.",
    "m44-promise-impl": "Custom MyPromise with microtasks, chaining, and thenable resolution.",
    "m44-virtual-dom": "VDOM tree representation, diffing, and keyed patch generation.",
    "m44-observable-stream": "Async generator stream operators (map, filter, take) with back-pressure.",
    "m44-kv-store": "In-memory TTL key-value store with WeakRef + FinalizationRegistry.",
    "m44-markdown-renderer": "Regex-based Markdown parser with Trusted Types HTML sanitization.",
    "m44-worker-pipeline": "Web Worker + Transferables + SharedArrayBuffer/Atomics coordination.",
    "m44-plugin-event-system": "Middleware-enabled event bus with Symbol-keyed private state.",
    "m44-password-manager": "PBKDF2 key derivation + AES-GCM encryption with SubtleCrypto.",
    "m44-module-registry": "Lazy dynamic import() registry with WeakMap caching and Proxy gating.",
  },
  aside: [
    "Build from first principles",
    "Implementing a mini Promise or Virtual DOM diff once demystifies how frameworks and runtimes work under the hood.",
  ],
  takeaways: [
    "Seven of these ten projects run directly in Node.js 24 with strict assertions.",
    "Browser-targeted builds highlight Trusted Types, Workers, and Web Crypto.",
  ],
  next: {
    id: "m44-reactive-store",
    title: "Project 1: Reactive state management library (Proxy)",
    why: "Start by building a Vue-style reactive store using Proxy, Reflect, and WeakMap.",
  },
});
