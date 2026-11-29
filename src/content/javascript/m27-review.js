import { review, q, qs, code } from "./_kit.js";

export default review({
  id: "m27-review",
  module: 27,
  title: "Module 27 review: DOM builder",
  intro:
    "In Module 27 you learned how to query and traverse the DOM tree, create and insert nodes safely without XSS, manage classes and data-* attributes, and avoid layout thrashing.",
  objectives: [
    "Select and traverse DOM elements accurately",
    "Prevent XSS using textContent and createElement",
    "Batch DOM writes with DocumentFragment and separate layout reads from writes",
  ],
  ids: [
    "m27-selecting-traversing",
    "m27-creating-and-modifying",
    "m27-styles-and-layout",
  ],
  notes: {
    "m27-selecting-traversing": "querySelector/All, closest(), static NodeList vs live HTMLCollection, *Element* traversal.",
    "m27-creating-and-modifying": "createElement, append, replaceChildren, DocumentFragment, textContent vs innerHTML.",
    "m27-styles-and-layout": "classList, dataset, getComputedStyle, getBoundingClientRect, avoiding thrashing.",
  },
  project: {
    short:
      "Build a tiny declarative DOMBuilder helper `el(tag, attrs, ...children)` that creates elements safely with textContent for string children and dataset/className support.",
    block: {
      title: "DOMBuilder",
      description:
        "A 15-line safe element factory using createElement, text nodes, and append().",
      ...code(
        `function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (key === "class") node.className = val;
    else if (key === "dataset") Object.assign(node.dataset, val);
    else node.setAttribute(key, val);
  }
  for (const child of children) {
    node.append(child); // strings automatically become safe Text nodes!
  }
  return node;
}`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
    },
  },
  real: {
    lead: "Understanding DOM batching and safe text insertion prevents both XSS vulnerabilities and janky scroll/resize frames.",
    helps: [
      "Render hundreds of rows cleanly in a single DocumentFragment swap",
      "Keep user-generated titles and comments safe from HTML injection",
      "Eliminate forced synchronous layouts during animations",
    ],
    title: "Virtual/batch list updates",
    text: "Even without a framework, building detached fragments and using replaceChildren() updates large tables smoothly in one repaint.",
    takeaway: "Use textContent for text, DocumentFragment for batching, and read-then-write for geometry.",
    tryIt: [
      "In browser DevTools Console on any page, run `document.querySelectorAll('a').length` and inspect `getBoundingClientRect()` on a heading.",
    ],
  },
  quiz: [
    q(
      "recall",
      "What does `document.querySelectorAll('.btn')` return?",
      ["A live HTMLCollection", "A static NodeList", "A plain JavaScript Array", "A single Element"],
      1,
      "querySelectorAll returns a static NodeList snapshot."
    ),
    q(
      "understand",
      "Why do `el.children` and `el.firstElementChild` differ from `el.childNodes` and `el.firstChild`?",
      [
        "They only return Element nodes, skipping whitespace Text and Comment nodes",
        "They include shadow DOM nodes",
        "They are asynchronous",
        "They only work on <ul>",
      ],
      0,
      "Element traversal properties skip Text and Comment nodes."
    ),
    q(
      "recall",
      "Which method walks upward from an element through its ancestors to find the nearest matching CSS selector?",
      ["parentSelector()", "closest()", "findUp()", "matches()"],
      1,
      "el.closest(selector) checks el and its ancestors upward."
    ),
    q(
      "apply",
      "Which property should you assign when displaying untrusted user input inside a `<p>`?",
      ["innerHTML", "outerHTML", "textContent", "insertAdjacentHTML"],
      2,
      "textContent treats strings as literal text and prevents XSS."
    ),
    q(
      "understand",
      "Why is `list.innerHTML += '<li>item</li>'` inside a loop problematic?",
      [
        "It throws SyntaxError",
        "It re-parses the entire list every iteration and destroys child event listeners",
        "It only works on <div>",
        "It converts <li> to <span>",
      ],
      1,
      "Reassigning innerHTML destroys and recreates all existing DOM nodes inside list."
    ),
    q(
      "recall",
      "What is `DocumentFragment` used for?",
      [
        "Storing JSON in localStorage",
        "Grouping newly created nodes off-screen and inserting them in one DOM operation",
        "Replacing CSS stylesheets",
        "Creating Web Workers",
      ],
      1,
      "Appending a DocumentFragment transfers all its children into the DOM in one step."
    ),
    q(
      "recall",
      "How does HTML attribute `data-user-role=\"admin\"` appear on `el.dataset`?",
      ["el.dataset['user-role']", "el.dataset.userRole", "el.dataset.dataUserRole", "el.dataset.role"],
      1,
      "data- attributes drop the `data-` prefix and convert kebab-case to camelCase."
    ),
    q(
      "understand",
      "What does `el.classList.toggle('open', condition)` do when `condition` is `false`?",
      [
        "Always adds 'open'",
        "Ensures 'open' is removed (acts like remove)",
        "Throws TypeError",
        "Inverts the current class",
      ],
      1,
      "The second boolean parameter forces add (true) or remove (false)."
    ),
    q(
      "recall",
      "Why might `el.style.width` return `''` even when the element is 300px wide on screen?",
      [
        "el.style only reads inline styles, not CSS stylesheet rules",
        "width is always undefined in JS",
        "getBoundingClientRect must be called first",
        "style.width only works in strict mode",
      ],
      0,
      "Use getComputedStyle(el).width or getBoundingClientRect().width for stylesheet-computed dimensions."
    ),
    q(
      "understand",
      "What is 'layout thrashing'?",
      [
        "Using CSS Grid with Flexbox",
        "Repeatedly interleaving DOM style writes with geometry reads inside a loop, forcing repeated synchronous layouts",
        "Calling querySelectorAll twice",
        "Removing an element from the DOM",
      ],
      1,
      "Batching reads before writes avoids forced synchronous layout recalculations."
    ),
    q(
      "recall",
      "What does `el.getBoundingClientRect()` return coordinates relative to?",
      ["The entire document", "The viewport", "The parent element", "The screen monitor"],
      1,
      "getBoundingClientRect() returns viewport-relative coordinates."
    ),
    q(
      "apply",
      "How do you replace all children of `container` with a new `DocumentFragment` `frag` in one call?",
      [
        "container.replaceChildren(frag)",
        "container.innerHTML = frag",
        "container.appendChild(frag)",
        "container.swap(frag)",
      ],
      0,
      "replaceChildren() clears existing children and inserts the new nodes atomically."
    ),
    q(
      "understand",
      "What is the difference between `input.value` and `input.getAttribute('value')` after a user types into an `<input value=\"init\">`?",
      [
        "Both update to the typed text",
        "`input.value` holds the live typed text; `getAttribute('value')` stays 'init'",
        "`input.value` stays 'init'",
        "getAttribute throws an error",
      ],
      1,
      "HTML attribute reflects the initial default value; DOM property reflects live state."
    ),
    qs(
      "You iterate `const items = document.getElementsByClassName('todo');` with `for (let i = 0; i < items.length; i++) items[i].remove();`.",
      "Why are half the `.todo` elements left behind?",
      [
        "remove() is async",
        "getElementsByClassName returns a live HTMLCollection that shrinks as elements are removed, shifting indices",
        "remove() only hides elements",
        "CSS prevents removal",
      ],
      1,
      "Convert live collections to an array `[...items]` or use static `querySelectorAll`."
    ),
    q(
      "recall",
      "What happens when you pass a plain string to `parent.append('hello <b>world</b>')`?",
      [
        "It renders bold text",
        "It inserts a safe Text node containing literal `'hello <b>world</b>'`",
        "It throws HierarchyRequestError",
        "It ignores the string",
      ],
      1,
      "append() treats string arguments as Text nodes, making it XSS-safe."
    ),
  ],
  takeaways: [
    "Use querySelectorAll + closest() + *Element* traversal.",
    "Use textContent / append(string) for untrusted text to stay safe from XSS.",
    "Batch DOM writes and separate geometry reads from style writes.",
  ],
  next: {
    id: "m27-interview",
    title: "Module 27 interview questions",
    why: "Practise answering DOM selection, NodeList vs HTMLCollection, and reflow questions.",
  },
});
