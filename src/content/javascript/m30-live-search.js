import { project, ol, t } from "./_kit.js";

export default project({
  id: "m30-live-search",
  n: 115,
  base: 111,
  module: 30,
  title: "Project 4: Debounced live-search UI",
  subtitle: "Debounce, Fetch, DOM updates and keyboard events.",
  intro:
    "Build a responsive live-search box that debounces keystrokes, aborts any previous in-flight request with AbortController so slow responses never overwrite newer queries, and supports Escape to clear.",
  uses: "Modules 25 (AbortController), 26 (Debounce) and 28 (Keyboard Events)",
  objectives: [
    "Debounce input events cleanly without losing `this` or arguments",
    "Abort superseded requests with AbortController and ignore AbortError",
    "Support Escape key clearing and clean empty states",
  ],
  plan: [
    ol(
      t("Debounce wrapper", "Reuse a 250ms debounce helper around the search trigger."),
      t("Abort previous request", "Store activeController; abort it before starting each new fetch."),
      t("Keyboard UX", "Clear results and input on Escape keydown.")
    ),
  ],
  project: {
    title: "Debounced live-search UI",
    description:
      "Prevent race conditions in autocomplete/search UIs using debounce + AbortController.",
    solution: {
      verify: false,
      reason: "Requires a browser DOM; cannot run in Node.js.",
      code: `function debounce(fn, delay) {
  let id;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), delay);
  };
}

function mountLiveSearch({ input, resultsList, searchApi }) {
  let activeController = null;

  function renderResults(items) {
    const frag = document.createDocumentFragment();
    for (const item of items) {
      const li = document.createElement("li");
      li.textContent = item.label;
      frag.append(li);
    }
    resultsList.replaceChildren(frag);
  }

  const runSearch = debounce(async (query) => {
    activeController?.abort();
    if (!query) {
      renderResults([]);
      return;
    }

    activeController = new AbortController();
    try {
      const items = await searchApi(query, activeController.signal);
      renderResults(items);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Search failed:", err);
      }
    }
  }, 250);

  input.addEventListener("input", () => runSearch(input.value.trim()));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      input.value = "";
      activeController?.abort();
      renderResults([]);
    }
  });
}`,
      explanation:
        "Debouncing reduces API load while AbortController guarantees out-of-order network responses are cancelled and ignored.",
    },
  },
  extend: [
    t("Arrow key selection", "Handle ArrowDown / ArrowUp / Enter to highlight and pick a result from the dropdown."),
    t("Query cache", "Cache recent query results in a Map so backspacing is instant."),
  ],
  takeaways: [
    "Debouncing reduces request volume; AbortController eliminates stale-response race conditions.",
    "Always ignore AbortError in catch blocks when aborting intentionally.",
  ],
  next: {
    id: "m30-task-board",
    title: "Project 5: Drag-and-drop task board",
    why: "Next, build a multi-column Kanban task board with drag events and localStorage.",
  },
});
