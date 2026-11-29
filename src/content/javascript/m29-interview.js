import { interview, a } from "./_kit.js";

export default interview({
  id: "m29-interview",
  module: 29,
  title: "Module 29 interview questions",
  about: "localStorage vs cookies, fetch error handling and URL/History APIs",
  basic: [
    a(
      "Compare localStorage, sessionStorage, and cookies.",
      "basic",
      "localStorage (~5–10MB) persists across restarts per origin. sessionStorage (~5MB) clears when the tab closes. Cookies (~4KB) are sent automatically with HTTP requests and support HttpOnly/Secure/SameSite flags for auth sessions."
    ),
    a(
      "Does fetch() reject on a 404 or 500 HTTP response?",
      "basic",
      "No. fetch() only rejects on network failures or aborts. For 4xx/5xx responses, the Promise resolves with `response.ok === false`, so you must check `if (!res.ok) throw new Error(...)`."
    ),
  ],
  intermediate: [
    a(
      "Why shouldn't you store JWTs or session tokens in localStorage?",
      "intermediate",
      "Any JavaScript running on the origin (including third-party scripts or an XSS vulnerability) can read localStorage. HttpOnly cookies cannot be read by JavaScript, protecting session credentials from XSS theft."
    ),
    a(
      "What is the difference between history.pushState and history.replaceState?",
      "intermediate",
      "pushState adds a new entry to the browser's session history stack (so Back returns to the previous URL). replaceState updates the current entry in place without adding a history step—ideal for query filter updates."
    ),
  ],
  advanced: [
    a(
      "How do you implement a timeout and cancellation for fetch()?",
      "advanced",
      "Pass `{ signal: AbortSignal.timeout(5000) }` for a fixed timeout, or combine a user-controlled `AbortController.signal` with a timeout using `AbortSignal.any([controller.signal, AbortSignal.timeout(5000)])`."
    ),
  ],
  takeaways: [
    "Always mention response.ok for fetch() error handling.",
    "Explain HttpOnly cookies vs localStorage XSS exposure.",
    "Distinguish pushState vs replaceState and note popstate behaviour.",
  ],
  next: {
    id: "m30-overview",
    title: "Module 30: Intermediate JavaScript Projects",
    why: "Apply all Level 2 DOM, event, storage, module, and async skills across 8 projects.",
  },
});
