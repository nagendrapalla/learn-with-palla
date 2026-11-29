import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m39-review",
  module: 39,
  title: "Module 39 review: secure note storage",
  intro:
    "In Module 39 you learned how to close XSS sinks (textContent, URL protocol allowlists, CSP, Trusted Types), block prototype pollution, harden cookies/tokens, and encrypt data with SubtleCrypto AES-GCM.",
  objectives: [
    "Eliminate XSS and `javascript:` URL injection in DOM code",
    "Block `__proto__`, `constructor`, and `prototype` in object utilities",
    "Use `crypto.getRandomValues()` and `crypto.subtle` correctly",
  ],
  ids: [
    "m39-xss",
    "m39-prototype-pollution",
    "m39-secure-storage",
    "m39-subtle-crypto",
  ],
  notes: {
    "m39-xss": "textContent vs innerHTML, http/https URL allowlist, CSP and Trusted Types.",
    "m39-prototype-pollution": "Blocking __proto__/constructor/prototype, Object.hasOwn, SameSite + CSRF + SRI.",
    "m39-secure-storage": "HttpOnly/Secure/SameSite cookies, crypto.getRandomValues vs Math.random, npm ci.",
    "m39-subtle-crypto": "SHA-256 digest, PBKDF2 key derivation, AES-GCM with fresh random 12-byte IV.",
  },
  project: {
    short:
      "Build a SecureNotes crypto helper that encrypts and decrypts UTF-8 note text with AES-GCM and a fresh 12-byte IV per save.",
    block: {
      title: "SecureNotes",
      description:
        "Encrypt and decrypt sensitive text cleanly with Web Crypto AES-GCM.",
      ...code(
        `async function encryptText(key, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(text);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
  return { iv, cipher };
}

async function decryptText(key, { iv, cipher }) {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
  return new TextDecoder().decode(plain);
}

const key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
const sealed = await encryptText(key, "Top secret");
console.log(await decryptText(key, sealed));`,
        `Top secret`
      ),
    },
  },
  real: {
    lead: "Defence-in-depth—combining safe DOM APIs, CSP, HttpOnly cookies, and SubtleCrypto—protects users even when one layer slips.",
    helps: [
      "Prevent account takeover via XSS by keeping tokens in HttpOnly cookies + enforcing CSP",
      "Stop JSON merge gadgets by rejecting `__proto__`, `constructor`, and `prototype`",
      "Encrypt offline client vaults safely with PBKDF2 + AES-GCM",
    ],
    title: "Hardening user-submitted links and markdown",
    text: "Even after rendering text safely with textContent, checking `new URL(href).protocol` against `https:`/`http:` blocks `javascript:` link execution.",
    takeaway: "Validate URLs, block pollution keys, keep sessions in HttpOnly cookies, and use Web Crypto.",
    tryIt: [
      "Run the AES-GCM encrypt/decrypt snippet in Node.js 24 and test flipping one byte of `cipher` to observe tamper detection.",
    ],
  },
  quiz: [
    q(
      "apply",
      "Which DOM assignment is safe against HTML/script injection for untrusted user text?",
      ["el.innerHTML = text", "el.outerHTML = text", "el.textContent = text", "el.insertAdjacentHTML('beforeend', text)"],
      2,
      "textContent treats strings as plain text without parsing HTML."
    ),
    q(
      "understand",
      "Why is `<a href={userUrl}>` still dangerous even if `<` and `>` are HTML-escaped?",
      [
        "Browsers execute `javascript:...` URLs when clicked",
        "href runs CSS",
        "Escape breaks HTTPS",
        "Anchors evaluate JSON",
      ],
      0,
      "Validate `new URL(userUrl).protocol` against `'https:'` and `'http:'`."
    ),
    q(
      "recall",
      "Which three property keys MUST be blocked in recursive object-merge or path-setter helpers to prevent prototype pollution?",
      [
        "toString, valueOf, length",
        "__proto__, constructor, prototype",
        "id, name, role",
        "get, set, has",
      ],
      1,
      "Blocking all three prevents reaching `Object.prototype` via either `__proto__` or `constructor.prototype`."
    ),
    q(
      "recall",
      "What does Subresource Integrity (`integrity=\"sha384-...\"` on `<script>`) protect against?",
      [
        "Slow networks",
        "Tampered or compromised third-party CDN scripts",
        "Prototype pollution",
        "CSRF",
      ],
      1,
      "SRI refuses to execute a script whose cryptographic hash does not match the `integrity` attribute."
    ),
    q(
      "understand",
      "Why is `Math.random()` unsafe for generating session tokens or password-reset codes?",
      [
        "It returns strings",
        "It is a non-cryptographic PRNG whose output can be predicted from observed values",
        "It only works in browsers",
        "It blocks the event loop",
      ],
      1,
      "Use `crypto.getRandomValues()` or `crypto.randomUUID()` for security tokens."
    ),
    q(
      "recall",
      "Which HTTP cookie attribute prevents JavaScript (`document.cookie`) from reading a session cookie?",
      ["Secure", "SameSite=Lax", "HttpOnly", "Max-Age"],
      2,
      "HttpOnly hides the cookie from client-side JavaScript."
    ),
    q(
      "understand",
      "What does `SameSite=Lax` on a cookie defend against?",
      ["XSS", "Cross-Site Request Forgery (CSRF) on cross-origin state-changing requests", "SQL injection", "Prototype pollution"],
      1,
      "SameSite restricts browsers from attaching cookies on cross-site subrequests/POSTs."
    ),
    q(
      "recall",
      "What happens if you reuse the same 12-byte IV with the same key in AES-GCM?",
      [
        "Encryption becomes faster",
        "Confidentiality and authentication guarantees of AES-GCM are catastrophically broken",
        "SubtleCrypto throws SyntaxError",
        "Nothing",
      ],
      1,
      "Always generate a fresh random 12-byte IV via `crypto.getRandomValues(new Uint8Array(12))` for each encryption."
    ),
    q(
      "understand",
      "Why shouldn't you use raw `crypto.subtle.digest('SHA-256', password)` to hash user passwords?",
      [
        "SHA-256 is not deterministic",
        "SHA-256 is too fast and lacks per-user salt/work factor, making brute-force cracking easy; use PBKDF2/Argon2/scrypt",
        "SHA-256 only hashes numbers",
        "SubtleCrypto lacks SHA-256",
      ],
      1,
      "Passwords require a slow, salted Key Derivation Function (KDF)."
    ),
    q(
      "recall",
      "What does the browser `Trusted Types` API enforce via CSP (`require-trusted-types-for 'script'`)?",
      [
        "TypeScript compilation at runtime",
        "Raw strings cannot be assigned to dangerous DOM sinks like `innerHTML` unless wrapped by an audited policy",
        "HTTPS-only cookies",
        "JSON schema validation",
      ],
      1,
      "Trusted Types locks down DOM XSS sinks at the browser engine level."
    ),
    q(
      "understand",
      "Why is `CORS` (`Access-Control-Allow-Origin`) NOT a complete CSRF defence by itself?",
      [
        "Browsers still send cookies on simple cross-origin HTML form POSTs without a CORS preflight",
        "CORS disables HTTPS",
        "CORS only applies to images",
        "CORS blocks SameSite cookies",
      ],
      0,
      "Simple cross-origin form POSTs still fire; use SameSite cookies + anti-CSRF tokens."
    ),
    q(
      "apply",
      "Which command installs exact dependency versions from `package-lock.json` in CI without modifying the lockfile?",
      ["npm install --latest", "npm ci", "npm audit fix --force", "npm update"],
      1,
      "`npm ci` performs a clean, deterministic install strictly from `package-lock.json`."
    ),
    q(
      "recall",
      "In browsers, on what origins is `crypto.subtle` available?",
      [
        "Any HTTP or HTTPS page",
        "Secure contexts only (HTTPS or `http://localhost`)",
        "Only inside Web Workers",
        "Only with COOP/COEP",
      ],
      1,
      "Web Crypto `crypto.subtle` is restricted to secure contexts."
    ),
    qs(
      "You encrypt data with AES-GCM and someone flips 1 bit of the ciphertext before calling `crypto.subtle.decrypt()`.",
      "What does `crypto.subtle.decrypt()` do?",
      [
        "Returns garbled text",
        "Rejects with OperationError because AES-GCM verifies the authentication tag",
        "Returns null",
        "Silently ignores the bit flip",
      ],
      1,
      "AES-GCM is authenticated encryption; any tampering causes decryption to reject."
    ),
    q(
      "understand",
      "Why does `Object.create(null)` help prevent prototype pollution in key-value maps?",
      [
        "It freezes all values",
        "It has no `Object.prototype` (`__proto__` is not an inherited accessor), so keys cannot pollute `Object.prototype`",
        "It encrypts keys",
        "It rejects strings",
      ],
      1,
      "Null-prototype objects isolate untrusted dictionary keys from `Object.prototype`."
    ),
  ],
  takeaways: [
    "Close XSS with `textContent`, URL protocol allowlists, CSP, and Trusted Types.",
    "Block `__proto__`, `constructor`, and `prototype` in merge/path helpers.",
    "Use `crypto.getRandomValues()` and `crypto.subtle` (fresh IVs, slow salted KDFs).",
  ],
  next: {
    id: "m39-interview",
    title: "Module 39 interview questions",
    why: "Practise answering XSS, CSP, prototype pollution, and SubtleCrypto interview questions.",
  },
});
