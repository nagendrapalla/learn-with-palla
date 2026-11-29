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
  id: "m27-creating-and-modifying",
  n: 102,
  module: 27,
  title: "Creating, inserting and modifying elements",
  subtitle: "createElement, append, insertAdjacentHTML, textContent, innerHTML, attributes.",
  intro:
    "Modern DOM APIs make building and inserting nodes ergonomic with createElement, append, prepend, before, after, and replaceWith. Just as important is knowing when textContent is mandatory for security.",
  objectives: [
    "Create elements with document.createElement and insert them with append/prepend/before/after",
    "Batch multiple insertions with DocumentFragment",
    "Choose textContent over innerHTML for untrusted strings to prevent XSS",
  ],
  parts: [
    part(
      "01",
      "Creating and inserting nodes",
      3,
      p(
        "`document.createElement(tag)` builds a detached element. Modern insertion methods (`append`, `prepend`, `before`, `after`, `replaceWith`, `remove`) accept multiple nodes and plain strings, and don't require calling `parentNode.removeChild(el)`."
      ),
      code(
        `const li = document.createElement("li");
li.className = "item";
li.textContent = "Buy coffee";

const list = document.querySelector("#todo-list");
list.append(li);`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
      note(
        "Batching with DocumentFragment",
        "When appending 100 items in a loop, append them into a `document.createDocumentFragment()` first and then `list.append(fragment)` once—attaching all children in a single DOM update."
      )
    ),
    part(
      "02",
      "textContent vs innerHTML (XSS prevention)",
      3,
      p(
        "`el.textContent = userInput` treats the string purely as plain text—HTML characters like `<` and `>` are automatically escaped. `el.innerHTML = userInput` parses HTML and executes `<img onerror=...>` scripts, opening **Cross-Site Scripting (XSS)** vulnerabilities."
      ),
      code(
        `const comment = '<img src=x onerror="alert(1)">';
const box = document.createElement("p");
box.textContent = comment; // Safe: renders literal text, no HTML parsed`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
      warn(
        "Never pass untrusted strings to innerHTML or insertAdjacentHTML",
        "Always use textContent (or createElement + textContent) for user-supplied text. Only use innerHTML with trusted static markup or sanitized HTML."
      )
    ),
    part(
      "03",
      "Attributes vs DOM properties",
      2,
      p(
        "`getAttribute`, `setAttribute`, `removeAttribute`, and `hasAttribute` manipulate HTML attributes (always strings). Many common attributes map to typed DOM properties (`input.value`, `checkbox.checked`, `el.id`). Note that `input.value` reflects the current live user input, whereas `input.getAttribute('value')` reflects the initial HTML attribute."
      )
    ),
  ],
  mistakes: [
    {
      title: "Appending items inside a loop with innerHTML += '...'",
      body: "list.innerHTML += '<li>...</li>' re-serializes and re-parses the entire list on every iteration and destroys existing event listeners! Use createElement + append or DocumentFragment.",
    },
    {
      title: "Using innerHTML for user-supplied names or comments",
      body: "Always use textContent so HTML/script tags cannot be injected.",
    },
  ],
  exercises: [
    ex(
      "m27-e2",
      "code",
      "Safe list builder with DocumentFragment",
      "Write `renderItems(listEl, labels)` that clears `listEl` (`replaceChildren()`) and appends one `<li>` per label using `createElement`, `textContent`, and a `DocumentFragment`.",
      `function renderItems(listEl, labels) {
  // build <li> items safely in a DocumentFragment
}`,
      undefined,
      [
        "Create `const frag = document.createDocumentFragment()`.",
        "For each label, create `li`, set `li.textContent = label`, append to `frag`, then call `listEl.replaceChildren(frag)`.",
      ],
      `function renderItems(listEl, labels) {
  const frag = document.createDocumentFragment();
  for (const label of labels) {
    const li = document.createElement("li");
    li.textContent = label;
    frag.append(li);
  }
  listEl.replaceChildren(frag);
}`,
      "replaceChildren(frag) atomically swaps the list contents in one DOM operation and textContent prevents XSS.",
      { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Use createElement + append/replaceChildren and DocumentFragment for clean, fast DOM construction.",
    "Use textContent for untrusted strings—never innerHTML.",
    "Avoid innerHTML += ... inside loops.",
  ],
  next: {
    id: "m27-styles-and-layout",
    title: "Styles, classes and element dimensions",
    why: "Next, toggle CSS classes, read data-* attributes, and measure elements without layout thrashing.",
  },
});
