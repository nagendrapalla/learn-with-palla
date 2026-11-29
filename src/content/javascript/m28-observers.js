import {
  lesson,
  p,
  note,
  code,
  part,
  ex,
} from "./_kit.js";

export default lesson({
  id: "m28-observers",
  n: 107,
  module: 28,
  title: "IntersectionObserver and MutationObserver",
  subtitle: "Lazy loading with IntersectionObserver and DOM change tracking with MutationObserver.",
  intro:
    "Listening to scroll events and calling getBoundingClientRect() on every frame hurts battery and frame rates. Browser Observer APIs let the rendering engine notify your callback asynchronously only when visibility or DOM structure actually changes.",
  objectives: [
    "Detect when elements enter or leave the viewport with IntersectionObserver",
    "React to DOM attribute or subtree changes with MutationObserver",
    "Disconnect observers cleanly when no longer needed",
  ],
  parts: [
    part(
      "01",
      "IntersectionObserver for visibility & lazy loading",
      3,
      p(
        "`new IntersectionObserver(callback, { root, rootMargin, threshold })` fires off the main scroll path whenever observed elements cross the visibility threshold."
      ),
      code(
        `const observer = new IntersectionObserver((entries, obs) => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src;
      obs.unobserve(img); // loaded once, stop watching
    }
  }
}, { rootMargin: "200px" });

document.querySelectorAll("img[data-src]").forEach((img) => observer.observe(img));`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      ),
      note(
        "rootMargin for preloading",
        "Setting rootMargin: '200px' triggers the callback 200px before an image scrolls into view, so images appear already loaded."
      )
    ),
    part(
      "02",
      "MutationObserver for DOM changes",
      2,
      p(
        "`new MutationObserver(callback)` batches DOM mutations (added/removed children, attribute changes, text changes) and delivers `MutationRecord[]` at the microtask checkpoint."
      ),
      code(
        `const domObserver = new MutationObserver((records) => {
  for (const rec of records) {
    console.log("Mutation type:", rec.type, "added:", rec.addedNodes.length);
  }
});

const container = document.querySelector("#feed");
domObserver.observe(container, { childList: true, subtree: true });
// Later: domObserver.disconnect();`,
        undefined,
        { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
      )
    ),
  ],
  mistakes: [
    {
      title: "Forgetting to call unobserve() or disconnect()",
      body: "For one-shot lazy loading or infinite-scroll sentinels that are removed, call obs.unobserve(entry.target) or obs.disconnect() to avoid wasted work.",
    },
    {
      title: "Mutating the observed element unconditionally inside MutationObserver",
      body: "Modifying the same attribute you are observing without guarding can trigger an infinite mutation feedback loop.",
    },
  ],
  exercises: [
    ex(
      "m28-e4",
      "code",
      "One-shot reveal observer",
      "Write `revealOnVisible(elements)` using `IntersectionObserver` so that when each element has `entry.isIntersecting === true`, it adds class `'is-visible'` and calls `obs.unobserve(entry.target)`.",
      `function revealOnVisible(elements) {
  // observe elements and reveal once on intersection
}`,
      undefined,
      [
        "Create `const obs = new IntersectionObserver((entries, observer) => { ... }, { threshold: 0.1 })`.",
        "Inside the loop, if `entry.isIntersecting`, add `'is-visible'` to `entry.target.classList` and call `observer.unobserve(entry.target)`.",
      ],
      `function revealOnVisible(elements) {
  const obs = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.1 }
  );
  for (const el of elements) obs.observe(el);
  return obs;
}`,
      "Unobserving each element right after revealing it avoids unnecessary callbacks on future scrolls.",
      { verify: false, reason: "Requires a browser DOM; cannot run in Node.js." }
    ),
  ],
  takeaways: [
    "IntersectionObserver replaces scroll-listener bounding-box polling.",
    "MutationObserver delivers batched DOM changes as microtasks.",
    "Always unobserve() one-shot targets or disconnect() when tearing down.",
  ],
  next: {
    id: "m28-review",
    title: "Module 28 review: event-driven todo",
    why: "Consolidate bubbling, delegation, CustomEvent, and Observers with a mini project and quiz.",
  },
});
