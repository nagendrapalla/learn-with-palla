import { overview } from "./_kit.js";

export default overview({
  id: "m39-overview",
  module: 39,
  title: "Module 39: JavaScript Security",
  subtitle: "XSS, CSRF, prototype pollution, CSP, Trusted Types, SubtleCrypto and secure storage.",
  intro:
    "Frontend and Node.js JavaScript code sits directly on the trust boundary between untrusted user input, third-party scripts, and sensitive user sessions. Defending against XSS, prototype pollution, CSRF, and weak client-side cryptography is essential for production engineering.",
  fits:
    "Builds on DOM/Storage (Modules 27, 29) and Prototype internals (Module 34) to harden applications against real-world attacks.",
  objectives: [
    "Prevent Cross-Site Scripting (XSS) with safe DOM APIs, Content-Security-Policy (CSP), and Trusted Types",
    "Defend object merge/path helpers against Prototype Pollution (`__proto__`, `constructor`)",
    "Apply CSRF defences (SameSite cookies, anti-CSRF tokens) and Subresource Integrity (SRI)",
    "Hash, sign, and encrypt data properly using the Web Crypto API (`crypto.subtle`)",
  ],
  ids: [
    "m39-xss",
    "m39-prototype-pollution",
    "m39-secure-storage",
    "m39-subtle-crypto",
    "m39-review",
    "m39-interview",
  ],
  notes: {
    "m39-xss": "innerHTML vs textContent, eval/Function risks, CSP headers and Trusted Types.",
    "m39-prototype-pollution": "Prototype pollution exploits, key blocklists, Object.create(null), CSRF and SRI.",
    "m39-secure-storage": "HttpOnly/Secure/SameSite cookies vs localStorage and supply-chain hygiene.",
    "m39-subtle-crypto": "Web Crypto API: SHA-256 digest, AES-GCM encryption and PBKDF2 key derivation.",
    "m39-review": "SecureNotes mini project, real-world XSS/pollution case and 15-question quiz.",
    "m39-interview": "Interview Q&A on XSS, CSP, prototype pollution, SubtleCrypto and cookies.",
  },
  aside: [
    "Never roll your own crypto",
    "Use `crypto.getRandomValues()` (never `Math.random()`) for tokens and IVs, and use `crypto.subtle` (Web Crypto API) for hashing, HMAC, and AES-GCM.",
  ],
  takeaways: [
    "Avoid innerHTML, document.write, and eval/new Function on untrusted strings; enforce CSP + Trusted Types.",
    "Block `__proto__`, `constructor`, and `prototype` keys in recursive merge/path utilities.",
    "Keep session credentials in HttpOnly, Secure, SameSite cookies.",
  ],
  next: {
    id: "m39-xss",
    title: "XSS vectors and safe DOM APIs",
    why: "Start by closing Cross-Site Scripting sinks in the DOM and locking down script execution with CSP.",
  },
});
