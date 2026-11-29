import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m42-architecture",
  n: 164,
  module: 42,
  title: "MVC/MVVM concepts, layered architecture and plugin systems",
  subtitle: "Data/service/UI layers, component-based design, DI in plain JS and plugin architecture.",
  intro:
    "As applications grow, keeping UI rendering, business rules, and network/storage I/O in separate layers makes code easy to test and evolve. In plain JavaScript, Dependency Injection (passing dependencies as parameters) and middleware plugin pipelines achieve clean separation with zero framework magic.",
  objectives: [
    "Separate Data/Repository, Domain/Service, and UI/Presentation layers",
    "Apply Dependency Injection in plain JS functions/classes for mock-free testing",
    "Build an extensible plugin/middleware pipeline (`use(fn)` + `next()`)",
  ],
  parts: [
    part(
      "01",
      "Layered DI and Middleware Plugin pipelines",
      3,
      p(
        "Instead of importing `fetch` or `localStorage` directly inside business logic, accept `{ storage, clock }` as parameters (**Dependency Injection**). For extensibility, a **middleware pipeline** lets plugins wrap `ctx` and call `await next()` to pass control down the chain."
      ),
      code(
        `function createPipeline() {
  const plugins = [];
  return {
    use(fn) {
      plugins.push(fn);
      return this;
    },
    async run(ctx) {
      let index = -1;
      async function dispatch(i) {
        if (i <= index) throw new Error("next() called multiple times");
        index = i;
        const fn = plugins[i];
        if (!fn) return;
        await fn(ctx, () => dispatch(i + 1));
      }
      await dispatch(0);
      return ctx;
    },
  };
}

const app = createPipeline()
  .use(async (ctx, next) => { ctx.steps.push("auth"); await next(); })
  .use(async (ctx, next) => { ctx.steps.push("handler"); await next(); });

console.log((await app.run({ steps: [] })).steps);`,
        `[ 'auth', 'handler' ]`
      ),
      note(
        "MVC vs MVVM in modern JS",
        "MVC separates Model (data), View (DOM), and Controller (event wiring). MVVM binds ViewModel reactive state directly to the View (used by Vue/Svelte/React-style state hooks)."
      )
    ),
  ],
  mistakes: [
    {
      title: "Calling `fetch()` or `Date.now()` directly inside domain services without injection",
      body: "Hardcoding globals forces brittle global monkey-patching in tests; pass `{ fetch, now }` with sensible defaults instead.",
    },
    {
      title: "Forgetting `await next()` inside an async middleware plugin",
      body: "Omitting `await next()` stops downstream plugins (intentional for auth short-circuiting, a bug otherwise).",
    },
  ],
  exercises: [
    ex(
      "m42-e4",
      "code",
      "Dependency-injected greeting service",
      "Write `createNotifierService({ formatName, send })` returning `notify(user)` that formats `user.name` with `formatName` (defaulting to `(n) => n.trim()`) and calls `send(\`Hello, \${formatted}\`)`.",
      `function createNotifierService({ formatName, send }) {
  // inject formatName & send dependencies
}`,
      `Sent: Hello, Ada`,
      [
        "Default `formatName = (n) => n.trim()` in the parameter destructuring.",
        "Return `{ notify(user) { return send(\`Hello, \${formatName(user.name)}\`); } }`.",
      ],
      `export function createNotifierService({ formatName = (n) => n.trim(), send }) {
  return {
    notify(user) {
      return send(\`Hello, \${formatName(user.name)}\`);
    },
  };
}

const svc = createNotifierService({
  send: (msg) => { console.log("Sent:", msg); return msg; },
});
svc.notify({ name: "  Ada  " });`,
      "Accepting dependencies as an options object with defaults keeps production calls concise and unit tests trivial.",
      {
        starter: `export function createNotifierService({ formatName = (n) => n.trim(), send }) {
  // TODO
}`,
        packCode: `export function createNotifierService({ formatName = (n) => n.trim(), send }) {
  return {
    notify(user) {
      return send(\`Hello, \${formatName(user.name)}\`);
    },
  };
}`,
        tests: `const sent = [];
const svc = ex.createNotifierService({ send: (m) => sent.push(m) });
svc.notify({ name: "  Grace " });
assert.deepEqual(sent, ["Hello, Grace"]);`,
      }
    ),
  ],
  takeaways: [
    "Separate Data, Service, and UI layers so business rules have no DOM/network coupling.",
    "Dependency Injection in plain JS is just passing `{ deps }` with defaults.",
    "Middleware pipelines (`use(fn)` + `next()`) power Express/Koa-style extensible architectures.",
  ],
  next: {
    id: "m42-review",
    title: "Module 42 review: plugin-extensible event bus",
    why: "Consolidate Creational, Structural, Behavioural, and Plugin architecture patterns with a mini project and quiz.",
  },
});
