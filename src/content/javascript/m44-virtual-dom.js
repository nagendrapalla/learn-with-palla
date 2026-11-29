import { project, ol, t } from "./_kit.js";

export default project({
  id: "m44-virtual-dom",
  n: 170,
  base: 167,
  module: 44,
  title: "Project 3: Virtual DOM diffing engine",
  subtitle: "VDOM tree, diff algorithm, patch application and keyed reconciliation.",
  intro:
    "Build a Virtual DOM (`h(type, props, ...children)`) and a `diff(oldVNode, newVNode)` engine that compares two VDOM trees and emits minimal patch instructions (`REPLACE`, `TEXT`, `PROPS`, `CHILDREN`).",
  uses: "Modules 21 (Recursion), 27 (DOM) and 38 (Rendering Performance)",
  objectives: [
    "Represent elements and text nodes cleanly as plain VNode objects",
    "Compute minimal prop and child diffs recursively",
    "Understand why `key` attributes avoid recreating reordered list items",
  ],
  plan: [
    ol(
      t("h() factory", "Build `h(tag, props, ...children)` flattening arrays and wrapping strings."),
      t("diffProps()", "Emit `SET_PROP` / `REMOVE_PROP` patches only for changed keys."),
      t("diff()", "Handle node replacement, text updates, prop diffs, and recursive child diffs.")
    ),
  ],
  project: {
    title: "Virtual DOM differ",
    description:
      "Compute minimal patch operations between two VDOM trees in pure JavaScript.",
    solution: {
      code: `function h(type, props = {}, ...children) {
  return { type, props, children: children.flat() };
}

function diffProps(oldP = {}, newP = {}) {
  const patches = [];
  for (const k of Object.keys(newP)) {
    if (oldP[k] !== newP[k]) patches.push({ op: "SET_PROP", key: k, value: newP[k] });
  }
  for (const k of Object.keys(oldP)) {
    if (!(k in newP)) patches.push({ op: "REMOVE_PROP", key: k });
  }
  return patches;
}

function diff(oldNode, newNode, path = "root") {
  if (oldNode === newNode) return [];
  if (typeof oldNode === "string" || typeof newNode === "string") {
    return oldNode === newNode ? [] : [{ op: "TEXT", path, value: newNode }];
  }
  if (oldNode.type !== newNode.type) {
    return [{ op: "REPLACE", path, node: newNode }];
  }
  const patches = [];
  for (const p of diffProps(oldNode.props, newNode.props)) {
    patches.push({ ...p, path });
  }
  const len = Math.max(oldNode.children.length, newNode.children.length);
  for (let i = 0; i < len; i++) {
    const cOld = oldNode.children[i];
    const cNew = newNode.children[i];
    if (cOld === undefined) patches.push({ op: "APPEND", path, node: cNew });
    else if (cNew === undefined) patches.push({ op: "REMOVE", path: \`\${path}.\${i}\` });
    else patches.push(...diff(cOld, cNew, \`\${path}.\${i}\`));
  }
  return patches;
}

const v1 = h("div", { class: "card" }, h("h1", {}, "Hello"), h("p", {}, "Old"));
const v2 = h("div", { class: "card active" }, h("h1", {}, "Hello"), h("p", {}, "New"));
console.log(diff(v1, v2));`,
      output: `[
  { op: 'SET_PROP', key: 'class', value: 'card active', path: 'root' },
  { op: 'TEXT', path: 'root.1.0', value: 'New' }
]`,
      explanation:
        "Diffing emits only the two minimal patches (`class` prop update and `<p>` text update) while skipping the unchanged `<h1>` subtree.",
    },
  },
  extend: [
    t("DOM patcher", "Write `applyPatches(rootEl, patches)` in a browser to apply the generated patches to real DOM nodes."),
    t("Keyed children", "Use `props.key` in a Map so inserting an item at index 0 doesn't diff every following sibling."),
  ],
  takeaways: [
    "VDOM diffing reduces expensive DOM mutations to minimal patches.",
    "Comparing `oldNode === newNode` short-circuits unchanged subtrees immediately.",
  ],
  next: {
    id: "m44-observable-stream",
    title: "Project 4: Observable stream library with async generators",
    why: "Next, compose lazy pull-based async streams with `async function*`.",
  },
});
