import { overview } from "./_kit.js";

export default overview({
  id: "m27-overview",
  module: 27,
  title: "Module 27: DOM Fundamentals",
  subtitle: "DOM tree, selecting and traversing elements, creating/inserting/removing nodes and styling.",
  intro:
    "In the browser, the Document Object Model (DOM) turns an HTML document into a live tree of JavaScript objects. Every element, attribute, and text node can be queried, created, moved, styled, and measured dynamically.",
  fits:
    "Applies your JavaScript object, class, and event-loop knowledge to live web pages, setting up Module 28 (Browser Events) and Module 29 (Browser Storage and APIs).",
  objectives: [
    "Select elements cleanly with querySelector, querySelectorAll, and getElementById",
    "Traverse parent, child, and sibling element nodes without tripping over whitespace text nodes",
    "Create, insert, and remove elements safely without XSS bugs (textContent vs innerHTML)",
    "Update classes, inline styles, CSS variables, data-* attributes, and read layout geometry",
  ],
  ids: [
    "m27-selecting-traversing",
    "m27-creating-and-modifying",
    "m27-styles-and-layout",
    "m27-review",
    "m27-interview",
  ],
  notes: {
    "m27-selecting-traversing": "querySelector, querySelectorAll, live vs static collections and element traversal.",
    "m27-creating-and-modifying": "createElement, append, DocumentFragment, textContent vs innerHTML.",
    "m27-styles-and-layout": "classList, style, CSS custom properties, dataset and getBoundingClientRect.",
    "m27-review": "DOMBuilder mini project, real-world layout thrashing case and 15-question quiz.",
    "m27-interview": "Interview Q&A on DOM selection, NodeList vs HTMLCollection, XSS and reflows.",
  },
  aside: [
    "Practise in browser DevTools",
    "Open any web page's DevTools Console and test querySelectorAll, classList, and getBoundingClientRect live.",
  ],
  takeaways: [
    "querySelectorAll returns a static NodeList; getElementsBy* returns a live HTMLCollection.",
    "Always use textContent (not innerHTML) for untrusted user input to prevent XSS.",
    "Batch DOM writes with DocumentFragment and avoid interleaving layout reads and writes.",
  ],
  next: {
    id: "m27-selecting-traversing",
    title: "Selecting and traversing the DOM",
    why: "Start by finding elements accurately and walking the element tree.",
  },
});
