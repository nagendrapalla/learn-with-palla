import { overview, p, ul, note } from "./_kit.js";

export default overview({
  id: "m01-overview",
  module: 1,
  title: "Module 1: First Queries and Filtering",
  subtitle: "What Module 1 covers and how to practise across PostgreSQL, MySQL, and Oracle.",
  minutes: 5,
  introduction: "Every data analyst starts by pulling the right rows in the right order. Module 1 teaches you how to select, filter, sort, limit, and handle missing values without silent bugs.",
  objectives: [
    "Write clean SELECT, WHERE, and ORDER BY queries",
    "Filter lists, ranges, and text patterns accurately",
    "Limit rows and break ties deterministically in PostgreSQL, MySQL, and Oracle",
    "Avoid three-valued logic traps with NULL",
  ],
  sections: [
    {
      id: "roadmap",
      short: "Roadmap",
      title: "What you will learn",
      blocks: [
        p("Module 1 has four short lessons, a review with a mini project and 15-question quiz, and an interview Q&A page:"),
        ul([
          "Lesson 1: SELECT, WHERE, and ORDER BY",
          "Lesson 2: DISTINCT, IN, BETWEEN, and pattern matching",
          "Lesson 3: Limiting rows and breaking ties (LIMIT vs FETCH FIRST)",
          "Lesson 4: Working with NULLs safely (IS NULL and the NOT IN trap)",
        ]),
        note("Dialect tabs", "Whenever PostgreSQL, MySQL, and Oracle differ, you will see three tabs. Pick your database once and it stays selected."),
      ],
    },
  ],
  takeaways: [
    "Complete all 4 lessons and their 24 hands-on exercises.",
    "Finish with the Module 1 review quiz and interview questions.",
  ],
  next: { id: "m01-select-where-order", label: "Lesson 1: SELECT, WHERE, and ORDER BY", connection: "Write your first filtering and sorting queries." },
});
