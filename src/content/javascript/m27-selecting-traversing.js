import {
  lesson,
  p,
  note,
  warn,
  code,
  html,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m27-selecting-traversing",
  n: 101,
  module: 27,
  title: "Selecting and traversing the DOM",
  subtitle: "querySelector, querySelectorAll, getElementById, parentElement, children.",
  intro:
    "Before you can update a web page, you need to locate the target elements. Modern DOM code relies on CSS-selector queries (querySelector/querySelectorAll) and element-only traversal properties that ignore whitespace text nodes.",
  objectives: [
    "Use getElementById, querySelector, querySelectorAll, and closest()",
    "Distinguish a static NodeList from a live HTMLCollection",
    "Walk parent, child, and sibling element nodes cleanly",
  ],
  parts: [
    part(
      "01",
      "Selecting elements with CSS selectors",
      3,
      p(
        "`document.querySelector(selector)` returns the first matching `Element` (or `null`). `document.querySelectorAll(selector)` returns a static `NodeList` of all matching elements, which supports `.forEach()` and `for...of` directly. You can also scope queries to any container element (`card.querySelector(...)`)."
      ),
      html(
        `<section id="profile">
  <h2 class="title">Ada Lovelace</h2>
  <ul class="tags">
    <li class="tag active">Math</li>
    <li class="tag">Computing</li>
  </ul>
</section>`
      ),
      code(
        `const profile = document.getElementById("profile");
const title = profile.querySelector(".title");
const tags = profile.querySelectorAll(".tag");

console.log(title.textContent); // "Ada Lovelace"
console.log([...tags].map((el) => el.textContent));`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
      note(
        "closest() and matches()",
        "el.closest('.card') walks upward from el through ancestors (including el itself) to find the nearest matching element—essential for event delegation."
      )
    ),
    part(
      "02",
      "Static NodeList vs live HTMLCollection",
      2,
      p(
        "`querySelectorAll` returns a **static** `NodeList` snapshot at query time. By contrast, `element.children` and `getElementsByClassName` return a **live** `HTMLCollection` that mutates automatically whenever the DOM changes."
      ),
      warn(
        "Live collections inside loops",
        "Removing elements while iterating a live HTMLCollection by forward index skips every second element. Convert to an array (`[...list]`) or use querySelectorAll."
      )
    ),
    part(
      "03",
      "Element-only traversal",
      2,
      p(
        "Prefer `parentElement`, `children`, `firstElementChild`, `lastElementChild`, `previousElementSibling`, and `nextElementSibling` over `childNodes`/`firstChild`, because `childNodes` includes indentation whitespace and comments as Text/Comment nodes."
      ),
      code(
        `const list = document.querySelector(".tags");
console.log(list.children.length);        // 2 elements
console.log(list.firstElementChild.textContent); // "Math"
console.log(list.parentElement.id);       // "profile"`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      )
    ),
  ],
  mistakes: [
    {
      title: "Using childNodes when you only want HTML elements",
      body: "childNodes includes newline/indentation Text nodes. Use children and *ElementSibling properties instead.",
    },
    {
      title: "Calling .map() directly on a NodeList",
      body: "NodeList has .forEach() but not .map() or .filter(). Spread it `[...document.querySelectorAll('.tag')]` first.",
    },
  ],
  exercises: [
    ex(
      "m27-e1",
      "code",
      "Query and collect active labels",
      "Write `getActiveTagTexts(root)` (running in a browser DOM) that finds all `.tag.active` elements inside `root` and returns an array of their trimmed `textContent` strings.",
      `function getActiveTagTexts(root) {
  // return trimmed textContent of .tag.active inside root
}`,
      undefined,
      [
        "Use `root.querySelectorAll('.tag.active')`.",
        "Spread into an array `[...]` and `.map((el) => el.textContent.trim())`.",
      ],
      `function getActiveTagTexts(root) {
  return [...root.querySelectorAll(".tag.active")].map((el) =>
    el.textContent.trim()
  );
}`,
      "Scoping querySelectorAll to root and spreading to an Array lets you use .map() cleanly.",
      { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Scope queries with container.querySelector / querySelectorAll and walk up with .closest().",
    "querySelectorAll returns a static NodeList; .children returns a live HTMLCollection.",
    "Use *Element* traversal properties to skip whitespace text nodes.",
  ],
  next: {
    id: "m27-creating-and-modifying",
    title: "Creating, inserting and modifying elements",
    why: "Next, build DOM nodes safely and insert them efficiently without XSS or extra reflows.",
  },
});
