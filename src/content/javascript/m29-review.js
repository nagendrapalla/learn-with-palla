import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m29-review",
  module: 29,
  title: "Module 29 review: persistent notes app",
  intro:
    "In Module 29 you learned Web Storage vs cookies, fetch() error handling and timeouts, FormData/Blob/URL/URLSearchParams, and SPA routing with the History API.",
  objectives: [
    "Persist JSON state safely in localStorage with fallback handling",
    "Check response.ok and add AbortSignal timeouts to fetch() calls",
    "Use URLSearchParams, FormData, Blob, and History pushState/replaceState",
  ],
  ids: [
    "m29-storage",
    "m29-fetch",
    "m29-formdata-blob",
    "m29-history-and-share",
  ],
  notes: {
    "m29-storage": "localStorage, sessionStorage, cross-tab 'storage' event, HttpOnly cookies.",
    "m29-fetch": "fetch(), response.ok check, Response one-shot stream, AbortSignal.timeout.",
    "m29-formdata-blob": "URL, URLSearchParams, FormData, Blob.text()/arrayBuffer().",
    "m29-history-and-share": "pushState, replaceState, popstate, Location and navigator.share.",
  },
  project: {
    short:
      "Build a PersistentNotes storage + export helper that saves notes in localStorage, exports them as a downloadable JSON Blob, and syncs edits across tabs.",
    block: {
      title: "PersistentNotes",
      description:
        "Safe JSON persistence in localStorage plus Blob export.",
      ...code(
        `const KEY = "notes.v1";

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveNotes(notes) {
  localStorage.setItem(KEY, JSON.stringify(notes));
}

function exportNotesBlob(notes) {
  return new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" });
}`,
        undefined,
        { verify: false, reason: "Requires a browser environment; cannot run in Node.js." }
      ),
    },
  },
  real: {
    lead: "Knowing storage security boundaries and fetch error semantics prevents real production outages and auth leaks.",
    helps: [
      "Prevent 404/500 responses from crashing JSON.parse by checking response.ok",
      "Keep session tokens in HttpOnly cookies instead of XSS-readable localStorage",
      "Build clean shareable filter URLs with URLSearchParams + replaceState",
    ],
    title: "Resilient API client wrapper",
    text: "Wrapping fetch() in a helper that attaches AbortSignal.timeout(8000), checks !res.ok, and parses structured error payloads keeps every caller concise and safe.",
    takeaway: "Validate response.ok, guard JSON.parse on storage, and encode query parameters with URLSearchParams.",
    tryIt: [
      "Run `new URL('/items', 'https://example.com')` and `url.searchParams.set('q', 'a & b')` in Node or DevTools Console.",
    ],
  },
  quiz: [
    q(
      "recall",
      "Which storage mechanism is cleared automatically when the browser tab closes?",
      ["localStorage", "sessionStorage", "IndexedDB", "Persistent cookies"],
      1,
      "sessionStorage is scoped to the browser tab/window session."
    ),
    q(
      "understand",
      "Why should authentication session tokens be stored in `HttpOnly; Secure; SameSite=Lax` cookies rather than `localStorage`?",
      [
        "localStorage only holds 4 KB",
        "JavaScript (including any XSS payload) cannot read HttpOnly cookies",
        "localStorage is cleared on refresh",
        "Cookies are encrypted automatically by JS",
      ],
      1,
      "HttpOnly prevents document.cookie and third-party scripts from reading the token."
    ),
    q(
      "recall",
      "When does `fetch()` reject its Promise?",
      [
        "On HTTP 404 or 500",
        "Only on network failures, CORS blocks, or AbortController aborts",
        "Whenever response.json() is empty",
        "On HTTP 304",
      ],
      1,
      "HTTP 4xx/5xx responses resolve normally with `response.ok === false`."
    ),
    q(
      "apply",
      "What happens if you call `await res.text()` and then `await res.json()` on the same `Response` object?",
      [
        "Both succeed",
        "Throws TypeError: body stream already read",
        "Returns null",
        "Re-fetches the URL",
      ],
      1,
      "Response bodies are single-use streams; use `res.clone()` if you need to read twice."
    ),
    q(
      "understand",
      "Why should you NOT manually set `'Content-Type': 'multipart/form-data'` when sending `FormData` with `fetch()`?",
      [
        "FormData uses JSON",
        "The browser must add the generated `; boundary=...` parameter automatically",
        "fetch() forbids FormData",
        "Headers are read-only",
      ],
      1,
      "Setting Content-Type manually omits the multipart boundary and breaks server parsing."
    ),
    q(
      "recall",
      "Which built-in class automatically percent-encodes query parameter values?",
      ["JSON.stringify", "URLSearchParams", "FormData", "encodeURI"],
      1,
      "URLSearchParams encodes special characters like &, =, and spaces cleanly."
    ),
    q(
      "recall",
      "How do you read the text inside a `Blob` in modern JavaScript?",
      [
        "blob.readSync()",
        "await blob.text()",
        "JSON.parse(blob)",
        "String(blob)",
      ],
      1,
      "Blob.prototype.text() returns a Promise resolving to the UTF-8 string."
    ),
    q(
      "understand",
      "When does the `window` `'storage'` event fire?",
      [
        "In the same tab that called localStorage.setItem()",
        "In OTHER tabs/windows on the same origin when localStorage changes",
        "Only when cookies change",
        "Every time getItem() is called",
      ],
      1,
      "The storage event notifies other same-origin tabs of changes."
    ),
    q(
      "recall",
      "Which History method updates the current URL without adding a new Back-button entry?",
      ["history.pushState()", "history.replaceState()", "history.back()", "location.assign()"],
      1,
      "replaceState modifies the current history entry in place."
    ),
    q(
      "understand",
      "Does calling `history.pushState({}, '', '/next')` fire the `window` `'popstate'` event?",
      [
        "Yes, immediately",
        "No—popstate only fires on Back/Forward navigation or history.back()/go()",
        "Only in Chrome",
        "Only if state is null",
      ],
      1,
      "pushState and replaceState do not trigger popstate."
    ),
    q(
      "recall",
      "What happens if you pass a different origin (e.g. `https://other.com`) to `history.pushState`?",
      [
        "Navigates to other.com",
        "Throws SecurityError",
        "Silently ignores it",
        "Opens a new tab",
      ],
      1,
      "pushState is restricted to the same origin."
    ),
    q(
      "apply",
      "Why should you call `URL.revokeObjectURL(url)` after triggering a `Blob` download?",
      [
        "To encrypt the file",
        "To release the memory holding the Blob once it is no longer needed",
        "To delete the user's downloaded file",
        "Because createObjectURL expires in 1ms",
      ],
      1,
      "Object URLs keep the underlying Blob in memory until revoked or the page unloads."
    ),
    q(
      "understand",
      "What does `navigator.onLine === true` guarantee?",
      [
        "The server API is healthy",
        "Only that a network interface is connected—not full internet reachability",
        "Low latency",
        "HTTPS is enabled",
      ],
      1,
      "A device can have Wi-Fi connected with no internet access and still report navigator.onLine === true."
    ),
    qs(
      "You store `localStorage.setItem('count', 5)` and later read `const n = localStorage.getItem('count');`.",
      "What is `typeof n`?",
      ["'number'", "'string'", "'undefined'", "'object'"],
      1,
      "Web Storage coerces all keys and values to strings, so getItem returns '5'."
    ),
    q(
      "recall",
      "How do you add a 4-second timeout to a `fetch()` call concisely?",
      [
        "fetch(url, { timeout: 4000 })",
        "fetch(url, { signal: AbortSignal.timeout(4000) })",
        "fetch(url).timeout(4000)",
        "setTimeout(fetch, 4000)",
      ],
      1,
      "AbortSignal.timeout(ms) is the standard way to time out fetch() requests."
    ),
  ],
  takeaways: [
    "Check response.ok on every fetch() and add AbortSignal.timeout().",
    "Keep secrets out of localStorage; use HttpOnly cookies for auth sessions.",
    "Use URLSearchParams, Blob.text(), and History replaceState/pushState cleanly.",
  ],
  next: {
    id: "m29-interview",
    title: "Module 29 interview questions",
    why: "Practise answering Web Storage, fetch(), and History API interview questions.",
  },
});
