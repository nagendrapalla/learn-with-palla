import { overview } from "./_kit.js";

export default overview({
  id: "m42-overview",
  module: 42,
  title: "Module 42: JavaScript Design Patterns and Architecture",
  subtitle: "Creational, structural and behavioural patterns, event-driven architecture and plugin systems.",
  intro:
    "Classic Gang-of-Four patterns look much simpler in JavaScript than in Java or C++ because JavaScript has first-class functions, closures, object literals, and ES modules. Knowing how to adapt Factory, Builder, Adapter, Facade, Strategy, Command, Observer, and Plugin pipelines keeps larger codebases modular and testable.",
  fits:
    "Draws together closures, classes, modules, and metaprogramming into application architecture before Module 43 (Testing & Debugging) and Module 44 (Advanced Projects).",
  objectives: [
    "Implement idiomatic Factory, Module Singleton, Builder, and Object Pool patterns",
    "Simplify messy interfaces and share heavy state using Adapter, Decorator, Facade, and Flyweight",
    "Decouple workflows with Observer, Command (undo/redo), Strategy, and State",
    "Structure layered apps with Dependency Injection and middleware-style Plugin pipelines",
  ],
  ids: [
    "m42-creational",
    "m42-structural",
    "m42-behavioural",
    "m42-architecture",
    "m42-review",
    "m42-interview",
  ],
  notes: {
    "m42-creational": "Factory functions, ES module singletons, fluent Builder and Object Pool.",
    "m42-structural": "Adapter, higher-order Decorator, Facade and Flyweight sharing.",
    "m42-behavioural": "Observer/pub-sub, Command with undo, Strategy table and State pattern.",
    "m42-architecture": "Layered architecture, DI in plain JS and middleware plugin systems.",
    "m42-review": "PluginBus mini project, real-world middleware case and 15-question quiz.",
    "m42-interview": "Interview Q&A on GoF patterns in JS, event-driven architecture and DI.",
  },
  aside: [
    "Don't force Java-style ceremony into JS",
    "In JavaScript, a Strategy is often just a plain object mapping keys to functions—no AbstractStrategy interface class needed.",
  ],
  takeaways: [
    "ES modules already provide clean Singleton semantics without `getInstance()` boilerplate.",
    "Strategy maps replace sprawling `switch` blocks with extensible lookup tables.",
    "Dependency Injection via function parameters makes unit testing trivial without frameworks.",
  ],
  next: {
    id: "m42-creational",
    title: "Creational patterns: Factory, Singleton, Builder and Pool",
    why: "Start with idiomatic ways to construct, configure, and reuse objects.",
  },
});
