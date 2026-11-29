import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m42-review",
  module: 42,
  title: "Module 42 review: plugin-extensible event bus",
  intro:
    "In Module 42 you adapted classic Creational, Structural, and Behavioural patterns to idiomatic JavaScript, and combined Dependency Injection with middleware plugin pipelines.",
  objectives: [
    "Choose idiomatic JS forms for Singleton, Builder, Adapter, Strategy, Command, and Observer",
    "Decouple business logic from I/O using parameter-based Dependency Injection",
    "Build extensible plugin/middleware pipelines",
  ],
  ids: [
    "m42-creational",
    "m42-structural",
    "m42-behavioural",
    "m42-architecture",
  ],
  notes: {
    "m42-creational": "ES module Singletons, fluent Builders, Object Pools with reset.",
    "m42-structural": "Adapter, higher-order Decorators, Facade, Flyweight.",
    "m42-behavioural": "Strategy lookup maps, Command undo/redo, Observer, State.",
    "m42-architecture": "Layered DI with defaults and Koa-style middleware pipelines.",
  },
  project: {
    short:
      "Build a PluginBus combining an event emitter with middleware plugins that can inspect, transform, or cancel events before subscribers receive them.",
    block: {
      title: "PluginBus",
      description:
        "Run middleware hooks in order before dispatching an event to subscribers.",
      ...code(
        `function createPluginBus() {
  const middlewares = [];
  const listeners = new Map();

  return {
    use(mw) { middlewares.push(mw); return this; },
    on(event, fn) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(fn);
    },
    async emit(event, payload) {
      let ctx = { event, payload, cancelled: false };
      let i = 0;
      const next = async () => {
        if (i < middlewares.length) await middlewares[i++](ctx, next);
      };
      await next();
      if (!ctx.cancelled) {
        for (const fn of listeners.get(event) ?? []) fn(ctx.payload);
      }
    },
  };
}

const bus = createPluginBus();
bus.use(async (ctx, next) => {
  ctx.payload = { ...ctx.payload, stamped: true };
  await next();
});
bus.on("order", (p) => console.log(p));
await bus.emit("order", { id: 7 });`,
        `{ id: 7, stamped: true }`
      ),
    },
  },
  real: {
    lead: "Plugin middleware and plain-JS Dependency Injection keep large codebases testable and extensible without heavy DI containers.",
    helps: [
      "Test billing or auth rules in milliseconds by injecting fake `{ clock, storage }`",
      "Add logging, rate-limiting, or validation cleanly via middleware `.use()`",
      "Swap third-party SDKs behind a thin Adapter without touching domain code",
    ],
    title: "Test-friendly service DI",
    text: "Passing `{ now = () => Date.now(), fetch = globalThis.fetch }` to a service factory makes time-dependent and network-dependent tests 100% deterministic.",
    takeaway: "Prefer simple JS functions, ES modules, and parameter DI over heavyweight OOP boilerplate.",
    tryIt: [
      "Refactor a `switch (type)` block in your own project into a Strategy map object.",
    ],
  },
  quiz: [
    q(
      "understand",
      "Why don't you usually need a `Singleton` class with `static getInstance()` in modern JavaScript?",
      [
        "Singletons are forbidden in strict mode",
        "ES modules are evaluated once per URL and cached, so module exports are already Singletons",
        "Classes cannot have static methods",
        "Objects are global by default",
      ],
      1,
      "Module caching gives singleton semantics naturally."
    ),
    q(
      "recall",
      "In a fluent Builder class (`new ReqBuilder().method('POST').timeout(1000)`), what must `.method()` and `.timeout()` return?",
      ["undefined", "`this` (the builder instance)", "A Promise", "A frozen copy"],
      1,
      "Returning `this` enables method chaining before `.build()`."
    ),
    q(
      "apply",
      "What must `pool.release(item)` do in an Object Pool before returning `item` to the free list?",
      [
        "Freeze `item`",
        "Reset `item`'s state so the next `acquire()` doesn't see stale data",
        "Call `delete item`",
        "Wrap `item` in a Proxy",
      ],
      1,
      "Resetting pooled objects prevents data leaks across callers."
    ),
    q(
      "recall",
      "Which structural pattern translates an incompatible third-party interface into the interface your app expects?",
      ["Flyweight", "Adapter", "Builder", "Command"],
      1,
      "An Adapter converts one interface into another."
    ),
    q(
      "recall",
      "Which structural pattern provides a simplified single entry point over a complex multi-step subsystem?",
      ["Facade", "Adapter", "Command", "Strategy"],
      0,
      "A Facade exposes a clean high-level API over lower-level details."
    ),
    q(
      "understand",
      "Why must shared intrinsic data in the Flyweight pattern be immutable?",
      [
        "Because `Map` requires frozen values",
        "Because thousands of lightweight instances share the same reference, so mutating it would corrupt all of them",
        "Because Flyweights use WeakRef",
        "To support JSON.stringify",
      ],
      1,
      "Shared Flyweight objects must be read-only."
    ),
    q(
      "apply",
      "What is the most idiomatic way to implement the Strategy pattern in JavaScript?",
      [
        "Deep inheritance with 5 abstract base classes",
        "An object or `Map` mapping strategy keys to functions",
        "A `while` loop",
        "Using `eval()`",
      ],
      1,
      "First-class functions make `{ key: fn }` lookup tables clean and extensible."
    ),
    q(
      "understand",
      "What two methods define an undoable Command object?",
      [
        "start() and stop()",
        "execute() and undo()",
        "get() and set()",
        "next() and return()",
      ],
      1,
      "Encapsulating `execute()` and `undo()` allows history stacks and transactions."
    ),
    q(
      "understand",
      "What is the key difference between the State pattern and the Strategy pattern?",
      [
        "In Strategy the caller chooses the algorithm; in State the object transitions itself between internal states",
        "State only works with Promises",
        "Strategy cannot take arguments",
        "They are identical",
      ],
      0,
      "Strategy is externally selected; State encapsulates internal state-driven transitions."
    ),
    q(
      "apply",
      "How do you implement Dependency Injection in plain JavaScript without a DI framework?",
      [
        "Mutate `globalThis` before each test",
        "Pass dependencies as a destructured options parameter `{ db, clock = Date.now }` to factory/constructor functions",
        "Use `with (deps)`",
        "Use `eval()`",
      ],
      1,
      "Parameter injection with sensible defaults works natively with zero overhead."
    ),
    q(
      "understand",
      "In an async middleware pipeline `async (ctx, next) => { ... }`, what happens if a middleware omits `await next()`?",
      [
        "Downstream middlewares run in parallel",
        "Execution stops at that middleware (short-circuiting downstream middlewares)",
        "Throws TypeError",
        "Runs twice",
      ],
      1,
      "Calling `next()` passes control to the next middleware; omitting it short-circuits the chain."
    ),
    q(
      "recall",
      "What does the `C` in MVC stand for, and what does the `VM` in MVVM stand for?",
      [
        "Class and Virtual Machine",
        "Controller and ViewModel",
        "Cache and ViewManager",
        "Command and ValueMap",
      ],
      1,
      "Model-View-Controller and Model-View-ViewModel."
    ),
    q(
      "understand",
      "Why is `Object.freeze()` recommended on the object returned by `builder.build()`?",
      [
        "To prevent callers from mutating a built configuration accidentally",
        "To make it JSON-serializable",
        "To enable `this` binding",
        "To speed up GC",
      ],
      0,
      "Freezing the built snapshot enforces immutability after construction."
    ),
    qs(
      "A command history manager supports undo and redo stacks. The user executes A, executes B, undoes B, and then executes C.",
      "What should happen to the redo stack when C executes?",
      [
        "Keep B on the redo stack",
        "Clear the redo stack because C started a new branch of history",
        "Undo A automatically",
        "Throw RangeError",
      ],
      1,
      "Executing a new command after an undo invalidates the old redo branch."
    ),
    q(
      "recall",
      "Why do higher-order function Decorators use `fn.apply(this, args)` inside the returned wrapper?",
      [
        "To convert sync functions to async",
        "To preserve the caller's `this` context if the decorated function is a method",
        "To freeze `args`",
        "To prevent closures",
      ],
      1,
      "Preserving `this` keeps method decorators working on objects and classes."
    ),
  ],
  takeaways: [
    "ES modules, first-class functions, and closures simplify classic GoF patterns in JS.",
    "Use Strategy maps, undoable Commands, and Adapters around external SDKs.",
    "Parameter-based Dependency Injection and middleware `.use()` keep apps modular and testable.",
  ],
  next: {
    id: "m42-interview",
    title: "Module 42 interview questions",
    why: "Practise answering JavaScript design pattern and architecture interview questions.",
  },
});
