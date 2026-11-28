// Java course, Module 4 overview.
import { overview } from "./_kit.js";

export default overview({
  id: "m04-overview",
  module: 4,
  title: "Module 4: Conditional Statements and Loops",
  subtitle: "if/else, switch expressions, for, for-each, while, do-while, break/continue and nested loops",
  intro:
    "Sequential code runs every line once from top to bottom. Control flow lets programs branch depending on data with if and modern switch expressions, and repeat work cleanly using for, for-each, while and do-while loops.",
  objectives: [
    "Branch cleanly with if, if-else, else-if ladders and shallow nesting",
    "Distinguish classic switch statements (fall-through) from modern switch expressions (Java 14+)",
    "Choose appropriately between counting for, enhanced for-each, while and do-while loops",
    "Control loop exits with break, continue, sentinels and labeled jumps, and build 2D patterns",
  ],
  fits:
    "Module 3 built boolean conditions; Module 4 uses those conditions to steer program execution before Module 5 uses loops to walk arrays.",
  before: ["m03-review"],
  beforeNotes: ["Make sure boolean logic (`&&`, `||`, `!`) and `++`/`--` from Module 3 feel solid."],
  ids: [
    "m04-conditionals",
    "m04-switch",
    "m04-for-loops",
    "m04-while-loops",
    "m04-jumps-and-patterns",
    "m04-review",
    "m04-interview",
  ],
  notes: [
    "if, if-else, if-else-if ladders, nested checks and the dangling-else rule.",
    "Classic switch fall-through vs modern arrow switch expressions and yield.",
    "Counting for loops, multi-variable updates and enhanced for-each iteration.",
    "while vs do-while, off-by-one guards and interactive sentinel loops.",
    "break, continue, labeled loops, nested grids and console pattern building.",
    "A recap, NumberStats mini project, loop-invariant bug case and a 15-question quiz.",
    "Interview questions on switch expressions, do-while, labeled breaks and loop performance.",
  ],
  aside: [
    "Quick note on arrays used in for-each examples",
    "When demonstrating `for (String name : names)`, this module uses a simple inline `String[]` array; Module 5 dives deep into how Java arrays work on the heap.",
  ],
  takeaways: [
    "Module 4 has five lessons, a review with a mini project and quiz, and an interview-questions page.",
    "Every lesson ends with six exercises; tested methods go into the Module 4 practice pack.",
  ],
  next: {
    id: "m04-conditionals",
    connection: "Start with branching: if, else-if ladders, and keeping nested checks clean.",
  },
});

