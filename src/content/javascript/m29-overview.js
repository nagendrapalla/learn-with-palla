import { overview } from "./_kit.js";

export default overview({
  id: "m29-overview",
  module: 29,
  title: "Module 29: Browser Storage and APIs",
  subtitle: "localStorage, sessionStorage, cookies, Fetch API, FormData, Blob, URL and History API.",
  intro:
    "Modern web applications persist state locally, communicate with HTTP APIs via fetch(), build and parse URLs cleanly, handle binary Blobs and form payloads, and update browser routes without full page reloads.",
  fits:
    "Completes the browser platform foundations (Modules 27–29) right before Module 30's eight intermediate projects.",
  objectives: [
    "Choose appropriately between localStorage, sessionStorage, and cookies (HttpOnly/Secure/SameSite)",
    "Handle HTTP error statuses and timeouts properly with fetch() and AbortSignal",
    "Construct and inspect FormData, Blob, URL, and URLSearchParams",
    "Update client-side routes using History pushState/replaceState and popstate",
  ],
  ids: [
    "m29-storage",
    "m29-fetch",
    "m29-formdata-blob",
    "m29-history-and-share",
    "m29-review",
    "m29-interview",
  ],
  notes: {
    "m29-storage": "localStorage, sessionStorage, storage events and cookie security flags.",
    "m29-fetch": "fetch(), Response.ok check, Headers, JSON/Blob parsing and timeouts.",
    "m29-formdata-blob": "FormData, Blob, File, URL and URLSearchParams.",
    "m29-history-and-share": "History pushState/replaceState, popstate, Location and Web Share.",
    "m29-review": "PersistentNotes mini project, real-world auth storage case and 15-question quiz.",
    "m29-interview": "Interview Q&A on Web Storage vs cookies, fetch() error handling and History API.",
  },
  aside: [
    "fetch() does not reject on 404 or 500",
    "fetch() only rejects on network failures or aborts. Always check `if (!res.ok) throw new Error(...)` before parsing JSON.",
  ],
  takeaways: [
    "Web Storage stores strings per origin; never store sensitive auth tokens where XSS can read them.",
    "Always check response.ok after fetch() and pass AbortSignal.timeout() for resilience.",
    "URL and URLSearchParams safely encode query strings without manual string concatenation.",
  ],
  next: {
    id: "m29-storage",
    title: "localStorage, sessionStorage and cookies",
    why: "Start by comparing client-side storage mechanisms and their security trade-offs.",
  },
});
