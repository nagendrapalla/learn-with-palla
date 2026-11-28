import { overview } from "./_kit.js";

export default overview({
  id: "m30-overview", module: 30,
  title: "Module 30: Advanced Security",
  subtitle: "Hashing, passwords, signed tokens, injection, safe loading and defence in depth",
  intro: "Module 30 teaches you to write Python that holds up against hostile input. By the end you can store passwords properly, sign data and tokens, prevent SQL, path, HTML and eval injection, extract archives safely, keep secrets out of the wrong places, and think in layers of defence.",
  objectives: ["Hash passwords with a salt and a slow function, and compare secrets in constant time", "Generate unguessable values with the secrets module", "Sign and verify data and tokens with HMAC, with an expiry", "Prevent injection with parameters, path checks, escaping and literal_eval", "Extract archives safely, and limit input sizes", "Apply defence in depth"],
  fits: "A feature that works is not finished until it works against someone who is trying to break it. The tools are small, and standard, and the habits matter more than the tools: treat input as untrusted, use the safe API, and never rely on one layer.",
  before: ["m29-overview"], beforeNotes: ["Module 29 comes first. This module relies on subprocess, files, and the idea of untrusted input from outside."],
  ids: ["m30-hashing-passwords", "m30-tokens-signing", "m30-injection", "m30-safe-loading", "m30-review", "m30-interview"],
  notes: ["hashlib, salts, pbkdf2 and scrypt, compare_digest and secrets.", "HMAC, signed tokens, expiry and key handling.", "SQL, path, HTML and eval injection, and validation.", "Archives, secrets, limits, dependencies and defence in depth.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["A note on scope", "This module teaches the habits and the tools of the standard library. In production, prefer vetted libraries and current guidance for password hashing, tokens and encryption, and have security-critical code reviewed."],
  takeaways: ["Module 30 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m30-hashing-passwords", connection: "Start with the foundation: hashes, passwords and randomness." },
});
