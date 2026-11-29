// JavaScript course, Module 13, Project 4: Contact manager.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-contact-manager",
  n: 51,
  base: 47,
  module: 13,
  title: "Project 4: Contact manager",
  subtitle: "CRUD operations on an array of objects with search and sort",
  intro:
    "Build an in-memory contact manager supporting Create, Read, Update, Delete (CRUD), case-insensitive search, and alphabetical sorting.",
  uses: "Modules 9, 10, 11 and 12 (array pipelines, object spread, string search, and Error validation)",
  objectives: [
    "Implement immutable CRUD helpers (`addContact`, `updateContact`, `deleteContact`)",
    "Search contacts by partial name or email (case-insensitive)",
    "Prevent duplicate contact IDs or emails",
  ],
  plan: [
    ol(
      t("Add & validate", "Reject duplicate `id` with an `Error`."),
      t("Update & delete", "Use `.map(...)` for updates and `.filter(...)` for deletion."),
      t("Search & sort", "Filter with `.toLowerCase().includes(...)` and sort with `localeCompare`."),
    ),
  ],
  project: {
    title: "In-Memory Contact Manager",
    goal: "Implement `addContact`, `updateContact`, `deleteContact`, and `searchContacts` on an array of `{ id, name, phone }`.",
    requirements: [
      "Return new arrays on every write (no in-place mutation)",
      "Throw `Error` if adding an existing `id`",
    ],
    steps: [
      "Implement `addContact(list, contact)`.",
      "Implement `updateContact(list, id, patch)` using `map` and spread.",
      "Implement `searchContacts(list, query)`.",
    ],
    starter: 'function addContact(list, c) { return [...list, c]; }\nfunction searchContacts(list, q) { return []; }\nconst contacts = addContact([], { id: 1, name: "Asha Rao", phone: "555-0100" });\nconsole.log(searchContacts(contacts, "asha").length);',
    stretch: [
      "Export and import contacts via `JSON.stringify` / `JSON.parse`.",
    ],
    solution: {
      code: 'function addContact(list, contact) {\n  if (list.some((c) => c.id === contact.id)) throw new Error("Duplicate id");\n  return [...list, contact];\n}\nfunction updateContact(list, id, patch) {\n  return list.map((c) => (c.id === id ? { ...c, ...patch, id } : c));\n}\nfunction deleteContact(list, id) {\n  return list.filter((c) => c.id !== id);\n}\nfunction searchContacts(list, query) {\n  const q = query.trim().toLowerCase();\n  return list.filter((c) => c.name.toLowerCase().includes(q)).toSorted((a, b) => a.name.localeCompare(b.name));\n}\nlet list = addContact([], { id: 1, name: "Asha Rao", phone: "555-0100" });\nlist = updateContact(list, 1, { phone: "555-0199" });\nconsole.log(JSON.stringify(searchContacts(list, "asha")));',
      output: '[{"id":1,"name":"Asha Rao","phone":"555-0199"}]',
      explanation: "Every CRUD operation is pure, preserving history and preventing accidental aliasing.",
    },
  },
  extend: [
    "Add pagination (`page`, `pageSize`) using `slice`.",
  ],
  takeaways: [
    "`map` + spread updates one record cleanly; `filter` deletes cleanly.",
  ],
  next: { id: "m13-todo-list", connection: "Move to Project 5: build a prioritized to-do list." },
});
