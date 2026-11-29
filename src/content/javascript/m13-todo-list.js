// JavaScript course, Module 13, Project 5: To-do list with priorities.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-todo-list",
  n: 52,
  base: 47,
  module: 13,
  title: "Project 5: To-do list with priorities",
  subtitle: "In-memory CRUD, filtering and formatted display",
  intro:
    "Build an in-memory to-do list manager with priority levels (`high`, `medium`, `low`), completion toggling, priority sorting, and formatted status output.",
  uses: "Modules 6, 9, 10 and 11 (arrays, Map lookup, object spread, and string formatting)",
  objectives: [
    "Toggle task completion immutably",
    "Sort tasks by priority rank (`high` > `medium` > `low`) using a `Map`",
    "Filter pending vs completed tasks",
  ],
  plan: [
    ol(
      t("Priority rank", "Map `high: 1, medium: 2, low: 3`."),
      t("Toggle & filter", "Update `done: !task.done` via `map`, filter pending tasks."),
    ),
  ],
  project: {
    title: "Prioritized To-Do List",
    goal: "Implement `addTask`, `toggleTask`, and `listPending(tasks)` sorted by priority.",
    requirements: [
      "Sort pending tasks by `high` -> `medium` -> `low`",
      "Keep all operations immutable",
    ],
    steps: [
      "Create `PRIORITY_RANK = new Map([[\"high\", 1], [\"medium\", 2], [\"low\", 3]])`.",
      "Filter `!t.done` and `toSorted` by `PRIORITY_RANK.get(a.priority) - PRIORITY_RANK.get(b.priority)`.",
    ],
    starter: 'function listPending(tasks) { return []; }\nconsole.log(listPending([{ id: 1, title: "Docs", priority: "low", done: false }, { id: 2, title: "Fix bug", priority: "high", done: false }]).map(t => t.title).join(","));',
    stretch: [
      "Format each task as `[ ] [HIGH] Fix bug` or `[x] [LOW] Docs`.",
    ],
    solution: {
      code: 'const RANK = new Map([["high", 1], ["medium", 2], ["low", 3]]);\nfunction addTask(tasks, { id, title, priority = "medium" }) {\n  return [...tasks, { id, title, priority, done: false }];\n}\nfunction toggleTask(tasks, id) {\n  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));\n}\nfunction listPending(tasks) {\n  return tasks\n    .filter((t) => !t.done)\n    .toSorted((a, b) => (RANK.get(a.priority) ?? 9) - (RANK.get(b.priority) ?? 9));\n}\nlet list = addTask([], { id: 1, title: "Docs", priority: "low" });\nlist = addTask(list, { id: 2, title: "Fix bug", priority: "high" });\nconsole.log(listPending(list).map((t) => t.title).join(","));',
      output: "Fix bug,Docs",
      explanation: "A `Map` of priority ranks turns string priorities into a clean numeric sort.",
    },
  },
  extend: [
    "Add due dates and filter overdue tasks.",
  ],
  takeaways: [
    "Mapping symbolic labels (`high`/`medium`/`low`) to numbers via `Map` keeps sorting clean.",
  ],
  next: { id: "m13-expense-tracker", connection: "Move to Project 6: build an expense tracker with category totals." },
});
