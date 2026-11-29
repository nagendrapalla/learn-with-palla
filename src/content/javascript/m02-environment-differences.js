// JavaScript course, Module 2, Lesson 9: Node.js vs browser: what differs and why.
import { lesson, p, table, ul, t, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m02-environment-differences",
  n: 9,
  module: 2,
  title: "Node.js vs browser: what differs and why",
  subtitle: "Available globals, module systems, file access and runtime-specific APIs",
  intro:
    "Both Chrome and Node.js run the V8 JavaScript engine, yet a script written for one can fail in the other if it relies on host-specific APIs. Knowing what is core JavaScript vs host API saves hours of confusion.",
  objectives: [
    "Distinguish ECMAScript standard built-ins from Web APIs and Node.js built-ins",
    "Know which APIs are shared today (`fetch`, `URL`, `console`, `structuredClone`, `crypto`)",
    "Write runtime-agnostic helper functions without coupling to `window` or `node:fs`",
  ],
  parts: [
    {
      id: "comparison",
      short: "Comparison",
      title: "What belongs to the language vs the host",
      minutes: 3,
      blocks: [
        p("JavaScript's core standard (ECMAScript) defines primitives, objects, arrays, `Map`, `Set`, `Promise`, `JSON`, `Math`, and `RegExp`. Everything else is supplied by the **host environment**:"),
        table(
          ["Category", "Browser", "Node.js 20+"],
          ["DOM (`document`, `HTMLElement`)", "Yes", "No"],
          ["Browser Storage (`localStorage`, `cookie`)", "Yes", "No"],
          ["Filesystem & OS (`node:fs`, `node:path`, `process`)", "No", "Yes"],
          ["Shared Web Standards (`fetch`, `URL`, `crypto`, `TextEncoder`)", "Yes", "Yes"],
        ),
        code('const url = new URL("https://example.com/learn?topic=js");\nconsole.log(url.hostname);\nconsole.log(url.searchParams.get("topic"));', "example.com\njs", { filename: "shared-url.mjs" }),
      ],
    },
    {
      id: "portable-code",
      short: "Portable code",
      title: "Keeping core logic portable",
      minutes: 2,
      blocks: [
        p("Modern Node.js has adopted many Web Standard APIs (`fetch`, `URL`, `URLSearchParams`, `AbortController`, `structuredClone`, `WebCrypto`), so more code than ever works identically in both places."),
        note("Rule for clean separation", "Keep business logic in pure functions that accept strings, numbers, arrays or objects, and keep `document` or `node:fs` calls at the outer edge."),
      ],
    },
  ],
  mistakes: [
    t("Importing `node:fs` in a browser script", "Browsers have no access to the user's local filesystem via `node:fs` for security reasons."),
    t("Assuming `localStorage` exists in Node.js", "`localStorage` is a browser Web Storage API and is `undefined` in Node.js."),
  ],
  exercises: [
    ex(
      "predict-url-api", "predict", "Shared URL API",
      "Decide what `URL` and `URLSearchParams` print in Node.js.",
      'const u = new URL("https://learnwithpalla.in/javascript?m=2");\nconsole.log(u.pathname);\nconsole.log(u.searchParams.get("m"));',
      "/javascript\n2",
      ["`URL` is a standard API available in both browsers and Node.js."],
      'const u = new URL("https://learnwithpalla.in/javascript?m=2");\nconsole.log(u.pathname);\nconsole.log(u.searchParams.get("m"));',
      "`u.pathname` is `/javascript` and `u.searchParams.get(\"m\")` is `\"2\"`.",
    ),
    ex(
      "predict-text-encoder", "predict", "TextEncoder byte length",
      "`TextEncoder` is available in both browsers and Node.js. What does it print for `\"JS\"`?",
      'const bytes = new TextEncoder().encode("JS");\nconsole.log(bytes.length, bytes[0], bytes[1]);',
      "2 74 83",
      ["UTF-8 ASCII codes: `'J'` is 74 and `'S'` is 83."],
      'const bytes = new TextEncoder().encode("JS");\nconsole.log(bytes.length, bytes[0], bytes[1]);',
      "`TextEncoder.encode` returns a `Uint8Array` of UTF-8 bytes.",
    ),
    ex(
      "fix-storage-guard", "fix", "Guard a browser-only global",
      "This script crashes in Node.js when checking `localStorage`. Guard it with `typeof localStorage !== \"undefined\"` so it prints `no storage`.",
      'const hasStorage = localStorage !== undefined;\nconsole.log(hasStorage ? "ok" : "no storage");',
      "no storage",
      ["Use `typeof localStorage !== \"undefined\"`."],
      'const hasStorage = typeof localStorage !== "undefined";\nconsole.log(hasStorage ? "ok" : "no storage");',
      "`typeof` checks whether a global identifier exists without throwing `ReferenceError`.",
      { verify: false, reason: "Starter code throws ReferenceError in Node.js on purpose." },
    ),
    ex(
      "complete-query-param", "complete", "Read a query parameter",
      "Replace `___` so `getParam(urlStr, key)` extracts the parameter value using `URL`.",
      'function getParam(urlStr, key) {\n  return new URL(urlStr).___ .get(key);\n}\nconsole.log(getParam("https://a.test/?lang=js", "lang"));',
      "js",
      ["The property on `URL` is `searchParams`."],
      'function getParam(urlStr, key) {\n  return new URL(urlStr).searchParams.get(key);\n}\nconsole.log(getParam("https://a.test/?lang=js", "lang"));',
      "`new URL(urlStr).searchParams` returns a `URLSearchParams` instance.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-add-query", "build", "Append query params portably",
      "Write `withQuery(baseUrl, key, value)` that uses `URL` to set a query parameter and return the resulting `.href` string.",
      'function withQuery(baseUrl, key, value) {\n  return "";\n}\n\nconsole.log(withQuery("https://example.com/api", "page", "3"));',
      "https://example.com/api?page=3",
      ["Create `const u = new URL(baseUrl);`, call `u.searchParams.set(key, value);`, and return `u.href`."],
      'function withQuery(baseUrl, key, value) {\n  const u = new URL(baseUrl);\n  u.searchParams.set(key, value);\n  return u.href;\n}\n\nconsole.log(withQuery("https://example.com/api", "page", "3"));',
      "Using `URL` avoids brittle string concatenation with `?` and `&`.",
      {
        starter: 'export function withQuery(baseUrl, key, value) {\n  return "";\n}',
        packCode: 'export function withQuery(baseUrl, key, value) {\n  const u = new URL(baseUrl);\n  u.searchParams.set(key, value);\n  return u.href;\n}',
        tests: 'assert.equal(ex.withQuery("https://example.com/api", "page", "3"), "https://example.com/api?page=3");',
      },
    ),
    ex(
      "challenge-env-caps", "challenge", "Build a capability report",
      "Write `capabilities()` returning an object `{ hasFetch: boolean, hasDom: boolean, hasProcess: boolean }` using `typeof` checks.",
      'function capabilities() {\n  return {};\n}\n\nconsole.log(JSON.stringify(capabilities()));',
      '{"hasFetch":true,"hasDom":false,"hasProcess":true}',
      ["Check `typeof fetch !== \"undefined\"`, `typeof document !== \"undefined\"`, and `typeof process !== \"undefined\"`."],
      'function capabilities() {\n  return {\n    hasFetch: typeof fetch !== "undefined",\n    hasDom: typeof document !== "undefined",\n    hasProcess: typeof process !== "undefined",\n  };\n}\n\nconsole.log(JSON.stringify(capabilities()));',
      "Capability detection lets libraries adapt gracefully to browsers, Workers, and Node.js.",
      {
        starter: 'export function capabilities() {\n  return {};\n}',
        packCode: 'export function capabilities() {\n  return {\n    hasFetch: typeof fetch !== "undefined",\n    hasDom: typeof document !== "undefined",\n    hasProcess: typeof process !== "undefined",\n  };\n}',
        tests: 'assert.deepEqual(ex.capabilities(), { hasFetch: true, hasDom: false, hasProcess: true });',
      },
    ),
  ],
  takeaways: [
    "ECMAScript provides core types and built-ins; browsers add DOM/storage, and Node.js adds OS/filesystem APIs.",
    "Shared Web Standards like `URL`, `fetch`, `TextEncoder`, and `structuredClone` work in both Node.js and browsers.",
  ],
  next: { id: "m02-review", connection: "Review Module 2 with the EnvProbe mini project and 15-question quiz." },
  references: [
    { title: "Node.js Web Standards Compatibility", author: "Node.js Documentation", url: "https://nodejs.org/api/globals.html", note: "Globals shared between Node.js and browsers." },
  ],
});
