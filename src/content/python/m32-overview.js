import { overview } from "./_kit.js";

export default overview({
  id: "m32-overview", module: 32,
  title: "Module 32: Advanced Python Language Features",
  subtitle: "Advanced typing, metaprogramming, import hooks and an introduction to the C API",
  intro: "Module 32 takes you to the edges of the language. By the end you can describe code precisely with types, create and register classes while the program runs, change where modules come from, and call into C. These are the tools of frameworks and libraries, and understanding them lets you read the code of those libraries, and know when not to use the tools yourself.",
  objectives: ["Use Protocol, generics, the type statement, Literal, TypedDict and overload, and explain what annotations do at run time", "Create classes with type(), register subclasses with __init_subclass__, and write class decorators", "Use inspect to look at live code", "Write a finder and a loader, and import by name safely", "Call C with ctypes, and share memory with memoryview", "Explain what an extension module and the C API are"],
  fits: "Everything in this module is power that costs readability. A good library hides it, so that users never see it. A good programmer knows that it exists, and reaches for it last.",
  before: ["m31-overview"], beforeNotes: ["Module 31 comes first. This module relies on decorators, classes, the data model and the import system from earlier modules."],
  ids: ["m32-typing", "m32-metaprogramming", "m32-import-hooks", "m32-c-api", "m32-review", "m32-interview"],
  notes: ["Protocol, generics, aliases, Literal, TypedDict, overload and what runs.", "type(), __init_subclass__, class decorators and inspect.", "importlib, finders, loaders, sys.meta_path and the risks.", "ctypes, memoryview, extension modules and the C API.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Syntax versions", "Some examples use syntax from Python 3.12, the generic syntax def f[T] and the type statement, and a few features of Python 3.14, which are marked in the text with the version that introduced them."],
  takeaways: ["Module 32 has four lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m32-typing", connection: "Start with what type hints are, and what they are not." },
});
