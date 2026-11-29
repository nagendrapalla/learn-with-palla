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
  id: "m39-subtle-crypto",
  n: 152,
  module: 39,
  title: "SubtleCrypto: hashing, signing and encryption",
  subtitle: "Web Crypto API: digest, sign/verify, encrypt/decrypt and key derivation.",
  intro:
    "The Web Crypto API (`crypto.subtle`) provides hardware-accelerated, audited cryptographic primitives—SHA-256 hashing, HMAC signing, PBKDF2 key derivation, and AES-GCM authenticated encryption—built directly into both modern browsers and Node.js.",
  objectives: [
    "Hash UTF-8 text with `crypto.subtle.digest('SHA-256', bytes)`",
    "Derive encryption keys from passwords with PBKDF2 + random salt",
    "Encrypt and authenticate data with AES-GCM and a fresh random 12-byte IV",
  ],
  parts: [
    part(
      "01",
      "SHA-256 hashing with crypto.subtle.digest",
      3,
      p(
        "`crypto.subtle` operates on `ArrayBuffer` / `Uint8Array` views, so encode strings first with `new TextEncoder().encode(str)`."
      ),
      code(
        `async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hashBuffer), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}

console.log(await sha256Hex("hello"));`,
        `2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824`
      )
    ),
    part(
      "02",
      "Authenticated encryption with AES-GCM",
      3,
      p(
        "**AES-GCM** provides both confidentiality and integrity (tamper detection). You MUST generate a fresh random 12-byte `iv` via `crypto.getRandomValues(new Uint8Array(12))` for **every** encryption with the same key—reusing an IV breaks AES-GCM security completely."
      ),
      code(
        `const key = await crypto.subtle.generateKey(
  { name: "AES-GCM", length: 256 },
  true,
  ["encrypt", "decrypt"]
);

const iv = crypto.getRandomValues(new Uint8Array(12));
const plaintext = new TextEncoder().encode("secret note");
const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);

console.log(new TextDecoder().decode(decrypted));`,
        `secret note`
      ),
      warn(
        "Never reuse an AES-GCM IV with the same key",
        "Always generate a fresh 12-byte random IV per encrypt() call and store/transmit the IV alongside the ciphertext."
      ),
      note(
        "Secure contexts in browsers",
        "In browsers, `crypto.subtle` is only exposed on HTTPS (or `http://localhost`)."
      )
    ),
  ],
  mistakes: [
    {
      title: "Hardcoding a constant IV like `new Uint8Array(12)` for AES-GCM",
      body: "Reusing the same IV with the same key leaks plaintext XORs and breaks authentication.",
    },
    {
      title: "Using raw SHA-256 instead of PBKDF2 / Argon2 / scrypt for passwords",
      body: "Fast hashes like SHA-256 can be brute-forced at billions of guesses per second. Always use a slow salted KDF (like PBKDF2 with high iterations) for passwords.",
    },
  ],
  exercises: [
    ex(
      "m39-e4",
      "code",
      "SHA-256 digest helper",
      "Write `async function sha256(text)` using `TextEncoder` and `crypto.subtle.digest('SHA-256', ...)` returning the lowercase 64-character hex digest.",
      `async function sha256(text) {
  // hash text with crypto.subtle.digest
}`,
      `2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824`,
      [
        "Encode `text` with `new TextEncoder().encode(text)`.",
        "Await `crypto.subtle.digest('SHA-256', bytes)` and format the `Uint8Array` bytes as 2-char hex.",
      ],
      `export async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

console.log(await sha256("hello"));`,
      "TextEncoder + crypto.subtle.digest works identically in modern browsers and Node.js.",
      {
        starter: `export async function sha256(text) {
  // TODO
}`,
        packCode: `export async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}`,
        tests: `return (async () => {
  assert.equal(
    await ex.sha256("hello"),
    "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
  );
})();`,
      }
    ),
  ],
  takeaways: [
    "crypto.subtle provides audited SHA-256, HMAC, PBKDF2, and AES-GCM in browsers and Node.",
    "Always generate a fresh random 12-byte IV per AES-GCM encryption.",
    "Use slow salted KDFs (PBKDF2), never raw SHA-256, for passwords.",
  ],
  next: {
    id: "m39-review",
    title: "Module 39 review: secure note storage",
    why: "Consolidate XSS, prototype pollution, CSRF, secure randomness, and SubtleCrypto with a mini project and quiz.",
  },
});
