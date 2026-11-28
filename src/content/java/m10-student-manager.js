// Module 10, Project 3: Student record and grade manager.
import { project, p, h3, ul, table } from "./_kit.js";

export default project({
  id: "m10-student-manager",
  n: 48,
  base: 45,
  module: 10,
  title: "Project 3: Student record and grade manager",
  subtitle: "Resizable array storage, records, averages and letter-grade lookup",
  intro:
    "Build a console roster that stores Student records in an array (growing with Arrays.copyOf when needed), prevents out-of-range grades with exceptions, and computes averages, honors status and letter grades.",
  uses: "Modules 5, 6, 8 and 9: arrays, records, Strings and validation",
  minutes: 25,
  objectives: [
    "Model immutable student entries cleanly with a Java record and compact constructor",
    "Store and grow a plain array cleanly without Collections (using count + Arrays.copyOf)",
    "Parse interactive add/list/avg/top/quit commands from Scanner",
  ],
  plan: [
    p("Since Collections (`ArrayList`) arrive in Level 2 (Module 12), practice array-backed management here using an internal array that doubles capacity via `Arrays.copyOf` when full."),
    h3("Commands"),
    ul("`add <name> <score>` — validates `0..100` score and appends a `Student`.", "`list` — prints all students with letter grades (`A`/`B`/`C`/`Review`).", "`stats` — prints class average and top scorer.", "`quit` — exits cleanly."),
    table(["Piece", "Responsibility"],
      ["`record Student(String name, int score)`", "Compact constructor guards `score` in `0..100` and non-blank `name`; helper `letterGrade()` returns A/B/C/Review."],
      ["`StudentRoster` class", "Encapsulates `Student[] items` + `int size`, growing automatically on `add`."],
      ["`main` command loop", "Reads commands inside `try (Scanner)` until `quit`."],
    ),
  ],
  project: {
    title: "StudentManager",
    goal: "A command-driven roster managing student scores (`0..100`), letter grades, and summary stats.",
    requirements: [
      "Declare `record Student(String name, int score)` validating blank name and `score < 0 || score > 100`",
      "Add `String letterGrade()` (`>= 90` A, `>= 80` B, `>= 70` C, else Review)",
      "Store records inside a `StudentRoster` using a plain array that grows via `Arrays.copyOf`",
      "Support `add <name> <score>`, `list`, `stats` and `quit` cleanly without crashing on bad scores",
    ],
    steps: [
      "Write `record Student` with validation and `letterGrade()`.",
      "Write `StudentRoster` with `add(Student)`, `size()`, `average()`, and `top()`.",
      "Connect the `Scanner` command loop in `main`.",
    ],
    starter: {
      filename: "StudentManager.java",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nrecord Student(String name, int score) {\n    // TODO: compact validation + letterGrade()\n}\n\npublic class StudentManager {\n    public static void main(String[] args) {\n        // TODO: command loop for add, list, stats, quit\n    }\n}\n`,
    },
    stretch: [
      "Add `find <name>` performing case-insensitive substring matching.",
      "Add `update <name> <newScore>` replacing the matching student record.",
    ],
    solution: {
      filename: "StudentManager.java",
      stdin: "add Asha 92\nadd Dev 78\nadd Bad 150\nlist\nstats\nquit\n",
      output: "Added Asha\nAdded Dev\nError: Score must be 0..100\nAsha: 92 (A)\nDev: 78 (C)\nAvg: 85.0, Top: Asha (92)",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nrecord Student(String name, int score) {\n    Student {\n        if (name == null || name.isBlank()) throw new IllegalArgumentException("Name required");\n        if (score < 0 || score > 100) throw new IllegalArgumentException("Score must be 0..100");\n        name = name.trim();\n    }\n\n    String letterGrade() {\n        if (score >= 90) return "A";\n        if (score >= 80) return "B";\n        if (score >= 70) return "C";\n        return "Review";\n    }\n}\n\nclass StudentRoster {\n    private Student[] items = new Student[4];\n    private int size = 0;\n\n    void add(Student s) {\n        if (size == items.length) items = Arrays.copyOf(items, items.length * 2);\n        items[size++] = s;\n    }\n\n    void printList() {\n        if (size == 0) { System.out.println("No students."); return; }\n        for (int i = 0; i < size; i++) {\n            Student s = items[i];\n            System.out.println(s.name() + ": " + s.score() + " (" + s.letterGrade() + ")");\n        }\n    }\n\n    void printStats() {\n        if (size == 0) { System.out.println("No students."); return; }\n        int sum = 0;\n        Student top = items[0];\n        for (int i = 0; i < size; i++) {\n            sum += items[i].score();\n            if (items[i].score() > top.score()) top = items[i];\n        }\n        System.out.printf("Avg: %.1f, Top: %s (%d)%n", (double) sum / size, top.name(), top.score());\n    }\n}\n\npublic class StudentManager {\n    public static void main(String[] args) {\n        StudentRoster roster = new StudentRoster();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("quit")) break;\n                String[] parts = line.split("\\\\s+");\n                try {\n                    switch (parts[0]) {\n                        case "add" -> {\n                            if (parts.length != 3) throw new IllegalArgumentException("Usage: add <name> <score>");\n                            Student s = new Student(parts[1], Integer.parseInt(parts[2]));\n                            roster.add(s);\n                            System.out.println("Added " + s.name());\n                        }\n                        case "list" -> roster.printList();\n                        case "stats" -> roster.printStats();\n                        default -> System.out.println("Unknown command");\n                    }\n                } catch (NumberFormatException e) { System.out.println("Error: Score must be an integer"); }\n                  catch (IllegalArgumentException e) { System.out.println("Error: " + e.getMessage()); }\n            }\n        }\n    }\n}`,
    },
    solutionNote:
      "Notice how ArrayList works under the hood: doubling capacity with Arrays.copyOf keeps StudentRoster fast without any external imports.",
  },
  extend: [
    "Support names with spaces by quoting or splitting on comma.",
    "Export roster lines into a formatted table with `printf`.",
  ],
  takeaways: [
    "Combining immutable `record` values with a private array class keeps state invariants airtight.",
    "Validations in a compact constructor protect every caller automatically.",
  ],
  next: {
    id: "m10-contact-book",
    connection: "Next project: manage searchable contacts cleanly in a Console Contact Book.",
  },
  references: [
    { title: "JEP 395 & Arrays.copyOf", author: "OpenJDK", year: 2023, note: "Records and array resizing." },
  ],
});

