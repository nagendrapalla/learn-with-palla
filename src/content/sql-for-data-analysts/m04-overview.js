import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m04-overview",
  module: 4,
  title: "Module 4: Joining Tables",
  subtitle: "Primary/foreign keys, INNER JOIN, LEFT JOIN, multi-table chains, and catching join fan-out.",
  minutes: 5,
  introduction:
    "Orders hold customer IDs, order items hold product IDs, and products hold categories. Module 4 teaches you how to combine normalised ShopNova tables safely—preserving unmatched customers without accidentally duplicating revenue.",
  objectives: [
    "Join fact and dimension tables using INNER JOIN and clean table aliases",
    "Retain zero-order customers and detect missing rows with LEFT JOIN ... IS NULL",
    "Chain three or four tables cleanly without breaking LEFT JOIN chains",
    "Detect and fix 1-to-many join fan-out before it doubles revenue totals",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Module 4 closes Beginner SQL by unlocking relational queries across customers, orders, order_items, and products.",
        ),
        {
          type: "pages",
          ids: ["m03-review"],
          notes: ["Review Module 3 aggregation fundamentals before joining tables together."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Follow these four lessons carefully—recognising join fan-out here saves you from the #1 analytics SQL bug:"),
        {
          type: "pages",
          ids: [
            "m04-inner-join",
            "m04-left-join-unmatched",
            "m04-multi-table-joins",
            "m04-join-fanout-intro",
            "m04-review",
            "m04-interview",
          ],
          notes: [
            "Combine matching keys with INNER JOIN and write Oracle-safe table aliases.",
            "Keep zero-order rows with LEFT JOIN and place right-table filters in ON.",
            "Chain 4 tables safely and watch how an INNER JOIN drops orphaned rows like item 9025.",
            "Spot grain changes before SUM(o.order_total) multiplies across order_items.",
            "Module recap, mini project, real-world case study, and 15-question quiz.",
            "Twelve interview questions on joins, unmatched keys, and fan-out bugs.",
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
          t("Check grain first", "Ask: what does one row in each table represent before writing JOIN?"),
          t("Skip AS on table aliases", "Write FROM orders o—not FROM orders AS o—so every query runs in Oracle too."),
          t("Reconcile totals after every join", "Compare SUM(...) before and after joining to catch accidental fan-out or dropped orphans."),
        ]),
        note(
          "ANSI syntax works everywhere",
          "PostgreSQL, MySQL, and Oracle all support identical INNER JOIN ... ON and LEFT JOIN ... ON syntax.",
        ),
      ],
    },
  ],
  takeaways: [
    "Always verify row counts and metric totals before and after adding a JOIN.",
    "Never put a right-table filter in WHERE after a LEFT JOIN unless you explicitly want an anti-join (IS NULL).",
  ],
  next: {
    id: "m04-inner-join",
    connection: "Join orders to customers and products cleanly using INNER JOIN and portable aliases.",
  },
});
