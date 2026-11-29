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
  id: "m38-rendering-pipeline",
  n: 146,
  module: 38,
  title: "Rendering pipeline, layout thrash and requestAnimationFrame",
  subtitle: "Style/layout/paint/composite, read-then-write pattern, will-change and rAF.",
  intro:
    "Every visual frame goes through up to five browser stages: JavaScript -> Style -> Layout -> Paint -> Composite. Animating properties like `top` or `width` forces Layout and Paint on every frame; animating `transform` and `opacity` jumps straight to the GPU Compositor.",
  objectives: [
    "Order the five pixel-pipeline stages: JS -> Style -> Layout -> Paint -> Composite",
    "Eliminate forced synchronous layouts by reading geometry before mutating styles",
    "Use `transform` and `opacity` (and `will-change` sparingly) for 60/120fps animations",
  ],
  parts: [
    part(
      "01",
      "Compositor-only properties vs Layout triggers",
      3,
      p(
        "Changing `width`, `height`, `top`, or `left` invalidates **Layout** (reflow) and **Paint**. Changing `transform: translateX(...)` or `opacity` on a promoted layer skips Layout and Paint completely and runs on the **Compositor** thread."
      ),
      code(
        `// Smooth compositor-only animation with rAF
function slideIn(el, targetX, durationMs = 300) {
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / durationMs);
    el.style.transform = \`translateX(\${(1 - t) * targetX}px)\`;
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}`,
        undefined,
        { verify: false, reason: "Requires a browser DOM and requestAnimationFrame; cannot run in Node.js." }
      ),
      warn(
        "Don't overuse CSS `will-change: transform`",
        "Each promoted layer consumes GPU texture memory. Apply `will-change` only to elements actively animating, or remove it when done."
      ),
      note(
        "Batching DOM reads & writes",
        "Reading `offsetHeight` or `getBoundingClientRect()` right after writing a style forces a synchronous layout inside JS. Group all reads first, then all writes."
      )
    ),
  ],
  mistakes: [
    {
      title: "Animating `left`/`top` instead of `transform: translate(...)`",
      body: "left/top trigger layout recalculation every frame, dropping frames on low-end devices.",
    },
    {
      title: "Putting `will-change: transform` on `*` or hundreds of cards",
      body: "Over-promoting layers exhausts GPU memory and slows down compositing.",
    },
  ],
  exercises: [
    ex(
      "m38-e2",
      "code",
      "Compositor-friendly stagger reveal",
      "Write `staggerShift(elements, dx)` that reads each element's current `dataset.offset` (or 0) first, and then in a second pass sets `el.style.transform = 'translateX(...px)'` inside `requestAnimationFrame`.",
      `function staggerShift(elements, dx) {
  // apply transform inside requestAnimationFrame
}`,
      undefined,
      [
        "Compute the target offsets first, then inside `requestAnimationFrame(() => { ... })` apply `el.style.transform`.",
      ],
      `function staggerShift(elements, dx) {
  const targets = elements.map((el, i) => Number(el.dataset.offset || 0) + (i + 1) * dx);
  requestAnimationFrame(() => {
    elements.forEach((el, i) => {
      el.style.transform = \`translateX(\${targets[i]}px)\`;
    });
  });
}`,
      "Using transform inside requestAnimationFrame avoids layout recalculations and syncs writes to the next paint frame.",
      { verify: false, reason: "Requires a browser DOM and requestAnimationFrame; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "Pixel pipeline: JS -> Style -> Layout -> Paint -> Composite.",
    "Animate `transform` and `opacity` instead of `top`/`left`/`width`/`height`.",
    "Batch reads before writes and apply `will-change` sparingly.",
  ],
  next: {
    id: "m38-profiling",
    title: "CPU profiling, flame charts and long-task detection",
    why: "Next, read Chrome DevTools flame charts to pinpoint exact hot functions.",
  },
});
