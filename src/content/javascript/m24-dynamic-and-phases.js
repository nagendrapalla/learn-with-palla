import {
  lesson,
  p,
  note,
  warn,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m24-dynamic-and-phases",
  n: 91,
  module: 24,
  title: "Dynamic import, module phases and circular deps",
  subtitle: "import(), top-level await, parse/link/evaluate phases and live binding semantics.",
  intro:
    "Static import statements are resolved before a single line of module code runs. Understanding ESM's three loading phases—parse, link, and evaluate—explains live bindings, circular dependencies, top-level await, and dynamic import().",
  objectives: [
    "Load modules on demand with dynamic import(specifier)",
    "Explain the Parse, Link, and Evaluate phases of ESM execution",
    "Predict how live read-only bindings behave in circular imports",
  ],
  parts: [
    part(
      "01",
      "Dynamic import() and top-level await",
      3,
      p(
        "`import(specifier)` is a function-like expression that works anywhere—inside `if` blocks, event handlers, or functions—and returns a `Promise` resolving to the module namespace object. Inside an ES module, **top-level `await`** lets a module pause its own evaluation until an async dependency is ready."
      ),
      code(
        `const loadGreeting = async (lang) => {
  const codeText =
    lang === "es"
      ? 'export const hello = "Hola";'
      : 'export const hello = "Hello";';
  return import("data:text/javascript," + encodeURIComponent(codeText));
};

const mod = await loadGreeting("es");
console.log(mod.hello);`,
        `Hola`
      )
    ),
    part(
      "02",
      "The three ESM phases: Parse, Link, Evaluate",
      3,
      p(
        "Before running code, the JS engine runs three distinct steps across the module graph:"
      ),
      p(
        "1. **Parse (Construction)**: fetch and parse every file into a Module Record.\n2. **Link (Instantiation)**: allocate memory slots for all exports and wire imports to those exact slots (**live bindings**)—no user code has run yet.\n3. **Evaluate**: execute module bodies bottom-up (dependencies before dependents), filling the export slots."
      ),
      note(
        "Live read-only bindings",
        "An imported binding points directly to the exporting module's variable slot. If the exporting module updates `export let count = 0` to `count = 1`, the importer immediately sees `1`, though the importer itself cannot reassign `count`."
      )
    ),
    part(
      "03",
      "Circular dependencies and TDZ",
      2,
      p(
        "Because ESM links all exports before evaluating, mutual imports (`a.mjs` imports `b.mjs` and `b.mjs` imports `a.mjs`) do not infinite-loop. However, if `a` tries to read a `const`/`let` export from `b` before `b` finishes evaluating, it hits the Temporal Dead Zone (`ReferenceError`), whereas hoisted `function` exports are already initialized."
      ),
      warn(
        "Avoid top-level execution cycles",
        "If two modules must reference each other, export functions or classes rather than reading each other's top-level const values during module initialization."
      )
    ),
  ],
  mistakes: [
    {
      title: "Trying to reassign an imported binding",
      body: "ESM imports are read-only views (count++ in the importer throws TypeError: Assignment to constant variable), even if the exporter declared `export let count`.",
    },
    {
      title: "Expecting dynamic import() to be synchronous",
      body: "import(path) always returns a Promise—remember to await it or use .then().",
    },
  ],
  exercises: [
    ex(
      "m24-e2",
      "code",
      "Conditional dynamic loader",
      "Write `async function loadFormatter(mode)` that dynamically imports a module exporting `format(str)` which uppercases when `mode === 'upper'` and lowercases otherwise, and returns `mod.format`.",
      `async function loadFormatter(mode) {
  // dynamically import data:text/javascript module
}

const fmt = await loadFormatter("upper");
console.log(fmt("Hello"));`,
      `HELLO`,
      [
        "Construct the module string based on `mode === 'upper'`.",
        "Await `import('data:text/javascript,' + encodeURIComponent(src))` and return `mod.format`.",
      ],
      `export async function loadFormatter(mode) {
  const fnBody = mode === "upper" ? "s.toUpperCase()" : "s.toLowerCase()";
  const src = \`export const format = (s) => \${fnBody};\`;
  const mod = await import("data:text/javascript," + encodeURIComponent(src));
  return mod.format;
}

const fmt = await loadFormatter("upper");
console.log(fmt("Hello"));`,
      "Dynamic import() lets you pick and load implementations on demand based on runtime conditions.",
      {
        starter: `export async function loadFormatter(mode) {
  // TODO
}`,
        packCode: `export async function loadFormatter(mode) {
  const fnBody = mode === "upper" ? "s.toUpperCase()" : "s.toLowerCase()";
  const src = \`export const format = (s) => \${fnBody};\`;
  const mod = await import("data:text/javascript," + encodeURIComponent(src));
  return mod.format;
}`,
        tests: `return (async () => {
  const upper = await ex.loadFormatter("upper");
  const lower = await ex.loadFormatter("lower");
  assert.equal(upper("Abc"), "ABC");
  assert.equal(lower("Abc"), "abc");
})();`,
      }
    ),
  ],
  takeaways: [
    "ESM runs in three phases: Parse -> Link -> Evaluate.",
    "Imports are live read-only bindings to the exporter's memory slot.",
    "import() loads modules asynchronously on demand; top-level await pauses dependent modules until ready.",
  ],
  next: {
    id: "m24-import-maps-and-patterns",
    title: "Import maps, module caching and project structure",
    why: "Next, see how browsers resolve bare specifiers with import maps, how caching works, and how ESM compares to CommonJS.",
  },
});
