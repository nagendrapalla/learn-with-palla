import { overview } from "./_kit.js";

export default overview({
  id: "m24-overview", module: 24,
  title: "Module 24: Advanced Object-Oriented Python",
  subtitle: "The data model, descriptors, object creation, dynamic attributes, metaclasses and the internals of ABCs and dataclasses",
  intro: "Module 24 shows how Python’s object system works from the inside. By the end you can make your own types work with every operator and built-in, write descriptors, control how objects are created and how attributes are found, write metaclasses and know when not to, and explain how abstract base classes and dataclasses are built.",
  objectives: ["Implement the special methods that make a class feel built in, with correct use of NotImplemented", "Write data and non-data descriptors, and explain how property and methods work", "Use __new__, __slots__ and the MRO with understanding", "Intercept attribute access with __getattr__, __getattribute__ and __setattr__, and build a proxy", "Write a metaclass, and choose __init_subclass__ when it is enough", "Explain how ABCMeta and the dataclass decorator work"],
  fits: "Level 2 taught you to use classes well. This module shows you the machinery under them. It is what lets you read framework code, such as an ORM or a validation library, and understand why it works.",
  before: ["m23-overview"], beforeNotes: ["Module 23 comes first. Module 22’s lookup order for attributes is the base of this module."],
  ids: ["m24-data-model", "m24-descriptors", "m24-new-init-slots", "m24-dynamic-attributes", "m24-metaclasses", "m24-abc-dataclass-internals", "m24-review", "m24-interview"],
  notes: ["Special methods, operators, reflected and in-place forms, and container protocols.", "The descriptor protocol, validated attributes, property internals and bound methods.", "__new__ and __init__, immutable subclasses, singletons, slots and the C3 MRO.", "__getattr__, __getattribute__, __setattr__ and proxies.", "type, metaclasses, __prepare__, __call__ and __init_subclass__.", "How ABCMeta, register, subclass hooks and the dataclass decorator work.", "A recap, a mini project, a real-world case and a 15-question quiz.", "The questions asked about these ideas, with answers."],
  aside: ["Practice packs", "Most exercises come with tests in the practice pack. Write your answers in exercises.py, and run python -m unittest -v."],
  takeaways: ["Module 24 has six lessons, a review with a mini project and quiz, and an interview-questions page.", "Every lesson ends with six exercises, and most come with tests in the practice pack."],
  next: { id: "m24-data-model", connection: "Start with the special methods that the language calls for you." },
});
