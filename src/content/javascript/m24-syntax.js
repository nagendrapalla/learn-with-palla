import {
  lesson,
  p,
  note,
  warn,
  analogy,
  code,
  part,
  ex,
  pack,
} from "./_kit.js";

export default lesson({
  id: "m24-syntax",
  n: 90,
  module: 24,
  packTitle: "Module 24 practice pack",
  title: "Named exports, default exports and re-exports",
  subtitle: "import/export syntax, named vs default, re-exporting and barrel files.",
  intro:
    "ES6 modules split a codebase into self-contained files with explicit imports and exports. Unlike old script tags that dumped globals into window, every ES module runs in strict mode with its own private top-level scope.",
  introExtra: [
    analogy(
      "Named exports are labeled drawers in a toolbox (you ask for { hammer, wrench } by exact name); a default export is the main tool handed to you without needing to know its internal name."
    ),
    pack("m24", "ES6 Modules", "Module organization, export helpers and dynamic import exercises."),
  ],
  objectives: [
    "Export and import named bindings, aliases, and namespace objects (* as ns)",
    "Distinguish named exports from default exports and know when to prefer named",
    "Aggregate module APIs cleanly using export ... from re-export syntax",
  ],
  parts: [
    part(
      "01",
      "Named exports and imports",
      3,
      p(
        "A module can have any number of **named exports**. Importers must use the exact exported name inside `{ ... }` (or rename it locally with `as`)."
      ),
      code(
        `// math.mjs
export const PI = 3.14159;
export function add(a, b) {
  return a + b;
}

// app.mjs
import { PI, add as sum } from "./math.mjs";
import * as math from "./math.mjs";

console.log(sum(2, 3), math.PI);`,
        undefined,
        { verify: false, reason: "Illustrates multi-file import/export syntax across separate module files." }
      )
    ),
    part(
      "02",
      "Default exports and why teams often prefer named",
      2,
      p(
        "Each module can have at most **one** `export default`. The importer chooses any local name without braces. Because default imports allow arbitrary names across files, many teams prefer named exports for easier refactoring and IDE autocomplete."
      ),
      code(
        `// logger.mjs
export default function log(msg) {
  console.log("[LOG]", msg);
}

// main.mjs
import writeLog from "./logger.mjs";
writeLog("started");`,
        undefined,
        { verify: false, reason: "Illustrates multi-file default export/import syntax." }
      ),
      warn(
        "Always include file extensions in native ESM",
        "In browsers and Node.js ESM, relative imports require explicit extensions like './math.mjs' or './math.js'—extensionless imports fail unless a bundler or import map resolves them."
      )
    ),
    part(
      "03",
      "Re-exports and barrel files",
      3,
      p(
        "`export { a, b } from './mod.mjs'` re-exports bindings directly without creating local variables in the current file. A file that re-exports a folder's public API is called a **barrel file** (often `index.mjs`)."
      ),
      code(
        `// utils/index.mjs (barrel file)
export { formatDate } from "./date.mjs";
export { clamp, roundTo } from "./number.mjs";
export { default as Logger } from "./logger.mjs";`,
        undefined,
        { verify: false, reason: "Illustrates barrel re-export syntax across module files." }
      ),
      note(
        "Careful with huge barrels",
        "Deep barrel files (re-exporting dozens of modules from one index.js) can slow down test runners and defeat lazy loading if every import pulls in the whole barrel."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using import/export inside conditional blocks",
      body: "Static import and export declarations must sit at the top level of the module so the engine can build the dependency graph before executing code.",
    },
    {
      title: "Forgetting braces on named imports (or adding braces to default imports)",
      body: "import add from './math.mjs' imports the default export; import { add } from './math.mjs' imports the named export `add`.",
    },
  ],
  exercises: [
    ex(
      "m24-e1",
      "code",
      "Namespace object inspection",
      "Create a `data:text/javascript` module string exporting `VERSION = '1.0'` and `double(n)` as named exports, dynamically `import()` it, and log both `mod.VERSION` and `mod.double(6)`.",
      `const source = \`
  export const VERSION = "1.0";
  export const double = (n) => n * 2;
\`;
// import via data:text/javascript URL`,
      `1.0 12`,
      [
        "Use `await import('data:text/javascript,' + encodeURIComponent(source))`.",
        "Read `mod.VERSION` and `mod.double(6)` from the returned Module Namespace Object.",
      ],
      `export async function loadMathModule() {
  const source = \`
    export const VERSION = "1.0";
    export const double = (n) => n * 2;
  \`;
  return import("data:text/javascript," + encodeURIComponent(source));
}

const mod = await loadMathModule();
console.log(mod.VERSION, mod.double(6));`,
      "Dynamic import() returns a Promise resolving to the Module Namespace Object containing all named exports.",
      {
        starter: `export async function loadMathModule() {
  // TODO: dynamically import a data:text/javascript module exporting VERSION and double(n)
}`,
        packCode: `export async function loadMathModule() {
  const source = \`
    export const VERSION = "1.0";
    export const double = (n) => n * 2;
  \`;
  return import("data:text/javascript," + encodeURIComponent(source));
}`,
        tests: `return (async () => {
  const mod = await ex.loadMathModule();
  assert.equal(mod.VERSION, "1.0");
  assert.equal(mod.double(6), 12);
})();`,
      }
    ),
  ],
  takeaways: [
    "ES modules are always in strict mode with file-level private scope.",
    "Named exports require exact names in braces; default exports allow any local name.",
    "export ... from creates clean public entry points without local bindings.",
  ],
  next: {
    id: "m24-dynamic-and-phases",
    title: "Dynamic import, module phases and circular deps",
    why: "Next, see how the engine loads, links, and evaluates modules—and how live bindings work.",
  },
});
