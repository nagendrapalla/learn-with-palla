import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m08-overview",
  module: 7,
  title: "Module 7: CTEs and Recursive Queries",
  subtitle: "Writing readable WITH pipelines, chaining multi-step grain reconciliations, and traversing trees recursively.",
  minutes: 5,
  introduction:
    "Deeply nested subqueries read inside out and hide bugs. Common Table Expressions (WITH) turn tangled SQL into clean top-to-bottom data steps—and recursive CTEs walk arbitrary-depth org hierarchies without endless self-joins.",
  objectives: [
    "Structure readable analytical queries as linear WITH pipelines",
    "Chain independent pre-aggregated CTEs so net revenue and LTV reconcile cleanly",
    "Refactor brittle nested subqueries into named, self-documenting CTE steps",
    "Walk multi-level PeopleOps hierarchies safely using recursive CTEs with loop guards",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Now that you can write scalar, IN, EXISTS, and derived-table subqueries (Module 6), Module 7 teaches how analysts structure production analytics models with WITH pipelines.",
        ),
        {
          type: "pages",
          ids: ["m07-review"],
          notes: ["Review Module 6 derived tables and set operations if anything feels fuzzy."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four lessons turn your queries into readable, auditable analytical pipelines:"),
        {
          type: "pages",
          ids: [
            "m08-cte-pipelines",
            "m08-multi-cte-reconciliation",
            "m08-refactoring-nested",
            "m08-recursive-ctes",
            "m08-review",
            "m08-interview",
          ],
          notes: [
            "Break complex queries into sequential WITH stages scoped to a single statement.",
            "Chain separate customer, item, and refund CTEs to calculate exact net revenue and LTV.",
            "Refactor nested subqueries into clean CTEs and verify equivalence with EXCEPT.",
            "Traverse PeopleOps hierarchies recursively across PostgreSQL, MySQL, and Oracle.",
            "Module recap, mini project, real-world CTE case study, and 15-question quiz.",
            "Twelve interview questions covering CTE scope, materialisation, and recursion guards.",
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
          t("Select * FROM one CTE at a time", "Debug pipelines fast by swapping the final SELECT to inspect intermediate CTE outputs."),
          t("Preserve 1-to-1 grain at every join", "Name the grain right in the CTE name (order_items_by_order, customer_totals)."),
          t("Always guard recursion depth", "In production cycles can crash databases unless you cap depth explicitly."),
        ]),
        note(
          "Dialect alert: RECURSIVE keyword",
          "PostgreSQL and MySQL require WITH RECURSIVE; Oracle uses WITH cte_name (col1, col2) AS (...) without writing RECURSIVE.",
        ),
      ],
    },
  ],
  takeaways: [
    "Each CTE exists ONLY for the duration of that single SQL query.",
    "Always include a termination depth guard or CYCLE clause inside recursive CTEs.",
  ],
  next: {
    id: "m08-cte-pipelines",
    connection: "Write clean, readable top-to-bottom WITH pipelines on ShopNova orders and customers.",
  },
});
