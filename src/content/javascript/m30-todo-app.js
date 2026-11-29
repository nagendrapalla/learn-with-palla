import { project, p, ol, t } from "./_kit.js";

export default project({
  id: "m30-todo-app",
  n: 112,
  base: 111,
  module: 30,
  title: "Project 1: DOM to-do app with localStorage persistence",
  subtitle: "DOM manipulation, event delegation and localStorage.",
  intro:
    "Build a persistent to-do list application in vanilla JavaScript. Users can add tasks, toggle completion, and delete items, with state saved to localStorage and rendered safely using textContent and a single delegated click listener.",
  uses: "Modules 27 (DOM Fundamentals), 28 (Browser Events) and 29 (Browser Storage)",
  objectives: [
    "Render list items safely with DocumentFragment and textContent",
    "Handle toggle and delete actions with one delegated click listener",
    "Persist and restore JSON state cleanly from localStorage",
  ],
  plan: [
    ol(
      t("State helpers", "Write loadTodos() and saveTodos() wrapping JSON.parse/stringify in try/catch."),
      t("Render loop", "Build <li> items inside a DocumentFragment using textContent for task labels and call list.replaceChildren(frag)."),
      t("Delegated events", "Attach one click listener on the <ul> using event.target.closest('[data-action]') and one submit listener on the form.")
    ),
  ],
  project: {
    title: "DOM to-do app",
    description:
      "Connect a form, a <ul> list, and localStorage using event delegation and safe DOM creation.",
    solution: {
      verify: false,
      reason: "Requires a browser DOM and localStorage; cannot run in Node.js.",
      code: `const STORAGE_KEY = "todos.v1";

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTodoApp({ form, input, list }) {
  let todos = loadTodos();

  function render() {
    const frag = document.createDocumentFragment();
    for (const todo of todos) {
      const li = document.createElement("li");
      li.dataset.id = todo.id;
      if (todo.done) li.classList.add("done");

      const label = document.createElement("span");
      label.textContent = todo.text;
      label.dataset.action = "toggle";

      const del = document.createElement("button");
      del.type = "button";
      del.textContent = "Delete";
      del.dataset.action = "delete";

      li.append(label, " ", del);
      frag.append(li);
    }
    list.replaceChildren(frag);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    todos = [...todos, { id: crypto.randomUUID(), text, done: false }];
    saveTodos(todos);
    input.value = "";
    render();
  });

  list.addEventListener("click", (e) => {
    const actionEl = e.target.closest("[data-action]");
    const li = e.target.closest("li");
    if (!actionEl || !li || !list.contains(li)) return;

    const id = li.dataset.id;
    if (actionEl.dataset.action === "toggle") {
      todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    } else if (actionEl.dataset.action === "delete") {
      todos = todos.filter((t) => t.id !== id);
    }
    saveTodos(todos);
    render();
  });

  render();
}`,
      explanation:
        "Immutable state updates, textContent for XSS safety, DocumentFragment batching, and a single delegated click listener keep the app clean and fast.",
    },
  },
  extend: [
    t("Filter tabs", "Add All / Active / Completed filter buttons without mutating the stored todos array."),
    t("Cross-tab sync", "Listen to window 'storage' events so edits in one tab immediately re-render other open tabs."),
  ],
  takeaways: [
    "Never use innerHTML for user-entered todo text.",
    "Event delegation handles newly added items automatically.",
  ],
  next: {
    id: "m30-weather-dashboard",
    title: "Project 2: Weather dashboard with Fetch and DOM",
    why: "Next, fetch remote JSON with timeouts and error states and render it into the DOM.",
  },
});
