import { project, ol, t } from "./_kit.js";

export default project({
  id: "m30-task-board",
  n: 116,
  base: 111,
  module: 30,
  title: "Project 5: Drag-and-drop task board",
  subtitle: "Pointer/drag events, DOM manipulation and localStorage state.",
  intro:
    "Build a three-column Kanban task board (Todo, Doing, Done) using HTML5 drag-and-drop events, dataset attributes for card IDs and column targets, and localStorage persistence.",
  uses: "Modules 27 (DOM & dataset), 28 (Events & Delegation) and 29 (localStorage)",
  objectives: [
    "Wire dragstart, dragover (with preventDefault!), and drop events via delegation",
    "Move card state cleanly across columns using dataset identifiers",
    "Persist board columns and card order in localStorage",
  ],
  plan: [
    ol(
      t("Card markup", "Set `draggable='true'` and `data-card-id` on each task card."),
      t("Drag & Drop", "On `dragstart`, store cardId in `dataTransfer`; on `dragover`, call `e.preventDefault()` so dropping is allowed; on `drop`, move the card to the column's `dataset.column`."),
      t("Persistence", "Save updated card columns to localStorage and re-render.")
    ),
  ],
  project: {
    title: "Drag-and-drop task board",
    description:
      "Implement delegated HTML5 drag-and-drop across Kanban columns with localStorage persistence.",
    solution: {
      verify: false,
      reason: "Requires a browser DOM and DragEvent; cannot run in Node.js.",
      code: `const BOARD_KEY = "kanban.v1";

function mountBoard(boardEl, initialCards) {
  let cards = JSON.parse(localStorage.getItem(BOARD_KEY) || "null") || initialCards;

  function render() {
    for (const colEl of boardEl.querySelectorAll("[data-column]")) {
      const colName = colEl.dataset.column;
      const frag = document.createDocumentFragment();
      for (const card of cards.filter((c) => c.column === colName)) {
        const div = document.createElement("div");
        div.className = "card";
        div.draggable = true;
        div.dataset.cardId = card.id;
        div.textContent = card.title;
        frag.append(div);
      }
      colEl.querySelector(".cards").replaceChildren(frag);
    }
  }

  boardEl.addEventListener("dragstart", (e) => {
    const card = e.target.closest("[data-card-id]");
    if (!card) return;
    e.dataTransfer.setData("text/plain", card.dataset.cardId);
  });

  boardEl.addEventListener("dragover", (e) => {
    if (e.target.closest("[data-column]")) {
      e.preventDefault(); // required to allow drop
    }
  });

  boardEl.addEventListener("drop", (e) => {
    const col = e.target.closest("[data-column]");
    if (!col) return;
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    cards = cards.map((c) => (c.id === id ? { ...c, column: col.dataset.column } : c));
    localStorage.setItem(BOARD_KEY, JSON.stringify(cards));
    render();
  });

  render();
}`,
      explanation:
        "Calling e.preventDefault() inside dragover is mandatory in HTML5 Drag and Drop; delegating on boardEl handles all cards and columns with three listeners.",
    },
  },
  extend: [
    t("Keyboard accessibility", "Add Left/Right arrow buttons on cards so keyboard users can move tasks between columns without dragging."),
    t("Column counts", "Display live task counts in each column header."),
  ],
  takeaways: [
    "Always call event.preventDefault() inside dragover to enable dropping.",
    "Store column/card IDs in data-* attributes for clean delegated lookups.",
  ],
  next: {
    id: "m30-async-queue",
    title: "Project 6: Custom Promise-based async queue",
    why: "Next, build and test a bounded-concurrency Promise queue in Node.js.",
  },
});
