import {
  lesson,
  p,
  note,
  warn,
  code,
  table,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m29-storage",
  n: 108,
  module: 29,
  title: "localStorage, sessionStorage and cookies",
  subtitle: "Web Storage API, storage events, cookie attributes and secure vs HTTP-only.",
  intro:
    "Browsers offer three built-in key-value mechanisms for persisting small data: localStorage, sessionStorage, and HTTP cookies. Picking the wrong one can either lose user state too early or expose session tokens to XSS.",
  objectives: [
    "Use localStorage and sessionStorage with JSON serialization safely",
    "Listen to cross-tab updates via the window 'storage' event",
    "Compare localStorage, sessionStorage, and cookies (HttpOnly, Secure, SameSite)",
  ],
  parts: [
    part(
      "01",
      "localStorage vs sessionStorage vs cookies",
      3,
      table(
        ["Mechanism", "Lifetime", "Capacity", "Sent with HTTP requests?"],
        ["localStorage", "Persists across browser restarts", "~5–10 MB per origin", "No"],
        ["sessionStorage", "Cleared when tab/window closes", "~5 MB per tab/origin", "No"],
        ["Cookies", "Expires / Max-Age (or session)", "~4 KB per cookie", "Yes (automatically)"]
      ),
      code(
        `const prefs = { theme: "dark", fontSize: 16 };
localStorage.setItem("prefs", JSON.stringify(prefs));

const saved = JSON.parse(localStorage.getItem("prefs") ?? "null");
console.log(saved?.theme);`,
        undefined,
        { verify: false, reason: "Requires a browser environment; cannot run in Node.js." }
      )
    ),
    part(
      "02",
      "Cross-tab sync and cookie security",
      3,
      p(
        "When one tab mutates `localStorage`, all **other** open tabs on the same origin receive a `'storage'` event on `window` (`event.key`, `event.newValue`). For authentication sessions, prefer server-set **`HttpOnly; Secure; SameSite=Lax`** cookies so JavaScript cannot read the token even if an XSS bug occurs."
      ),
      warn(
        "Always wrap JSON.parse and setItem in try/catch",
        "Corrupted storage strings throw SyntaxError in JSON.parse, and private-browsing/full storage throws QuotaExceededError on setItem."
      ),
      note(
        "Never store secrets in localStorage",
        "Any third-party script or XSS payload on your origin can read localStorage.getItem(...). Keep UI preferences and drafts in localStorage; keep session secrets in HttpOnly cookies."
      )
    ),
  ],
  mistakes: [
    {
      title: "Storing objects directly without JSON.stringify",
      body: "localStorage.setItem('user', { name: 'Ada' }) converts the object to '[object Object]'. Always serialize with JSON.stringify and parse with JSON.parse.",
    },
    {
      title: "Expecting window 'storage' event to fire in the same tab",
      body: "The 'storage' event only fires in OTHER tabs/windows of the same origin, not the tab that called setItem().",
    },
  ],
  exercises: [
    ex(
      "m29-e1",
      "code",
      "Safe JSON storage helper",
      "Write `readJsonStorage(key, fallback, storage = localStorage)` that safely reads and parses JSON from `storage.getItem(key)`, returning `fallback` if the key is missing or contains invalid JSON.",
      `function readJsonStorage(key, fallback, storage = localStorage) {
  // safe getItem + JSON.parse
}`,
      undefined,
      [
        "Read `const raw = storage.getItem(key)` and return `fallback` if `raw === null`.",
        "Wrap `JSON.parse(raw)` in `try/catch` and return `fallback` on error.",
      ],
      `function readJsonStorage(key, fallback, storage = localStorage) {
  const raw = storage.getItem(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}`,
      "Returning fallback when raw === null or JSON.parse throws prevents corrupted localStorage from crashing the app on startup.",
      { verify: false, reason: "Requires a browser environment; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Web Storage stores strings only—serialize with JSON and guard with try/catch.",
    "sessionStorage is per-tab; localStorage is shared per-origin and syncs via 'storage' events.",
    "Use HttpOnly + Secure + SameSite cookies for session tokens, not localStorage.",
  ],
  next: {
    id: "m29-fetch",
    title: "Fetch API: requests, responses and error handling",
    why: "Next, load and send remote data cleanly with fetch(), Response.ok, and AbortSignal.",
  },
});
