import { lesson, p, note, warn, code, sh, part, ex, table, t } from "./_kit.js";

export default lesson({
  id: "m45-jquery-and-compat",
  n: 180,
  module: 45,
  title: "jQuery as abstraction, polyfilling and feature detection",
  subtitle: "jQuery's historical role, Modernizr, polyfill.io and legacy IE considerations.",
  intro:
    "jQuery (2006) unified a fractured browser landscape — different DOM APIs, XHR implementations, and event systems — behind a single `$()` interface. It also popularised the idea of feature detection over browser sniffing, a practice that survived into the modern era as polyfilling and `caniuse`.",
  objectives: [
    "Explain what problems jQuery solved and why modern browsers made most of it redundant",
    "Distinguish browser/feature sniffing from feature detection",
    "Apply polyfilling strategies: bundled polyfills, polyfill.io, and core-js",
  ],
  parts: [
    part(
      "01",
      "What jQuery solved",
      3,
      p(
        "In 2006, `document.getElementById` behaved differently in IE6 vs Firefox 1.5. `XMLHttpRequest` was `ActiveXObject` in IE. jQuery's `$()` selector, `.ajax()`, and event system ironed out these differences."
      ),
      table(
        ["Problem", "jQuery API", "Modern native equivalent"],
        ["CSS selector query", "`$('.cls')`", "`document.querySelectorAll('.cls')`"],
        ["AJAX request", "`$.ajax({ url })`", "`fetch(url)`"],
        ["Event binding", "`$(el).on('click', fn)`", "`el.addEventListener('click', fn)`"],
        ["DOM ready", "`$(document).ready(fn)`", "`DOMContentLoaded` event or defer script"],
        ["CSS animation", "`$(el).fadeIn()`", "CSS transitions + `classList.add`"]
      ),
      note(
        "You might not need jQuery",
        "The site youmightnotneedjquery.com (2013) catalogued the native equivalent for every common jQuery call. It accelerated the jQuery-removal movement in the 2016–2020 era."
      )
    ),
    part(
      "02",
      "Browser sniffing vs feature detection",
      3,
      p(
        "Browser sniffing checks the User-Agent string (`navigator.userAgent.includes('MSIE')`). Feature detection checks whether the API actually exists before using it — a far more robust strategy."
      ),
      code(
        `// BAD: browser sniffing — brittle and fails with spoofing
// if (navigator.userAgent.includes('MSIE')) { ... }

// GOOD: feature detection
function supportsLocalStorage() {
  try {
    var key = '__test__';
    localStorage.setItem(key, key);
    localStorage.removeItem(key);
    return true;
  } catch (e) {
    return false;
  }
}
// In Node.js there is no localStorage, so it throws
console.log(supportsLocalStorage());`,
        `false`,
        { verify: false, reason: "localStorage does not exist in Node.js; this demonstrates the detection pattern only." }
      ),
      code(
        `// Safe feature detection pattern for any API
var hasPromise = typeof Promise !== 'undefined';
var hasSymbol = typeof Symbol !== 'undefined';
console.log(hasPromise, hasSymbol);`,
        `true true`
      )
    ),
    part(
      "03",
      "Polyfilling strategies",
      3,
      p(
        "A polyfill is code that implements a modern API in environments that lack it. Three main strategies: bundle a polyfill with your app (core-js), load conditionally from a CDN (polyfill.io), or compile-time transpilation (Babel)."
      ),
      code(
        `// Manual polyfill pattern — only add if not present
if (!Array.prototype.includes) {
  Array.prototype.includes = function (searchElement) {
    return this.indexOf(searchElement) !== -1;
  };
}
console.log([1, 2, 3].includes(2));`,
        `true`
      ),
      note(
        "polyfill.io",
        "The polyfill.io CDN inspects the browser's User-Agent and serves only the polyfills that browser needs. Modern browsers get an empty response; IE11 gets the full bundle."
      ),
      note(
        "core-js",
        "core-js is the polyfill library Babel injects when you use `@babel/preset-env` with `useBuiltIns: 'usage'`. It covers virtually the entire ECMAScript standard library."
      )
    ),
    part(
      "04",
      "Legacy IE and the death of IE11",
      2,
      p(
        "Internet Explorer 11 (retired June 2022) was the last holdout requiring polyfills for Promises, `fetch`, `Object.assign`, `WeakMap`, generators, and ES modules. Its retirement freed modern toolchains to target ES2017+ natively."
      ),
      table(
        ["IE11 missing", "Modern default", "Required polyfill"],
        ["Promises", "All modern browsers", "core-js/es.promise"],
        ["fetch", "All modern browsers", "whatwg-fetch"],
        ["`Object.assign`", "All modern browsers", "core-js/es.object.assign"],
        ["ES modules `<script type=module>`", "All modern browsers", "SystemJS or bundling"],
        ["CSS Grid", "All modern browsers", "No polyfill — layout rework required"]
      )
    ),
  ],
  mistakes: [
    {
      title: "Still polyfilling for IE11 in 2024+",
      body: "IE11 reached end-of-life in June 2022. Including IE11 polyfills adds bundle weight for no real users. Check your analytics; if IE11 is under 0.1%, drop the polyfill.",
    },
    {
      title: "Using `$.ajax` in a codebase that already uses `fetch`",
      body: "Including jQuery just for `$.ajax` adds ~30 KB (minified+gzip). `fetch` does the same job natively in every modern browser.",
    },
  ],
  exercises: [
    ex(
      "m45-e4",
      "code",
      "Safe feature detection",
      "Write `hasMethod(obj, name)` that returns `true` if `obj[name]` is a function, `false` otherwise. Test it with `Array.prototype`, `'flat'`, and `Array.prototype`, `'nonExistent'`.",
      `function hasMethod(obj, name) { /* ... */ }`,
      `true\nfalse`,
      [
        "Return `typeof obj[name] === 'function'`.",
        "Call `console.log(hasMethod(Array.prototype, 'flat'))` and `console.log(hasMethod(Array.prototype, 'nonExistent'))`.",
      ],
      `function hasMethod(obj, name) {
  return typeof obj[name] === 'function';
}
console.log(hasMethod(Array.prototype, 'flat'));
console.log(hasMethod(Array.prototype, 'nonExistent'));`,
      "typeof check is the standard feature-detection pattern — it never throws even if the property does not exist.",
      {
        starter: `function hasMethod(obj, name) {
  // return true if obj[name] is a function
}`,
        packCode: `export function hasMethod(obj, name) {
  return typeof obj[name] === 'function';
}`,
        tests: `assert.equal(ex.hasMethod(Array.prototype, 'flat'), true);
assert.equal(ex.hasMethod(Array.prototype, 'nonExistent'), false);
assert.equal(ex.hasMethod({}, 'toString'), true);`,
      }
    ),
  ],
  takeaways: [
    "jQuery solved real browser-inconsistency problems; native APIs have since caught up.",
    "Feature detection (`typeof api !== 'undefined'`) is robust; User-Agent sniffing is brittle.",
    "Polyfilling strategies: manual guards, polyfill.io CDN, and Babel+core-js for compile-time injection.",
  ],
  next: {
    id: "m45-review",
    title: "Module 45 review",
    why: "Consolidate pre-ES6 patterns with a quiz and the ES5Moderniser mini project.",
  },
});
