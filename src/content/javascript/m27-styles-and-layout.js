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
  id: "m27-styles-and-layout",
  n: 103,
  module: 27,
  title: "Styles, classes and element dimensions",
  subtitle: "classList, style property, getBoundingClientRect and dataset.",
  intro:
    "Rather than hardcoding dozens of inline styles in JavaScript, clean DOM code toggles CSS classes via classList, sets CSS custom properties when dynamic values are needed, and stores structured metadata in data-* attributes via dataset.",
  objectives: [
    "Toggle, add, and remove classes with classList",
    "Read and write data-* attributes using element.dataset",
    "Measure element coordinates with getBoundingClientRect() while avoiding layout thrashing",
  ],
  parts: [
    part(
      "01",
      "classList, inline styles, and CSS variables",
      3,
      p(
        "`el.classList` exposes `.add()`, `.remove()`, `.toggle(cls, force)`, `.contains()`, and `.replace()`. For dynamic numeric styles (like tooltip coordinates or progress percentages), set `el.style.setProperty('--x', px)` or `el.style.transform`."
      ),
      code(
        `const card = document.querySelector(".card");
card.classList.add("is-selected");
card.classList.toggle("is-open", true);
card.style.setProperty("--progress", "75%");`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      )
    ),
    part(
      "02",
      "data-* attributes and dataset",
      2,
      p(
        "Any HTML attribute starting with `data-` is exposed on `el.dataset` in camelCase: `data-user-id='42'` becomes `el.dataset.userId === '42'`."
      ),
      code(
        `// <button data-item-id="99" data-action="delete">Remove</button>
const btn = document.querySelector("button[data-action]");
console.log(btn.dataset.itemId, btn.dataset.action); // "99" "delete"`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      )
    ),
    part(
      "03",
      "Measuring elements and layout thrashing",
      3,
      p(
        "`el.getBoundingClientRect()` returns `{ top, left, right, bottom, width, height }` relative to the viewport. Reading geometry after mutating styles forces the browser to compute layout synchronously (**forced synchronous layout**)."
      ),
      warn(
        "Avoid read-write-read-write loops (layout thrashing)",
        "If you loop over 100 elements reading el.offsetHeight and then writing el.style.height in each iteration, the browser recalculates layout 100 times. Batch all reads first, then batch all writes."
      ),
      note(
        "getComputedStyle()",
        "el.style only reads inline styles set via JS or the style='' attribute. To read the final resolved CSS value from stylesheets, call getComputedStyle(el).getPropertyValue('color')."
      )
    ),
  ],
  mistakes: [
    {
      title: "Reading el.style.color expecting a CSS stylesheet value",
      body: "el.style only reflects inline styles. Use getComputedStyle(el) to inspect computed stylesheet rules.",
    },
    {
      title: "Interleaving DOM measurements and style mutations inside a loop",
      body: "Batch all getBoundingClientRect / offsetWidth reads together before applying style writes.",
    },
  ],
  exercises: [
    ex(
      "m27-e3",
      "code",
      "Batch reads before writes",
      "Write `matchMaxWidth(elements)` that reads `getBoundingClientRect().width` for every element first to find the maximum width, and only then sets `el.style.width` on all elements.",
      `function matchMaxWidth(elements) {
  // read all widths first, then write
}`,
      undefined,
      [
        "Map `elements` to widths using `el.getBoundingClientRect().width`.",
        "Compute `Math.max(...widths)` and apply `el.style.width = max + 'px'` in a second loop.",
      ],
      `function matchMaxWidth(elements) {
  if (elements.length === 0) return;
  const max = Math.max(
    ...elements.map((el) => el.getBoundingClientRect().width)
  );
  for (const el of elements) {
    el.style.width = \`\${max}px\`;
  }
}`,
      "Separating the read phase from the write phase prevents N forced synchronous layouts.",
      { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Prefer classList and CSS custom properties over inline style strings.",
    "data-kebab-case attributes map automatically to dataset.kebabCase.",
    "Batch layout reads before DOM writes to prevent layout thrashing.",
  ],
  next: {
    id: "m27-review",
    title: "Module 27 review: DOM builder",
    why: "Review DOM selection, safe element creation, and layout measurement with a mini project and quiz.",
  },
});
