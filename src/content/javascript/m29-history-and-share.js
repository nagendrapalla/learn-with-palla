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
  id: "m29-history-and-share",
  n: 111,
  module: 29,
  title: "History API, Location and Web Share",
  subtitle: "pushState, replaceState, popstate, Location API, Web Share and online/offline.",
  intro:
    "Single-page applications update the address bar and respond to the browser's Back and Forward buttons without reloading the HTML page—powered by the History API alongside Location, Web Share, and online/offline status events.",
  objectives: [
    "Update the URL without a page reload using history.pushState and history.replaceState",
    "Listen to Back/Forward navigation with window 'popstate'",
    "Feature-detect navigator.share() and monitor navigator.onLine",
  ],
  parts: [
    part(
      "01",
      "History pushState, replaceState, and popstate",
      3,
      p(
        "`history.pushState(stateObj, '', '/products/42')` pushes a new entry onto the session history stack and updates `location.pathname` without sending an HTTP request. `history.replaceState(...)` updates the current entry in place (useful for filter query strings). Note that `pushState` does **not** fire `popstate`—`popstate` fires when the user clicks Back/Forward or JS calls `history.back()`."
      ),
      code(
        `function navigate(path, state = {}) {
  history.pushState(state, "", path);
  renderRoute(location.pathname);
}

window.addEventListener("popstate", (event) => {
  console.log("Back/Forward to:", location.pathname, event.state);
  renderRoute(location.pathname);
});`,
        undefined,
        { verify: false, reason: "Requires a browser environment; cannot run in Node.js." }
      ),
      warn(
        "Same-origin restriction on pushState",
        "You can change path, query, and hash with pushState, but never the origin (protocol + host + port)—trying to pushState a different origin throws SecurityError."
      )
    ),
    part(
      "02",
      "Location, Web Share, and online/offline",
      2,
      p(
        "`window.location` exposes `.href`, `.origin`, `.pathname`, `.search`, `.hash`, and `.assign(url)` / `.replace(url)`. For mobile-friendly sharing, feature-detect `navigator.share`, and listen to `window` `'online'` / `'offline'` events for connectivity banners."
      ),
      code(
        `async function sharePage(title, url) {
  if (typeof navigator.share === "function") {
    await navigator.share({ title, url });
    return true;
  }
  return false; // fallback: copy link to clipboard
}`,
        undefined,
        { verify: false, reason: "Requires a browser environment; cannot run in Node.js." }
      ),
      note(
        "navigator.onLine caveat",
        "navigator.onLine === true only means the device has a network interface up—not that the internet is reachable. Treat it as an offline hint, not a guarantee."
      )
    ),
  ],
  mistakes: [
    {
      title: "Expecting popstate to fire when calling history.pushState()",
      body: "pushState() never fires popstate; call your route render function directly after pushState().",
    },
    {
      title: "Calling navigator.share() without feature detection or user gesture",
      body: "Web Share API is unavailable on some desktop browsers and requires transient user activation (e.g. inside a click handler).",
    },
  ],
  exercises: [
    ex(
      "m29-e4",
      "code",
      "Safe SPA route updater",
      "Write `updateFilterQuery(key, value)` that builds a new URL from `window.location.href`, sets or deletes `key` on `url.searchParams`, and calls `history.replaceState(null, '', url)`.",
      `function updateFilterQuery(key, value) {
  // update query param without adding a back-button entry
}`,
      undefined,
      [
        "Create `const url = new URL(window.location.href)`.",
        "If `value` is empty/nullish, `url.searchParams.delete(key)`; otherwise `url.searchParams.set(key, value)` and call `history.replaceState(null, '', url)`.",
      ],
      `function updateFilterQuery(key, value) {
  const url = new URL(window.location.href);
  if (value === undefined || value === null || value === "") {
    url.searchParams.delete(key);
  } else {
    url.searchParams.set(key, String(value));
  }
  history.replaceState(null, "", url);
}`,
      "replaceState updates the query string in place so the user's Back button still returns to the previous page rather than stepping through every filter tweak.",
      { verify: false, reason: "Requires a browser environment; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "pushState adds a history entry; replaceState updates the current entry.",
    "popstate fires on Back/Forward navigation, not on pushState.",
    "Always feature-detect navigator.share() and provide a fallback.",
  ],
  next: {
    id: "m29-review",
    title: "Module 29 review: persistent notes app",
    why: "Consolidate Web Storage, fetch(), URL, Blob, and History API with a mini project and quiz.",
  },
});
