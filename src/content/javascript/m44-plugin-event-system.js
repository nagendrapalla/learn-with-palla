import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-plugin-event-system",
  n: 175,
  base: 167,
  module: 44,
  title: "Project 8: Plugin-extensible event system",
  subtitle: "Plugin architecture, middleware chain and Symbol-keyed private state.",
  intro:
    "Build a plugin-extensible event hub where plugins register middleware hooks (`use(fn)`), attach non-colliding metadata onto event contexts using a private `Symbol`, and can short-circuit or enrich events before subscribers execute.",
  uses: "Modules 20 (Symbols), 30 (EventEmitter) and 42 (Plugin Architecture)",
  objectives: [
    "Attach internal metadata to context objects using a private `Symbol`",
    "Run ordered middleware hooks (`await next()`) with short-circuit cancellation",
    "Deliver final payloads to `Set`-backed event subscribers",
  ],
  plan: [
    ol(
      t("Private Symbol", "Define `const META = Symbol('meta')` so plugins/userland keys never collide with internal state."),
      t("Middleware chain", "Compose `use(fn)` hooks with recursive `dispatch(i)`."),
      t("Event dispatch", "Invoke matching listeners unless `ctx.aborted` is set.")
    ),
  ],
  project: {
    title: "PluginEventSystem",
    description:
      "Middleware-powered event bus using Symbols for internal metadata and Set for listeners.",
    solution: {
      code: `const META = Symbol("eventMeta");

class PluginEventSystem {
  #middlewares = [];
  #listeners = new Map();

  use(pluginFn) {
    this.#middlewares.push(pluginFn);
    return this;
  }

  on(event, listener) {
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(listener);
    return () => this.#listeners.get(event)?.delete(listener);
  }

  async emit(event, payload) {
    const ctx = {
      event,
      payload,
      aborted: false,
      [META]: { startedAt: Date.now() },
    };

    let idx = -1;
    const dispatch = async (i) => {
      if (i <= idx) throw new Error("next() called multiple times");
      idx = i;
      const mw = this.#middlewares[i];
      if (mw) await mw(ctx, () => dispatch(i + 1));
    };

    await dispatch(0);
    if (ctx.aborted) return false;

    for (const fn of [...(this.#listeners.get(event) ?? [])]) {
      await fn(ctx.payload, ctx);
    }
    return true;
  }
}

const hub = new PluginEventSystem();
hub.use(async (ctx, next) => {
  if (ctx.payload?.blocked) { ctx.aborted = true; return; }
  await next();
});
hub.on("msg", (p) => console.log("delivered:", p.text));

console.log("ok1:", await hub.emit("msg", { text: "hello" }));
console.log("ok2:", await hub.emit("msg", { text: "spam", blocked: true }));`,
      output: `delivered: hello
ok1: true
ok2: false`,
      explanation:
        "Symbols isolate internal metadata from JSON serialization and user keys, while middleware hooks control whether subscribers run.",
    },
  },
  extend: [
    t("Priority ordering", "Support `{ priority }` on `use(fn, opts)` so auth plugins always run before logging plugins."),
    t("Plugin cleanup", "Give each plugin a `Symbol.dispose` teardown hook managed by `DisposableStack`."),
  ],
  takeaways: [
    "Symbol keys hide internal framework metadata from `Object.keys()` and `JSON.stringify()`.",
    "Middleware + `ctx.aborted` cleanly implements validation, auth, and logging plugins.",
  ],
  next: {
    id: "m44-password-manager",
    title: "Project 9: Secure password manager UI (SubtleCrypto)",
    why: "Next, derive an AES-GCM key from a master password with PBKDF2 and encrypt vault entries.",
  },
});
