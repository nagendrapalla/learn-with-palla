import { overview } from "./_kit.js";

export default overview({
  id: "m22-overview",
  module: 22,
  title: "Module 22: JavaScript Iterators",
  subtitle: "The iteration protocol, Symbol.iterator, custom iterables and ES2025 iterator helpers.",
  intro:
    "Arrays hold all their elements in memory at once. Iterators let JavaScript produce values one at a time on demand—powering for-of loops, spread syntax, destructuring, Sets, Maps, and infinite lazy sequences.",
  fits:
    "Follows Module 21 (Functional Programming) by showing how lazy pull-based iteration avoids allocating intermediate arrays, and sets up Module 23 (Generators).",
  objectives: [
    "Distinguish the iterable protocol from the iterator protocol",
    "Implement Symbol.iterator on custom classes and objects",
    "Build lazy and infinite sequences without exhausting memory",
    "Use ES2025 Iterator helper methods (map, filter, take, drop, toArray)",
  ],
  ids: [
    "m22-protocol",
    "m22-custom-iterables",
    "m22-review",
    "m22-interview",
  ],
  notes: {
    "m22-protocol": "Iterable vs iterator, Symbol.iterator, for-of and spread integration.",
    "m22-custom-iterables": "Custom iterable classes, infinite sequences and ES2025 Iterator helpers.",
    "m22-review": "LazyRange mini project, real-world streaming case and 15-question quiz.",
    "m22-interview": "Interview Q&A on Symbol.iterator, protocols and lazy iteration.",
  },
  aside: [
    "Pull vs push",
    "An iterator is a pull-based stream: the consumer asks for the next value with .next() only when it needs it.",
  ],
  takeaways: [
    "An iterable implements [Symbol.iterator](), which returns an iterator.",
    "An iterator implements next(), returning { value, done }.",
    "ES2025 Iterator helpers (take, map, filter, toArray) evaluate lazily.",
  ],
  next: {
    id: "m22-protocol",
    title: "The iteration protocol and Symbol.iterator",
    why: "Start by seeing what for-of and spread actually call under the hood.",
  },
});
