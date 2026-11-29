import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-password-manager",
  n: 176,
  base: 167,
  module: 44,
  title: "Project 9: Secure password manager UI (SubtleCrypto)",
  subtitle: "Web Crypto API: key derivation, AES-GCM encryption and secure localStorage.",
  intro:
    "Build the cryptographic core of an encrypted client-side vault: derive a 256-bit AES-GCM key from a user's master password using PBKDF2 + a random 16-byte salt, and encrypt/decrypt vault JSON with a fresh random 12-byte IV per save.",
  uses: "Modules 29 (localStorage) and 39 (SubtleCrypto & Security)",
  objectives: [
    "Derive an AES-GCM CryptoKey from a password using `crypto.subtle.deriveKey` (PBKDF2, SHA-256)",
    "Generate a fresh random salt on vault creation and a fresh 12-byte IV on every encrypt",
    "Never persist the master password or raw CryptoKey to localStorage",
  ],
  plan: [
    ol(
      t("Key derivation", "Import password with `importKey('raw', ..., 'PBKDF2')` and derive an AES-GCM key."),
      t("Encrypt/Decrypt", "Encrypt JSON bytes with `{ name: 'AES-GCM', iv }` and store `{ salt, iv, cipher }` base64."),
      t("Error handling", "Wrong master password causes `decrypt` to reject with OperationError.")
    ),
  ],
  project: {
    title: "Encrypted vault crypto",
    description:
      "PBKDF2 key derivation + AES-GCM authenticated encryption using Web Crypto.",
    solution: {
      code: `const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const fromB64 = (str) => Uint8Array.from(atob(str), (c) => c.charCodeAt(0));

async function deriveVaultKey(masterPassword, salt) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(masterPassword),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function lockVault(masterPassword, entries) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveVaultKey(masterPassword, salt);
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(JSON.stringify(entries))
  );
  return JSON.stringify({ salt: toB64(salt), iv: toB64(iv), cipher: toB64(cipher) });
}

async function unlockVault(masterPassword, blobJson) {
  const { salt, iv, cipher } = JSON.parse(blobJson);
  const key = await deriveVaultKey(masterPassword, fromB64(salt));
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromB64(iv) },
    key,
    fromB64(cipher)
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

const sealed = await lockVault("correct-horse-battery", [{ site: "example.com", user: "ada" }]);
console.log(await unlockVault("correct-horse-battery", sealed));`,
      output: `[ { site: 'example.com', user: 'ada' } ]`,
      explanation:
        "PBKDF2 with 100,000 SHA-256 iterations + random salt slows brute-force attacks, while AES-GCM with a fresh IV protects confidentiality and integrity.",
    },
  },
  extend: [
    t("Auto-lock timer", "Clear the unlocked in-memory entries array after 60 seconds of user inactivity."),
    t("localStorage persistence", "Save the JSON ciphertext blob in `localStorage` and build a simple unlock form."),
  ],
  takeaways: [
    "Never store raw passwords—derive a non-extractable CryptoKey with PBKDF2 + random salt.",
    "Always use a fresh 12-byte random IV on every AES-GCM encryption.",
  ],
  next: {
    id: "m44-module-registry",
    title: "Project 10: Lazy-loaded module registry",
    why: "Finish Level 3 by building a lazy dynamic import() registry with WeakMap metadata and Proxy gating.",
  },
});
