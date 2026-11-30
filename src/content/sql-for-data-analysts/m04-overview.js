import { overview, p, ul, note } from "./_kit.js";

export default overview({
  id: "m04-overview",
  module: 4,
  title: "Module 4: Joining Tables",
  subtitle: "Primary/foreign keys, INNER JOIN, LEFT JOIN, multi-table joins, and finding unmatched rows.",
  minutes: 5,
  introduction: "Business questions span multiple tables—orders need customer names, and order_items need product categories. Module 4 teaches you how to join tables accurately without dropping or duplicating rows.",
  objectives: [
    "Combine matching rows with INNER JOIN and clear table aliases",
    "Keep unmatched rows and find missing records with LEFT JOIN ... IS NULL",
    "Join three or more tables cleanly",
    "Spot 1-to-many join multiplication before it inflates revenue",
  ],
  sections: [
    {
      id: "roadmap",
      short: "Roadmap",
      title: "What you will learn",
      blocks: [
        p("Module 4 has four lessons, a review with a mini project and 15-question quiz, and an interview Q&A page:"),
        ul([
          "Lesson 1: INNER JOIN and table aliases",
          "Lesson 2: LEFT JOIN and finding unmatched rows",
          "Lesson 3: Multi-table joins",
          "Lesson 4: Spotting join multiplication early",
        ]),
        note("Dialect note", "ANSI JOIN syntax (INNER JOIN ... ON, LEFT JOIN ... ON) is identical across PostgreSQL, MySQL, and Oracle."),
      ],
    },
  ],
  takeaways: [
    "Always check row counts before and after a join.",
  ],
  next: { id: "m04-inner-join", label: "Lesson 1: INNER JOIN and table aliases", connection: "Start Module 4 by joining orders to customers." },
});
