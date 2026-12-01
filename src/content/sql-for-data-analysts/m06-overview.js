import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m06-overview",
  module: 5,
  title: "Module 5: Advanced Joins and Grain",
  subtitle: "FULL JOIN, self-joins on hierarchies, NULL-safe anti-joins with NOT EXISTS, and date-spine fan-out fixes.",
  minutes: 5,
  introduction:
    "Intermediate analysts handle mismatched operational feeds, org-chart hierarchies, missing-row checks that break under NOT IN, and daily series without sparse date gaps. Module 5 gives you total control over join shape and grain.",
  objectives: [
    "Reconcile orphaned keys from both tables using FULL OUTER JOIN and MySQL LEFT+RIGHT UNION ALL",
    "Traverse manager/rep reporting chains cleanly with self-joins",
    "Replace buggy NOT IN subqueries with NULL-safe NOT EXISTS anti-joins",
    "Fill zero-order days with calendar spines and aggregate children before joining",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "This module opens Intermediate SQL (Level 2). Before moving on, make sure Beginner SQL's INNER JOIN, LEFT JOIN, and basic grain reconciliation feel comfortable.",
        ),
        {
          type: "pages",
          ids: ["m04-review"],
          notes: ["Revisit Module 4 joins and fan-out detection if you need a quick refresher."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Four focused lessons upgrade your join toolkit across ShopNova and PeopleOps:"),
        {
          type: "pages",
          ids: [
            "m06-full-join-orphans",
            "m06-self-joins",
            "m06-anti-joins-not-exists",
            "m06-calendar-series-fanout",
            "m06-review",
            "m06-interview",
          ],
          notes: [
            "Catch orphaned order 5018 AND orphan order_item 9025 with two-sided FULL JOIN.",
            "Join PeopleOps employees and reps to themselves for managers and grand-managers.",
            "Write NULL-safe anti-joins with NOT EXISTS so NULL values never return empty sets.",
            "Build calendar spines and pre-aggregate items vs returns separately so net revenue stays exact.",
            "Module recap, mini project, real-world reconciliation case study, and 15-question quiz.",
            "Twelve intermediate join, hierarchy, anti-join, and grain interview questions.",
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
          t("Test both sides of every feed", "Compare counts from left-only, matched, and right-only buckets when auditing data quality."),
          t("Check dialect emulation patterns", "MySQL lacks FULL OUTER JOIN—practise writing its exact UNION ALL equivalent."),
          t("Aggregate before joining", "Never join orders -> order_items AND orders -> returns simultaneously at raw grain."),
        ]),
        note(
          "New tables in play",
          "Alongside ShopNova's orders and order_items (which include order 5018 and item 9025), this module uses PeopleOps employees and reps.",
        ),
      ],
    },
  ],
  takeaways: [
    "Prefer NOT EXISTS over NOT IN whenever the subquery column can be NULL.",
    "Pre-aggregate 1-to-many child tables to the parent key grain BEFORE joining them together.",
  ],
  next: {
    id: "m06-full-join-orphans",
    connection: "Reconcile order 5018 (missing items) and item 9025 (missing order) in a single FULL JOIN audit.",
  },
});
