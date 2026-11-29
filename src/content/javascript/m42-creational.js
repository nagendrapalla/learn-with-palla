import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m42-creational",
  n: 161,
  module: 42,
  packTitle: "Module 42 practice pack",
  title: "Creational patterns: Factory, Singleton, Builder and Pool",
  subtitle: "Factory functions, Singleton via module, Builder pattern and Object Pool.",
  intro:
    "Creational patterns separate *how* objects are constructed or reused from the business code that uses them. In JavaScript, ES modules give you Singletons for free, while fluent Builders and Object Pools solve complex configuration and allocation-heavy loops.",
  introExtra: [
    pack("m42", "Design Patterns & Architecture", "Builder, Adapter, Strategy, Command undo and middleware plugin exercises."),
  ],
  objectives: [
    "Use fluent Builder methods for multi-step object construction with validation",
    "Explain why an ES module export is already a Singleton",
    "Reuse expensive objects cleanly with an Object Pool",
  ],
  parts: [
    part(
      "01",
      "Fluent Builder and Object Pool",
      3,
      p(
        "A **Builder** returns `this` from setter methods so callers configure optional parameters fluently before `.build()` validates and freezes the result. An **Object Pool** pre-allocates reusable objects (like particles or DB connections) to avoid GC churn."
      ),
      code(
        `class RequestBuilder {
  #method = "GET";
  #headers = {};
  #timeout = 5000;

  method(m) { this.#method = m; return this; }
  header(k, v) { this.#headers[k] = v; return this; }
  timeout(ms) { this.#timeout = ms; return this; }
  build() {
    return Object.freeze({
      method: this.#method,
      headers: Object.freeze({ ...this.#headers }),
      timeout: this.#timeout,
    });
  }
}

const req = new RequestBuilder()
  .method("POST")
  .header("Accept", "application/json")
  .timeout(2000)
  .build();

console.log(req.method, req.timeout, req.headers.Accept);`,
        `POST 2000 application/json`
      ),
      note(
        "ES Module Singletons",
        "Because ES modules evaluate once and cache exports by URL, `export const config = Object.freeze({ ... })` is already a clean Singleton without a `static getInstance()` class."
      )
    ),
  ],
  mistakes: [
    {
      title: "Mutating a shared Builder object after `.build()`",
      body: "Clone nested objects (`{ ...this.#headers }`) inside `.build()` so later builder calls don't mutate previously built configs.",
    },
    {
      title: "Returning dirty state from an Object Pool",
      body: "Always reset an object's properties in `pool.release(item)` before handing it to the next caller.",
    },
  ],
  exercises: [
    ex(
      "m42-e1",
      "code",
      "Object Pool with reset",
      "Write `createPool(factory, reset)` returning `{ acquire(), release(item), available() }` that reuses released items (calling `reset(item)` on release) or creates a new one with `factory()` when empty.",
      `function createPool(factory, reset) {
  // reuse released items or call factory()
}`,
      `1
0 true`,
      [
        "Keep `const free = [];`.",
        "In `acquire()`, return `free.length ? free.pop() : factory()`. In `release(item)`, call `reset(item)` and `free.push(item)`.",
      ],
      `export function createPool(factory, reset) {
  const free = [];
  return {
    acquire() {
      return free.length > 0 ? free.pop() : factory();
    },
    release(item) {
      reset(item);
      free.push(item);
    },
    available() {
      return free.length;
    },
  };
}

const pool = createPool(() => ({ x: 0, y: 0 }), (p) => { p.x = 0; p.y = 0; });
const p1 = pool.acquire();
p1.x = 99;
pool.release(p1);
console.log(pool.available());
const p2 = pool.acquire();
console.log(pool.available(), p1 === p2 && p2.x === 0);`,
      "Reusing pooled objects and resetting them on release eliminates allocation churn in hot loops.",
      {
        starter: `export function createPool(factory, reset) {
  // TODO
}`,
        packCode: `export function createPool(factory, reset) {
  const free = [];
  return {
    acquire() {
      return free.length > 0 ? free.pop() : factory();
    },
    release(item) {
      reset(item);
      free.push(item);
    },
    available() {
      return free.length;
    },
  };
}`,
        tests: `let created = 0;
const pool = ex.createPool(() => ({ id: ++created, val: 0 }), (o) => { o.val = 0; });
const a = pool.acquire();
a.val = 42;
pool.release(a);
const b = pool.acquire();
assert.equal(a, b);
assert.equal(b.val, 0);
assert.equal(created, 1);`,
      }
    ),
  ],
  takeaways: [
    "ES modules give Singletons naturally without class boilerplate.",
    "Fluent Builders validate and snapshot immutable configurations on `.build()`.",
    "Object Pools reuse and reset objects to reduce GC pressure.",
  ],
  next: {
    id: "m42-structural",
    title: "Structural patterns: Adapter, Decorator, Facade and Flyweight",
    why: "Next, adapt incompatible APIs, wrap behavior cleanly, and simplify subsystems.",
  },
});
