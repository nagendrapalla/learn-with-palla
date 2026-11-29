import { interview, a } from "./_kit.js";

export default interview({
  id: "m27-interview",
  module: 27,
  title: "Module 27 interview questions",
  about: "DOM selection, traversal, createElement, XSS and layout thrashing",
  basic: [
    a(
      "What is the difference between a NodeList and an HTMLCollection?",
      "basic",
      "querySelectorAll returns a static NodeList (snapshot at query time, supports .forEach()). Methods like getElementsByClassName and element.children return a live HTMLCollection that automatically updates when the DOM changes and only contains Element nodes."
    ),
    a(
      "What is the difference between textContent and innerHTML?",
      "basic",
      "textContent gets/sets raw text without HTML parsing—so user input is safe from XSS. innerHTML parses and renders HTML markup, which can execute injected scripts if given untrusted input."
    ),
  ],
  intermediate: [
    a(
      "How does DocumentFragment improve DOM insertion performance?",
      "intermediate",
      "A DocumentFragment is a lightweight off-DOM container. Appending 100 nodes to a fragment and then inserting the fragment into the live DOM triggers only a single DOM mutation/reflow instead of 100 separate insertions."
    ),
    a(
      "What is layout thrashing and how do you avoid it?",
      "intermediate",
      "Layout thrashing happens when code alternates writing styles and reading layout properties (like offsetWidth or getBoundingClientRect()) inside a loop, forcing the browser to synchronously recalculate layout every iteration. Fix it by batching all reads first, then all writes."
    ),
  ],
  advanced: [
    a(
      "What is the difference between DOM attributes and DOM properties?",
      "advanced",
      "Attributes live in the HTML markup (always strings, accessed via getAttribute/setAttribute) and define initial state. Properties live on the live JS DOM object (typed values like input.value or checkbox.checked) and reflect current state as the user interacts with the page."
    ),
  ],
  takeaways: [
    "Highlight static NodeList vs live HTMLCollection.",
    "Always mention XSS when comparing textContent vs innerHTML.",
    "Explain batching reads before writes for layout thrashing.",
  ],
  next: {
    id: "m28-overview",
    title: "Module 28: Browser Events",
    why: "Next, wire up user interactions with event bubbling, delegation, CustomEvent, and Observers.",
  },
});
