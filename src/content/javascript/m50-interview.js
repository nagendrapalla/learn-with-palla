import { interview, a } from "./_kit.js";

export default interview({
  id: "m50-interview",
  module: 50,
  title: "Module 50 interview questions",
  about: "change-array-by-copy, groupBy, Promise.withResolvers, and /v flag",
  basic: [
    a(
      "What is the difference between `arr.sort()` and `arr.toSorted()`?",
      "basic",
      "`arr.sort()` mutates `arr` in place and returns the same array reference. `arr.toSorted()` (ES2023) leaves `arr` untouched and returns a new sorted array copy — making it safe for immutable state updates.",
      `const a = [3, 1, 2];
const b = a.toSorted((x, y) => x - y); // a is still [3, 1, 2]`
    ),
    a(
      "What problem does `Promise.withResolvers()` solve?",
      "basic",
      "Previously, exposing `resolve` and `reject` outside the `new Promise((res, rej) => ...)` executor required declaring `let resolve, reject;` beforehand. `Promise.withResolvers()` returns `{ promise, resolve, reject }` in one clean destructurable object.",
      `const { promise, resolve, reject } = Promise.withResolvers();`
    ),
  ],
  intermediate: [
    a(
      "Why does `Object.groupBy()` return a null-prototype object?",
      "intermediate",
      "Because group keys come from arbitrary user data (which could include `'toString'`, `'constructor'`, or `'__proto__'`), returning a null-prototype object prevents prototype-property collisions. Use `Object.hasOwn(grouped, key)` to check for a group.",
      `const g = Object.groupBy(items, (x) => x.kind);`
    ),
    a(
      "Why can `Symbol()` be a `WeakMap` key in ES2023, while `Symbol.for()` cannot?",
      "intermediate",
      "Unique symbols created with `Symbol()` have finite lifetimes and can be garbage-collected once unreferenced, just like objects. Registered symbols created with `Symbol.for()` live permanently in the global symbol registry and can never be collected, so allowing them in `WeakMap` would leak memory.",
      `const wm = new WeakMap();
wm.set(Symbol('ok'), 1); // valid`
    ),
  ],
  advanced: [
    a(
      "How does `ArrayBuffer.prototype.transfer()` differ from `slice()`, and why does it matter for performance?",
      "advanced",
      "`buf.slice()` allocates a second buffer and copies every byte. `buf.transfer(newByteLength)` moves ownership of the underlying backing memory (resizing if needed) and detaches the original buffer in place — avoiding an unnecessary full-buffer copy when growing or handing off buffers.",
      `const buf = new ArrayBuffer(1024);
const resized = buf.transfer(2048); // buf.detached === true`
    ),
  ],
  takeaways: [
    "Know `toSorted`/`toSpliced` vs `sort`/`splice`, `Object.groupBy` vs `Map.groupBy`, and `Symbol` vs `Symbol.for` in `WeakMap`.",
  ],
  next: {
    id: "m51-overview",
    title: "Module 51: ECMAScript 2025 and Later",
    why: "Explore ES2025's Iterator helpers, `using` resource management, new `Set` methods, and upcoming proposals.",
  },
});
