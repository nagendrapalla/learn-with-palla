// Module 10, Project 5: To-do task manager.
import { project, p, h3, ul, table } from "./_kit.js";

export default project({
  id: "m10-todo-list",
  n: 50,
  base: 45,
  module: 10,
  title: "Project 5: To-do task manager",
  subtitle: "Task IDs, enum statuses, state transitions and filtered task views",
  intro:
    "Build a console to-do manager assigning sequential task IDs, transitioning tasks cleanly from OPEN to DONE using an enum, and filtering pending vs completed tasks.",
  uses: "Modules 6, 7 and 8: classes, static counters, enums and switch",
  minutes: 25,
  objectives: [
    "Model finite task lifecycle states cleanly using an enum TaskStatus",
    "Auto-assign monotonic integer IDs with a class field counter",
    "Support add, done <id>, list, pending and quit commands",
  ],
  plan: [
    p("Modeling task state with an `enum TaskStatus { OPEN, DONE }` prevents invalid status typos and lets IDs identify tasks unambiguously even if titles repeat."),
    h3("Commands"),
    ul("`add <title>` — creates task #1, #2, ... in `OPEN` state.", "`done <id>` — marks matching task `DONE`.", "`pending` / `list` — displays filtered or all tasks.", "`quit`."),
    table(["Piece", "Responsibility"],
      ["`enum TaskStatus`", "`OPEN` and `DONE` constants with `[ ]` / `[x]` display badge."],
      ["`class Task`", "Holds `final int id`, `final String title`, `TaskStatus status`."],
      ["`TaskBoard`", "Manages array of tasks, assigns sequential IDs, marks done, filters views."],
    ),
  ],
  project: {
    title: "TodoApp",
    goal: "A clean task manager tracking sequential task IDs, `OPEN` vs `DONE` states via `enum`, and filtered views.",
    requirements: [
      "Use `enum TaskStatus { OPEN, DONE }` with a symbol helper (`[ ]` vs `[x]`)",
      "Auto-increment task IDs starting from `1` inside `TaskBoard`",
      "Handle non-numeric or unknown IDs on `done <id>` cleanly without crashing",
      "Support `add <title>`, `done <id>`, `pending`, `list` and `quit`",
    ],
    steps: [
      "Define `enum TaskStatus` and `class Task`.",
      "Implement `TaskBoard` with `add(title)`, `markDone(int id)`, and `print(boolean onlyOpen)`.",
      "Handle commands with `try/catch (NumberFormatException)` in `main`.",
    ],
    starter: {
      filename: "TodoApp.java",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nenum TaskStatus { OPEN, DONE }\n\npublic class TodoApp {\n    public static void main(String[] args) {\n        // TODO: build TaskBoard and command loop\n    }\n}\n`,
    },
    stretch: [
      "Add priority levels (`enum Priority { LOW, NORMAL, HIGH }`) printed next to each task.",
      "Allow reopening a completed task back to `OPEN`.",
    ],
    solution: {
      filename: "TodoApp.java",
      stdin: "add Install JDK 21\nadd Practise loops\ndone 1\npending\nlist\nquit\n",
      output: "#1 added: Install JDK 21\n#2 added: Practise loops\nCompleted #1\n[ ] #2 Practise loops\n[x] #1 Install JDK 21\n[ ] #2 Practise loops",
      code: `import java.util.Arrays;\nimport java.util.Scanner;\n\nenum TaskStatus {\n    OPEN("[ ]"), DONE("[x]");\n    private final String badge;\n    TaskStatus(String badge) { this.badge = badge; }\n    String badge() { return badge; }\n}\n\nclass Task {\n    final int id;\n    final String title;\n    TaskStatus status;\n\n    Task(int id, String title) {\n        this.id = id;\n        this.title = title;\n        this.status = TaskStatus.OPEN;\n    }\n\n    @Override public String toString() {\n        return status.badge() + " #" + id + " " + title;\n    }\n}\n\nclass TaskBoard {\n    private Task[] tasks = new Task[4];\n    private int size = 0;\n    private int nextId = 1;\n\n    Task add(String title) {\n        if (size == tasks.length) tasks = Arrays.copyOf(tasks, tasks.length * 2);\n        Task t = new Task(nextId++, title);\n        tasks[size++] = t;\n        return t;\n    }\n\n    boolean markDone(int id) {\n        for (int i = 0; i < size; i++) {\n            if (tasks[i].id == id) { tasks[i].status = TaskStatus.DONE; return true; }\n        }\n        return false;\n    }\n\n    void print(boolean onlyOpen) {\n        int shown = 0;\n        for (int i = 0; i < size; i++) {\n            if (!onlyOpen || tasks[i].status == TaskStatus.OPEN) {\n                System.out.println(tasks[i]);\n                shown++;\n            }\n        }\n        if (shown == 0) System.out.println("No tasks.");\n    }\n}\n\npublic class TodoApp {\n    public static void main(String[] args) {\n        TaskBoard board = new TaskBoard();\n        try (Scanner in = new Scanner(System.in)) {\n            while (in.hasNextLine()) {\n                String line = in.nextLine().trim();\n                if (line.equals("quit")) break;\n                String[] parts = line.split("\\\\s+", 2);\n                switch (parts[0]) {\n                    case "add" -> System.out.println("#" + board.add(parts[1]).id + " added: " + parts[1]);\n                    case "done" -> {\n                        try {\n                            int id = Integer.parseInt(parts[1].trim());\n                            System.out.println(board.markDone(id) ? "Completed #" + id : "No task #" + id);\n                        } catch (NumberFormatException e) { System.out.println("Invalid task id"); }\n                    }\n                    case "pending" -> board.print(true);\n                    case "list" -> board.print(false);\n                    default -> System.out.println("Unknown command");\n                }\n            }\n        }\n    }\n}`,
    },
    solutionNote:
      "Giving TaskStatus its own badge() helper eliminates if/else badge formatting inside printing loops.",
  },
  extend: [
    "Keep a count of remaining `OPEN` tasks printed as a summary footer.",
    "Add `clear-done` compacting finished tasks out of the array.",
  ],
  takeaways: [
    "Enums with fields (`badge`) turn state formatting into clean one-line method calls.",
    "Assigning unique IDs cleanly avoids shifting-index bugs when displaying filtered lists.",
  ],
  next: {
    id: "m10-expense-tracker",
    connection: "Next project: handle exact money with BigDecimal and categories in a Personal Expense Tracker.",
  },
  references: [
    { title: "Enum Types — The Java Tutorials", author: "Oracle", year: 2024, note: "Attaching fields and methods to enums." },
  ],
});

