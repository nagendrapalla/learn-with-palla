// Module 10, Project 4: Console contact book.
import { project, p, h3, ul, table } from "./_kit.js";

export default project({
  id: "m10-contact-book",
  n: 49,
  base: 45,
  module: 10,
  title: "Project 4: Console contact book",
  subtitle: "Encapsulated contact storage, duplicate protection, case-insensitive search and removal",
  intro:
    "Build a console contact directory storing names and phone numbers, guarding against blank or duplicate entries, supporting case-insensitive search, and deleting entries cleanly by compacting the backing array.",
  uses: "Modules 5, 7, 8 and 9: encapsulation, array compaction, Strings and exceptions",
  minutes: 25,
  objectives: [
    "Encapsulate a Contact[] array with add, find (case-insensitive) and remove operations",
    "Compact array slots cleanly after deleting an entry without leaving null holes",
    "Prevent duplicate contact names case-insensitively",
  ],
  plan: [
    p("Removing an item from a plain array means shifting trailing elements left by one slot and clearing the final slot to `null` so no dangling reference stays alive for GC."),
    h3("Commands"),
    ul("`add <name> <phone>` — rejects duplicates ignoring case.", "`find <prefix>` — prints all matching contacts case-insensitively.", "`remove <name>` — deletes exact case-insensitive match.", "`list` & `quit`."),
    table(["Method", "Responsibility"],
      ["`ContactBook.add`", "Checks duplicates case-insensitively; grows array if needed."],
      ["`ContactBook.remove`", "Shifts slots left and nulls tail slot."],
      ["`ContactBook.findPrefix`", "Lowercases both sides and uses `startsWith`."],
    ),
  ],
  project: {
    title: "ContactBookApp",
    goal: "A clean console contact book supporting add, case-insensitive search, remove and list commands.",
    requirements: [
      "Store `record Contact(String name, String phone)` inside an encapsulated `ContactBook`",
      "Reject duplicate names (case-insensitive) cleanly",
      "Shift subsequent array elements left on `remove` and clear the freed slot to `null`",
      "Support `add`, `find`, `remove`, `list` and `quit` commands",
    ],
    steps: [
      "Write `record Contact(String name, String phone)` with non-blank validation.",
      "Implement `add`, `remove`, `find`, and `list` inside `ContactBook`.",
      "Drive `ContactBook` from `main` using `Scanner`.",
    ],
    starter: {
      filename: "ContactBookApp.java",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nrecord Contact(String name, String phone) {}\n\npublic class ContactBookApp {\n    public static void main(String[] args) {\n        // TODO: interactive add, find, remove, list, quit\n    }\n}\n`,
    },
    stretch: [
      "Validate phone characters (`+`, digits, `-`) with a loop or regex.",
      "Add an `update <name> <newPhone>` command.",
    ],
    solution: {
      filename: "ContactBookApp.java",
      stdin: "add Asha 555-0101\nadd Ashwin 555-0199\nadd asha 555-9999\nfind ash\nremove asha\nlist\nquit\n",
      output: "Saved Asha\nSaved Ashwin\nDuplicate contact: asha\nAsha: 555-0101\nAshwin: 555-0199\nRemoved asha\nAshwin: 555-0199",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nrecord Contact(String name, String phone) {\n    Contact {\n        if (name == null || name.isBlank() || phone == null || phone.isBlank()) {\n            throw new IllegalArgumentException("Name and phone required");\n        }\n        name = name.trim();\n        phone = phone.trim();\n    }\n}\n\nclass ContactBook {\n    private Contact[] entries = new Contact[4];\n    private int size = 0;\n\n    boolean add(Contact c) {\n        for (int i = 0; i < size; i++) {\n            if (entries[i].name().equalsIgnoreCase(c.name())) return false;\n        }\n        if (size == entries.length) entries = Arrays.copyOf(entries, entries.length * 2);\n        entries[size++] = c;\n        return true;\n    }\n\n    void find(String prefix) {\n        String low = prefix.toLowerCase();\n        int hits = 0;\n        for (int i = 0; i < size; i++) {\n            if (entries[i].name().toLowerCase().startsWith(low)) {\n                System.out.println(entries[i].name() + ": " + entries[i].phone());\n                hits++;\n            }\n        }\n        if (hits == 0) System.out.println("No matches");\n    }\n\n    boolean remove(String name) {\n        for (int i = 0; i < size; i++) {\n            if (entries[i].name().equalsIgnoreCase(name)) {\n                for (int j = i; j < size - 1; j++) entries[j] = entries[j + 1];\n                entries[--size] = null;\n                return true;\n            }\n        }\n        return false;\n    }\n\n    void list() {\n        if (size == 0) { System.out.println("Empty book"); return; }\n        for (int i = 0; i < size; i++) {\n            System.out.println(entries[i].name() + ": " + entries[i].phone());\n        }\n    }\n}\n\npublic class ContactBookApp {\n    public static void main(String[] args) {\n        ContactBook book = new ContactBook();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("quit")) break;\n                String[] parts = line.split("\\\\s+", 3);\n                switch (parts[0]) {\n                    case "add" -> System.out.println(book.add(new Contact(parts[1], parts[2])) ? "Saved " + parts[1] : "Duplicate contact: " + parts[1]);\n                    case "find" -> book.find(parts[1]);\n                    case "remove" -> System.out.println(book.remove(parts[1]) ? "Removed " + parts[1] : "Not found: " + parts[1]);\n                    case "list" -> book.list();\n                    default -> System.out.println("Unknown command");\n                }\n            }\n        }\n    }\n}`,
    },
    solutionNote:
      "Clearing entries[--size] = null after shifting left prevents obsolete object references from sitting past size (a classic GC memory-leak lesson!).",
  },
  extend: [
    "Sort entries alphabetically before `list`.",
    "Add an optional email field on `Contact` using overloaded constructors.",
  ],
  takeaways: [
    "Nulling freed array tail slots keeps unreachable objects eligible for garbage collection.",
    "Lowercase both query and stored strings for predictable case-insensitive search.",
  ],
  next: {
    id: "m10-todo-list",
    connection: "Next project: track states cleanly with enum and classes in a To-Do Task Manager.",
  },
  references: [
    { title: "Effective Java (3rd ed.), Item 7 — Eliminate Obsolete Object References", author: "Joshua Bloch", year: 2018, note: "Explains nulling out array slots above active size." },
  ],
});

