import { overview } from "./_kit.js";

export default overview({
  id: "m45-overview",
  module: 45,
  title: "Module 45: JavaScript Before ES6",
  subtitle: "ES3/ES5 foundations, var-only scope, pre-module patterns, callback async and the jQuery era.",
  intro:
    "Before ES2015 rewrote the rules, JavaScript developers had only `var`, IIFEs, `arguments`, prototype chains, and callbacks. Understanding these patterns is essential for reading legacy code, passing senior interviews, and appreciating why every ES6 feature exists.",
  fits:
    "Opens Level 4 by grounding the ECMAScript evolution story in what developers actually used before 2015, so every new feature in later modules makes sense as a deliberate improvement.",
  objectives: [
    "Explain ES3 and ES5 baseline features, strict mode, and the Object.create() pattern",
    "Identify IIFE namespacing, AMD, CommonJS, and callback-async patterns in legacy code",
    "Describe jQuery's historical role, polyfilling strategies, and feature detection",
  ],
  ids: [
    "m45-es3-es5",
    "m45-pre-module-and-async",
    "m45-jquery-and-compat",
    "m45-review",
    "m45-interview",
  ],
  notes: {
    "m45-es3-es5": "1999–2009 baseline, ES5 strict mode, Object.create and new APIs.",
    "m45-pre-module-and-async": "IIFE namespacing, RequireJS, Node CommonJS, callback pyramid and Deferred objects.",
    "m45-jquery-and-compat": "jQuery's historical role, Modernizr, polyfill.io and legacy IE considerations.",
    "m45-review": "ES5Moderniser mini project, real-world case and 15-question quiz.",
    "m45-interview": "Interview Q&A on pre-ES6 patterns, AMD vs CommonJS and callback hell.",
  },
  aside: [
    "Why study old JavaScript?",
    "Most production codebases still contain pre-ES6 code paths or dependencies. Senior interviews always include 'explain how X worked before ES6'.",
  ],
  takeaways: [
    "ES5 introduced strict mode, `Object.create`, `Object.defineProperty`, and array iteration methods.",
    "IIFEs, the module pattern, and AMD/CommonJS solved the lack of native modules.",
    "Understanding callback pyramid of doom clarifies exactly why Promises and async/await were added.",
  ],
  next: {
    id: "m45-es3-es5",
    title: "ES3 and ES5: the foundation JavaScript ran on",
    why: "Start with the ES3/ES5 baseline — strict mode, Object.create, and the APIs every browser has shipped since 2009.",
  },
});
