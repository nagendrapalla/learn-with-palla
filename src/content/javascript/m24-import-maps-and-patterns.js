import {
  lesson,
  p,
  note,
  code,
  html,
  table,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m24-import-maps-and-patterns",
  n: 92,
  module: 24,
  title: "Import maps, module caching and project structure",
  subtitle: "Import maps, ESM/CJS interop, tree shaking concept and multi-module projects.",
  intro:
    "In real projects, you rarely write full URLs for every third-party library, and you expect a shared module to execute only once even if ten files import it. Import maps, module caching, and tree shaking make ESM practical at scale.",
  objectives: [
    "Map bare specifiers in browsers using <script type=\"importmap\">",
    "Understand module singleton caching (modules evaluate once per URL)",
    "Compare ES Modules and legacy CommonJS (require/module.exports)",
    "Explain why static ESM enables tree shaking",
  ],
  parts: [
    part(
      "01",
      "Browser import maps",
      3,
      p(
        "Browsers natively reject bare specifiers like `import dayjs from 'dayjs'` unless an **import map** tells the browser which URL `'dayjs'` resolves to—no bundler required."
      ),
      html(
        `<script type="importmap">
{
  "imports": {
    "dayjs": "https://cdn.jsdelivr.net/npm/dayjs@1/+esm",
    "@app/": "/src/"
  }
}
</script>
<script type="module">
  import dayjs from "dayjs";
  import { formatPrice } from "@app/money.js";
</script>`
      )
    ),
    part(
      "02",
      "Module caching (singletons by default)",
      2,
      p(
        "Every ES module is evaluated **at most once** per resolved URL/specifier. Subsequent `import` calls from any file receive the cached module namespace object—making modules a natural way to share singletons."
      ),
      code(
        `const url = "data:text/javascript," + encodeURIComponent(
  "globalThis.__loads = (globalThis.__loads || 0) + 1; export const n = globalThis.__loads;"
);

const first = await import(url);
const second = await import(url);
console.log(first === second, first.n, second.n);`,
        `true 1 1`
      )
    ),
    part(
      "03",
      "ESM vs CommonJS and tree shaking",
      3,
      p(
        "Node.js historically used **CommonJS (`require`/`module.exports`)**, which is synchronous and dynamic. ESM is asynchronous, static, and supports **tree shaking**—bundlers can drop unused exports at build time because imports/exports cannot be mutated dynamically."
      ),
      table(
        ["Feature", "ES Modules (ESM)", "CommonJS (CJS)"],
        ["Syntax", "import / export", "require() / module.exports"],
        ["Binding", "Live read-only reference", "Shallow value copy at require() time"],
        ["Loading", "Async parse/link/evaluate", "Synchronous execution"],
        ["Tree shaking", "Yes (static structure)", "Limited (dynamic exports)"],
        ["Top-level await", "Supported", "Not supported"]
      ),
      note(
        "ESM/CJS interop in Node.js",
        "In Node.js, ESM files can import CommonJS modules (the CJS module.exports becomes the default export). In Node 22/24+, require(esm) also works for synchronous ES modules without top-level await."
      )
    ),
  ],
  mistakes: [
    {
      title: "Placing <script type=\"importmap\"> after <script type=\"module\">",
      body: "In HTML, the import map must appear before any module script that imports those mapped specifiers.",
    },
    {
      title: "Expecting a module to re-run its top-level code on each import",
      body: "Top-level code runs once when first imported; export a factory function if callers need fresh instances.",
    },
  ],
  exercises: [
    ex(
      "m24-e3",
      "code",
      "Verify module caching",
      "Write `async function importTwice(source)` that dynamically imports the same `data:text/javascript` module URL twice and returns `{ sameNamespace: a === b, a, b }`.",
      `async function importTwice(source) {
  // import same URL twice and compare references
}`,
      `true`,
      [
        "Build `const url = 'data:text/javascript,' + encodeURIComponent(source)` once.",
        "Await `import(url)` twice and compare `a === b`.",
      ],
      `export async function importTwice(source) {
  const url = "data:text/javascript," + encodeURIComponent(source);
  const a = await import(url);
  const b = await import(url);
  return { sameNamespace: a === b, a, b };
}

const res = await importTwice("export const x = 42;");
console.log(res.sameNamespace);`,
      "Because the module registry caches by resolved URL, both dynamic imports resolve to the exact same Module Namespace Object.",
      {
        starter: `export async function importTwice(source) {
  // TODO
}`,
        packCode: `export async function importTwice(source) {
  const url = "data:text/javascript," + encodeURIComponent(source);
  const a = await import(url);
  const b = await import(url);
  return { sameNamespace: a === b, a, b };
}`,
        tests: `return (async () => {
  const res = await ex.importTwice("export const id = Math.random();");
  assert.equal(res.sameNamespace, true);
  assert.equal(res.a.id, res.b.id);
})();`,
      }
    ),
  ],
  takeaways: [
    "Import maps let browsers resolve bare specifiers without a bundler.",
    "ES modules are cached per URL and evaluated only once.",
    "Static ESM structure enables tree shaking and live bindings, unlike CommonJS.",
  ],
  next: {
    id: "m24-review",
    title: "Module 24 review: modular utility library",
    why: "Review ESM syntax, live bindings, phases, and import maps with a mini project and quiz.",
  },
});
