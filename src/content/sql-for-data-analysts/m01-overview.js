import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m01-overview",
  module: 1,
  title: "Module 1: First Queries and Filtering",
  subtitle: "What Module 1 covers and how to practise across PostgreSQL, MySQL, and Oracle.",
  minutes: 5,
  introduction:
    "Every data analyst starts by pulling the right rows in the right order. Module 1 teaches you how to select, filter, sort, limit, and handle missing values without silent bugs.",
  objectives: [
    "Write clean SELECT, WHERE, and ORDER BY queries",
    "Filter lists, date ranges, and text patterns accurately",
    "Limit rows and break ties deterministically in PostgreSQL, MySQL, and Oracle",
    "Avoid three-valued logic traps caused by NULL",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "This is the first module of Beginner SQL, and it assumes no prior database experience. Before writing your first query, make sure you have installed PostgreSQL, MySQL, or Oracle and loaded our sample ShopNova datasets.",
        ),
        {
          type: "pages",
          ids: ["setup"],
          notes: ["Install your SQL engine, load the 13 sample tables, and verify row counts. About 15 minutes."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p(
          "Work through the pages in order. Each lesson pairs short visual examples with six hands-on exercises on the ShopNova schema.",
        ),
        {
          type: "pages",
          ids: [
            "m01-select-where-order",
            "m01-distinct-in-like",
            "m01-limit-fetch-ties",
            "m01-null-basics",
            "m01-review",
            "m01-interview",
          ],
          notes: [
            "Pick explicit columns, filter with AND/OR precedence, and sort predictably.",
            "Remove duplicates, filter lists and half-open date ranges, and match text portably.",
            "Compare LIMIT, FETCH FIRST, and OFFSET with deterministic tie-breakers.",
            "Master IS NULL, COALESCE, and why NOT IN silently drops rows when NULL appears.",
            "Module recap, mini project, real-world case study, and 15-question quiz.",
            "Twelve common filtering and NULL interview questions with worked SQL answers.",
          ],
        },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through it",
      minutes: 2,
      blocks: [
        ol([
          t("Run every query locally", "Keep psql, mysql, SQLcl, or DBeaver open beside the lesson and execute examples on your own ShopNova database."),
          t("Pick your dialect tab once", "Whenever PostgreSQL, MySQL, and Oracle differ, choose your tab—your preference stays saved across all lessons."),
          t("Predict before revealing solutions", "Open Practice, attempt all six tabs honestly using hints first, and inspect the sample SQL only afterwards."),
          t("Close with Review and Practice Q&A", "Each module ends with a review quiz and an interview page in Practice."),
        ]),
        note(
          "Why ShopNova has messy rows",
          "Real warehouses store leading whitespace (' delivered'), trailing spaces (' ca '), mixed email case, and NULL discount codes. You will learn to handle those quirks from Day 1.",
        ),
      ],
    },
  ],
  takeaways: [
    "Complete all 4 lessons and all 24 hands-on exercises.",
    "Always verify row counts and NULL behaviour before trusting a filtered export.",
    "Finish with the Module 1 review mini-project and 15-question quiz.",
  ],
  next: {
    id: "m01-select-where-order",
    connection: "Write your first customer filtering and sorting queries on the ShopNova database.",
  },
});
