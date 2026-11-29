import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-module-registry",
  n: 177,
  base: 167,
  module: 44,
  title: "Project 10: Lazy-loaded module registry",
  subtitle: "Dynamic import(), WeakMap cache, Proxy gating and plugin lifecycle.",
  intro:
    "Build a lazy plugin/module registry (`createModuleRegistry`) that registers module specifiers or loaders upfront, loads them on demand via dynamic `import()` only when first requested, deduplicates concurrent `load()` calls, and wraps loaded exports in a read-only Proxy.",
  uses: "Modules 24 (Dynamic import), 32 (WeakMap) and 41 (Proxy)",
  objectives: [
    "Register lazy module loaders without executing them at startup",
    "Deduplicate concurrent `load(name)` calls by caching the in-flight Promise",
    "Wrap loaded module exports in a read-only Proxy and track metadata in a WeakMap",
  ],
  plan: [
    ol(
      t("Registry Maps", "Store `loaders = new Map()`, `inFlight = new Map()`, and `meta = new WeakMap()`."),
      t("Deduplicated load()", "Return cached `inFlight` Promise if already loading; evict on rejection."),
      t("Read-only Proxy", "Wrap resolved exports so consumers cannot mutate module bindings.")
    ),
  ],
  project: {
    title: "Lazy module registry",
    description:
      "Combine dynamic import(), in-flight deduplication, WeakMap metadata, and read-only Proxy gating.",
    solution: {
      code: `function createModuleRegistry() {
  const loaders = new Map();
  const inFlight = new Map();
  const meta = new WeakMap();

  const wrapReadOnly = (mod) =>
    new Proxy(mod, {
      set() { throw new TypeError("Module exports are read-only"); },
      deleteProperty() { throw new TypeError("Module exports are read-only"); },
    });

  return {
    register(name, loader) {
      loaders.set(name, loader);
    },
    async load(name) {
      if (inFlight.has(name)) return inFlight.get(name);
      const loader = loaders.get(name);
      if (!loader) throw new Error(\`Unknown module: \${name}\`);

      const p = Promise.resolve()
        .then(() => loader())
        .then((mod) => {
          const safe = wrapReadOnly(mod);
          meta.set(safe, { name, loadedAt: Date.now() });
          return safe;
        })
        .catch((err) => {
          inFlight.delete(name);
          throw err;
        });

      inFlight.set(name, p);
      return p;
    },
    getMeta(mod) {
      return meta.get(mod);
    },
  };
}

const reg = createModuleRegistry();
reg.register("greeter", () =>
  import("data:text/javascript," + encodeURIComponent('export const greet = (n) => "Hi " + n;'))
);

const [m1, m2] = await Promise.all([reg.load("greeter"), reg.load("greeter")]);
console.log(m1 === m2, m1.greet("Ada"), reg.getMeta(m1).name);`,
      output: `true Hi Ada greeter`,
      explanation:
        "Caching the in-flight Promise ensures concurrent calls share one dynamic import(), while Proxy + WeakMap protect exports and store private metadata.",
    },
  },
  extend: [
    t("Disposal lifecycle", "Add `unloadAll()` calling `[Symbol.asyncDispose]()` on any loaded module that defines it."),
    t("Capability gating", "Pass a `Proxy.revocable()` wrapper when loading untrusted plugins so access can be revoked later."),
  ],
  takeaways: [
    "In-flight Promise caching prevents duplicate dynamic `import()` calls.",
    "Combining Proxy + WeakMap keeps module metadata private and exports immutable.",
  ],
  next: {
    id: "m45-overview",
    title: "Module 45: JavaScript Before ES6",
    why: "Welcome to Level 4! Discover how JavaScript worked before ES2015—and why ES6 changed everything.",
  },
});
