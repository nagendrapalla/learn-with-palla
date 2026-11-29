import { interview, a } from "./_kit.js";

export default interview({
  id: "m39-interview",
  module: 39,
  title: "Module 39 interview questions",
  about: "XSS, CSP, prototype pollution, SubtleCrypto and secure cookies",
  basic: [
    a(
      "What is XSS and how do you prevent it in vanilla JavaScript?",
      "basic",
      "Cross-Site Scripting (XSS) occurs when untrusted input executes as HTML/JS in a user's browser. Prevent it by using `textContent` instead of `innerHTML`, validating `http:`/`https:` on URL `href`s, avoiding `eval()`/`new Function()`, and enforcing strict Content-Security-Policy (CSP) and Trusted Types headers."
    ),
    a(
      "How do HttpOnly and SameSite cookies protect user sessions?",
      "basic",
      "`HttpOnly` prevents JavaScript (`document.cookie`) from reading the token if XSS occurs. `SameSite=Lax` (or `Strict`) prevents browsers from sending the cookie on cross-site state-changing requests, defending against CSRF."
    ),
  ],
  intermediate: [
    a(
      "What is prototype pollution and how do you stop it?",
      "intermediate",
      "Prototype pollution happens when a recursive merge or path-setter utility processes untrusted keys like `__proto__` or `constructor.prototype`, modifying `Object.prototype` globally. Stop it by explicitly rejecting `__proto__`, `constructor`, and `prototype`, checking `Object.hasOwn()`, and using `Object.create(null)` for dictionaries."
    ),
    a(
      "Why must you never reuse an IV in AES-GCM?",
      "intermediate",
      "Reusing an Initialization Vector (IV) with the same key in AES-GCM leaks XOR differences between plaintexts and breaks integrity authentication. Always generate a fresh 12-byte random IV with `crypto.getRandomValues()` per encryption."
    ),
  ],
  advanced: [
    a(
      "How do Content-Security-Policy (CSP) and Trusted Types work together?",
      "advanced",
      "CSP restricts which script origins can load and blocks inline scripts/`eval` as network/execution defence-in-depth. Trusted Types (`require-trusted-types-for 'script'`) complements CSP in the browser DOM by blocking raw strings from ever reaching sinks like `innerHTML` unless passed through an audited sanitization policy."
    ),
  ],
  takeaways: [
    "Always mention URL scheme validation (`javascript:`) alongside `textContent` and CSP.",
    "Block all three pollution keys: `__proto__`, `constructor`, `prototype`.",
    "Know `crypto.getRandomValues` + fresh AES-GCM IVs.",
  ],
  next: {
    id: "m40-overview",
    title: "Module 40: Advanced Language Features",
    why: "Next, master advanced destructuring, tagged templates, modern regex flags, and reading ECMA-262.",
  },
});
