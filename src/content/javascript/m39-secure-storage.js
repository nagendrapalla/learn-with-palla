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
  id: "m39-secure-storage",
  n: 151,
  module: 39,
  title: "Secure storage, cookies and dependency security",
  subtitle: "localStorage vs cookies, Secure/SameSite/HttpOnly, npm audit concepts.",
  intro:
    "Security vulnerabilities often come not from exotic zero-days, but from storing secrets in readable browser storage, generating tokens with predictable `Math.random()`, or installing unvetted third-party packages.",
  objectives: [
    "Choose HttpOnly; Secure; SameSite cookies over localStorage for session credentials",
    "Generate cryptographically random IDs/tokens with `crypto.getRandomValues` / `crypto.randomUUID`",
    "Apply supply-chain hygiene (`npm ci`, lockfiles, `npm audit`, minimal dependencies)",
  ],
  parts: [
    part(
      "01",
      "Cryptographic randomness: crypto vs Math.random()",
      3,
      p(
        "`Math.random()` is a fast PRNG (xorshift128+) designed for games and UI jitter—**never** for session IDs, CSRF tokens, or API keys. Use `crypto.randomUUID()` or `crypto.getRandomValues(new Uint8Array(32))`."
      ),
      code(
        `const bytes = new Uint8Array(16);
crypto.getRandomValues(bytes);
const hexToken = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

console.log(hexToken.length, /^[0-9a-f]{32}$/.test(hexToken));`,
        `32 true`
      ),
      warn(
        "Never commit secrets or ship API keys in frontend JS",
        "Anything bundled into client-side JavaScript or stored in localStorage is visible to every user in DevTools. Keep private API keys on your server."
      )
    ),
    part(
      "02",
      "Dependency & supply-chain hygiene",
      2,
      p(
        "In npm projects: commit `package-lock.json`, run `npm ci` in CI for reproducible installs, audit dependencies with `npm audit`, and prefer standard built-in APIs (`fetch`, `URL`, `node:test`, `crypto.subtle`) over tiny unmaintained packages."
      ),
      note(
        "Cookie flags recap",
        "`HttpOnly` hides the cookie from `document.cookie`; `Secure` restricts it to HTTPS; `SameSite=Lax` (or `Strict`) prevents cross-site CSRF on state-changing requests."
      )
    ),
  ],
  mistakes: [
    {
      title: "Using `Math.random().toString(36)` for security tokens",
      body: "Math.random() is predictable and not cryptographically secure. Use `crypto.getRandomValues()` or `crypto.randomUUID()`.",
    },
    {
      title: "Using `eval` or `new Function` to parse config files",
      body: "Always parse data with `JSON.parse()` so code cannot execute during parsing.",
    },
  ],
  exercises: [
    ex(
      "m39-e3",
      "code",
      "Cryptographically random hex token",
      "Write `generateHexToken(byteLength = 16)` using `crypto.getRandomValues` returning a lowercase hex string of length `byteLength * 2`.",
      `function generateHexToken(byteLength = 16) {
  // use crypto.getRandomValues
}`,
      `32 true`,
      [
        "Allocate `const bytes = new Uint8Array(byteLength); crypto.getRandomValues(bytes);`.",
        "Format each byte with `b.toString(16).padStart(2, '0')`.",
      ],
      `export function generateHexToken(byteLength = 16) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

const tok = generateHexToken(16);
console.log(tok.length, /^[0-9a-f]{32}$/.test(tok));`,
      "crypto.getRandomValues draws from the OS CSPRNG, and padStart(2, '0') ensures every byte produces 2 hex chars.",
      {
        starter: `export function generateHexToken(byteLength = 16) {
  // TODO
}`,
        packCode: `export function generateHexToken(byteLength = 16) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}`,
        tests: `const t1 = ex.generateHexToken(16);
const t2 = ex.generateHexToken(16);
assert.equal(t1.length, 32);
assert.match(t1, /^[0-9a-f]{32}$/);
assert.notEqual(t1, t2);`,
      }
    ),
  ],
  takeaways: [
    "Use `crypto.getRandomValues()` / `crypto.randomUUID()`—never `Math.random()`—for security tokens.",
    "Store session credentials in `HttpOnly; Secure; SameSite` cookies.",
    "Minimize third-party dependencies and lock versions with `package-lock.json`.",
  ],
  next: {
    id: "m39-subtle-crypto",
    title: "SubtleCrypto: hashing, signing and encryption",
    why: "Next, hash passwords/data and encrypt payloads using the standard Web Crypto API.",
  },
});
