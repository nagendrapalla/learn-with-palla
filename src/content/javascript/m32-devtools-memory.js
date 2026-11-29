import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m32-devtools-memory",
  n: 127,
  module: 32,
  title: "DevTools Memory tab: heap snapshots and timelines",
  subtitle: "Heap snapshot workflow, allocation timeline, retention chains and SharedArrayBuffer.",
  intro:
    "Guessing where memory is leaking wastes hours. Chrome DevTools Memory panel (and Node.js --inspect with DevTools) lets you capture heap snapshots, diff allocations between two actions, and trace the exact Retainers chain keeping an object alive.",
  objectives: [
    "Use the 3-snapshot technique (before -> action -> after) to isolate leaks",
    "Read Shallow Size vs Retained Size and the Retainers tree",
    "Inspect live allocations with Allocation Instrumentation on Timeline",
  ],
  parts: [
    part(
      "01",
      "The 3-snapshot leak-hunting technique",
      3,
      p(
        "1. Open the page, click the **trash can** icon to force a GC, and take **Snapshot 1** (baseline).\n2. Perform the suspected leaky action (open and close a modal/route 5 times), force GC, and take **Snapshot 2**.\n3. Repeat once more and take **Snapshot 3**.\n4. Select Snapshot 3 and switch the dropdown from *Summary* to **Objects allocated between Snapshot 1 and Snapshot 2**—anything still alive after step 3 is likely leaking."
      ),
      note(
        "Shallow Size vs Retained Size",
        "Shallow Size is the memory of the object itself. Retained Size is all the memory that would be freed if that object became unreachable—always sort by Retained Size to find the root culprit."
      )
    ),
    part(
      "02",
      "Reading Retainers and Detached elements",
      3,
      p(
        "In the Summary view, type **`Detached`** in the Class filter to spot `Detached HTMLDivElement` / `Detached Text` nodes that were removed from the DOM but are still pinned by JavaScript. Clicking any leaked object opens the **Retainers** pane at the bottom, showing the exact property or closure keeping it reachable from `Window`."
      ),
      code(
        `// In Node.js, inspect heap usage programmatically via process.memoryUsage()
const { heapUsed, heapTotal } = process.memoryUsage();
console.log("heapUsed MB:", (heapUsed / 1024 / 1024).toFixed(2));`,
        undefined,
        { verify: false, reason: "Heap measurements vary per run; illustrative monitoring snippet." }
      )
    ),
  ],
  mistakes: [
    {
      title: "Taking only one heap snapshot without comparing before/after",
      body: "A single snapshot shows normal baseline objects; comparing snapshots across repeated open/close cycles isolates objects that fail to drop.",
    },
    {
      title: "Forgetting to strip console.log(largeObj) in production",
      body: "Keeping DevTools open with console.log(obj) retains references to logged objects in the console buffer.",
    },
  ],
  exercises: [
    ex(
      "m32-e4",
      "code",
      "Diagnose a detached DOM leak",
      "Given the buggy modal code below, fix `openModal` / `closeModal` so `cachedBody` does not retain a detached DOM node and the Escape listener is removed on close.",
      `let cachedBody = null;
function openModal() {
  cachedBody = document.createElement("div");
  document.body.append(cachedBody);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}
function closeModal() {
  cachedBody?.remove();
}`,
      undefined,
      [
        "Use an `AbortController` to remove the `keydown` listener on close.",
        "Set `cachedBody = null` inside `closeModal()` after removing it from the DOM.",
      ],
      `let cachedBody = null;
let ac = null;

function openModal() {
  ac = new AbortController();
  cachedBody = document.createElement("div");
  document.body.append(cachedBody);
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") closeModal();
    },
    { signal: ac.signal }
  );
}

function closeModal() {
  ac?.abort();
  ac = null;
  cachedBody?.remove();
  cachedBody = null;
}`,
      "Aborting the listener and clearing cachedBody releases both the detached DOM subtree and the keydown closure.",
      { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Use the 3-snapshot comparison technique to isolate retained objects across repeated actions.",
    "Filter by 'Detached' to find removed DOM trees still pinned by JS.",
    "Retained Size shows how much memory will be freed when a retainer link is broken.",
  ],
  next: {
    id: "m32-review",
    title: "Module 32 review: leak-free cache",
    why: "Consolidate GC, WeakMap/WeakRef, leak patterns, and DevTools profiling with a mini project and quiz.",
  },
});
