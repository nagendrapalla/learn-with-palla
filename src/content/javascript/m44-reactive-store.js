import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-reactive-store",
  n: 168,
  base: 167,
  module: 44,
  title: "Project 1: Reactive state management library (Proxy)",
  subtitle: "Proxy traps, Reflect, subscriber notification and deep reactivity.",
  intro:
    "Build a deep reactive state library (`reactive(obj)` + `watch(getter, effect)`) using Proxy, Reflect, and WeakMap proxy caching so reading properties during `watch` automatically subscribes to future mutations.",
  uses: "Modules 32 (WeakMap) and 41 (Proxy & Reflect)",
  objectives: [
    "Cache nested Proxies in a WeakMap to preserve object identity (`s.user === s.user`)",
    "Track property reads dynamically inside an active watcher",
    "Trigger effects only when `!Object.is(oldVal, newVal)`",
  ],
  plan: [
    ol(
      t("Proxy cache", "Keep `const proxyCache = new WeakMap()` and `const depsMap = new WeakMap()`."),
      t("Track & Trigger", "In `get`, record `activeEffect` if set; in `set`, re-run effects subscribed to `(target, prop)`."),
      t("Lazy deep wrapping", "Wrap nested object values on `get` and cache them in `proxyCache`.")
    ),
  ],
  project: {
    title: "Deep reactive store",
    description:
      "Implement automatic dependency-tracking `reactive()` and `watchEffect()` with Proxy + Reflect + WeakMap.",
    solution: {
      code: `const proxyCache = new WeakMap();
const depsMap = new WeakMap();
let activeEffect = null;

function track(target, key) {
  if (!activeEffect) return;
  let keyMap = depsMap.get(target);
  if (!keyMap) depsMap.set(target, (keyMap = new Map()));
  let set = keyMap.get(key);
  if (!set) keyMap.set(key, (set = new Set()));
  set.add(activeEffect);
}

function trigger(target, key) {
  const effects = depsMap.get(target)?.get(key);
  if (effects) [...effects].forEach((fn) => fn());
}

function reactive(target) {
  if (typeof target !== "object" || target === null) return target;
  if (proxyCache.has(target)) return proxyCache.get(target);

  const proxy = new Proxy(target, {
    get(t, prop, receiver) {
      track(t, prop);
      const val = Reflect.get(t, prop, receiver);
      return typeof val === "object" && val !== null ? reactive(val) : val;
    },
    set(t, prop, val, receiver) {
      const prev = Reflect.get(t, prop, receiver);
      const ok = Reflect.set(t, prop, val, receiver);
      if (ok && !Object.is(prev, val)) trigger(t, prop);
      return ok;
    },
  });
  proxyCache.set(target, proxy);
  return proxy;
}

function watchEffect(fn) {
  activeEffect = fn;
  try { fn(); } finally { activeEffect = null; }
}

const state = reactive({ user: { name: "Ada" }, count: 0 });
const log = [];
watchEffect(() => log.push(\`\${state.user.name}:\${state.count}\`));
state.count = 1;
state.user.name = "Grace";
console.log(log);`,
      output: `[ 'Ada:0', 'Ada:1', 'Grace:1' ]`,
      explanation:
        "WeakMap caches proxies per target object, while `get` tracks activeEffect and `set` triggers subscribed effects.",
    },
  },
  extend: [
    t("Microtask batching", "Queue triggered effects via `queueMicrotask` so updating two properties in one synchronous block runs the effect once."),
    t("Computed refs", "Build `computed(getter)` that caches its result until a tracked dependency changes."),
  ],
  takeaways: [
    "Proxy + Reflect + WeakMap implements Vue-style dependency tracking in ~45 lines.",
    "Always snapshot `[...effects]` when triggering so effects that re-track don't loop.",
  ],
  next: {
    id: "m44-promise-impl",
    title: "Project 2: Custom Promise/A+ implementation",
    why: "Next, implement a spec-compliant Promise state machine with microtask queuing.",
  },
});
