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
  id: "m28-bubbling-and-delegation",
  n: 105,
  module: 28,
  title: "Event bubbling, capturing and delegation",
  subtitle: "Propagation phases, stopPropagation, event delegation pattern and preventDefault.",
  intro:
    "When you click a button inside a list item inside a <ul>, the click event does not just hit the button—it travels down from window to the target (capturing phase) and then back up through every ancestor (bubbling phase). Event delegation harnesses bubbling to handle hundreds of child elements with a single parent listener.",
  objectives: [
    "Trace the three DOM event phases: capture, target, and bubble",
    "Distinguish preventDefault() from stopPropagation()",
    "Implement event delegation using event.target.closest()",
  ],
  parts: [
    part(
      "01",
      "Capturing, target, and bubbling phases",
      3,
      p(
        "By default, `addEventListener(type, fn)` listens in the **bubbling phase** (child -> parent -> document -> window). Passing `{ capture: true }` registers the listener in the **capturing phase** (window -> document -> parent -> child)."
      ),
      code(
        `parent.addEventListener("click", () => console.log("1: parent capture"), { capture: true });
child.addEventListener("click", () => console.log("2: child target"));
parent.addEventListener("click", () => console.log("3: parent bubble"));`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
      note(
        "preventDefault() vs stopPropagation()",
        "preventDefault() cancels the browser's built-in default action (following a link, submitting a form) without stopping bubbling. stopPropagation() stops the event from travelling to further ancestors without cancelling default actions."
      )
    ),
    part(
      "02",
      "Event delegation pattern",
      3,
      p(
        "Instead of attaching a click listener to every `<li>` or `<button>` (and re-attaching whenever new items are added), attach **one** listener to the stable parent container and use `event.target.closest(selector)`."
      ),
      code(
        `const todoList = document.querySelector("#todo-list");

todoList.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest("button[data-action='delete']");
  if (!deleteBtn || !todoList.contains(deleteBtn)) return;

  const item = deleteBtn.closest("li");
  item?.remove();
});`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
      warn(
        "Not all events bubble",
        "Events like focus, blur, mouseenter, and mouseleave do not bubble. Use focusin/focusout (which do bubble) or `{ capture: true }` when delegating focus."
      )
    ),
  ],
  mistakes: [
    {
      title: "Checking event.target.matches('button') without closest()",
      body: "If the button contains a <span> or <svg> icon, clicking the icon makes event.target the <span>, not the <button>. Always use event.target.closest('button').",
    },
    {
      title: "Calling stopPropagation() everywhere",
      body: "Overusing stopPropagation() breaks analytics, dropdown outside-click detectors, and delegated parent listeners.",
    },
  ],
  exercises: [
    ex(
      "m28-e2",
      "code",
      "Delegated tab switcher",
      "Write `setupTabs(tabBar, onSelect)` using a single delegated `'click'` listener on `tabBar`. When a `[data-tab]` button is clicked, call `onSelect(btn.dataset.tab)`.",
      `function setupTabs(tabBar, onSelect) {
  // single delegated click listener
}`,
      undefined,
      [
        "Attach one `'click'` listener to `tabBar`.",
        "Find `const btn = event.target.closest('[data-tab]')` and ensure `btn && tabBar.contains(btn)`.",
      ],
      `function setupTabs(tabBar, onSelect) {
  tabBar.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-tab]");
    if (!btn || !tabBar.contains(btn)) return;
    onSelect(btn.dataset.tab);
  });
}`,
      "Delegation handles dynamically added tabs automatically and checks tabBar.contains(btn) to stay scoped to this tab bar.",
      { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Events travel Capture (top-down) -> Target -> Bubble (bottom-up).",
    "preventDefault() cancels browser defaults; stopPropagation() halts ancestor delivery.",
    "Event delegation with closest() scales to dynamic lists with O(1) listeners.",
  ],
  next: {
    id: "m28-custom-events",
    title: "Custom events, passive listeners and options",
    why: "Next, dispatch CustomEvent payloads, optimize scroll with passive listeners, and clean up with AbortSignal.",
  },
});
