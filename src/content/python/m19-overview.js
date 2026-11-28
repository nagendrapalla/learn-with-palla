import { overview } from "./_kit.js";

export default overview({
  id: "m19-overview", module: 19,
  title: "Module 19: Type Hints and Modern Python",
  subtitle: "Type hints, generics, dataclasses, pattern matching and recent syntax",
  intro: "Module 19 brings your Python up to date. By the end you can annotate code so that a checker and a reader can follow it, describe exact types with Literal, TypedDict, Protocol and generics, write records as dataclasses, take data apart with match and case, and use the smaller features that recent versions added.",
  objectives: ["Write type hints for parameters, results and variables, and explain what checkers do with them", "Use Literal, TypedDict, Callable, aliases and Protocol", "Write generic functions and classes with TypeVar and the Python 3.12 syntax", "Write dataclasses with defaults, frozen and ordered options and post-init checks", "Use structural pattern matching with sequence, mapping and class patterns", "Use the walrus operator, dictionary union, tomllib, Self and override"],
  fits: "Type hints turn a program into documentation that a tool can check, and they are standard practice in professional Python. Dataclasses and pattern matching change how modern code is written. Reading this module’s features in other people’s code is as important as writing them in your own.",
  before: ["m18-overview"], beforeNotes: ["Module 18 comes first. Dataclasses and enums were introduced there."],
  ids: ["m19-type-hints-basics", "m19-typing-tools", "m19-generics", "m19-dataclasses", "m19-pattern-matching", "m19-modern-syntax", "m19-review", "m19-interview"],
  notes: ["Annotations, Optional and union types, Any, abstract types and static checkers.", "Literal, TypedDict, Callable, aliases, Protocol, Final and NewType.", "TypeVar, generic functions and classes, bounds and variance.", "Dataclasses in depth: fields, frozen, order, slots and post-init.", "match and case with sequence, mapping and class patterns, guards and captures.", "The walrus operator, f-string and dictionary features, tomllib, Self, override and versions.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Some features need a newer Python", "Pattern matching needs Python 3.10, the except* and tomllib features need 3.11, and the generic and type syntax needs 3.12. Each code block that needs a newer version carries a badge. The practice packs for this module run best on Python 3.12 or newer."],
  takeaways: ["Module 19 has six lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m19-type-hints-basics", connection: "Start with what a type hint is, and what it is not." },
});
