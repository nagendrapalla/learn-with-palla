import { project, p, sql } from "./_kit.js";

export default project({
  id: "m11-p05",
  number: 58,
  module: 14,
  projectNo: 10,
  title: "Project 10: Top 3 products per category with tie handling",
  subtitle: "Combine valid item revenue aggregation with DENSE_RANK() per category so tied winners share rank fairly.",
  minutes: 25,
  introduction:
    "Category managers want a Top-3 revenue scorecard within Electronics, Home, and Office—preserving ties fairly whenever two SKUs earn identical revenue rather than cutting off ties arbitrarily.",
  objectives: [
    "Aggregate item revenue cleanly across valid orders before ranking",
    "Partition window ranks by category using DENSE_RANK() OVER (PARTITION BY p.category ...)",
    "Keep Top-3 distinct revenue tiers cleanly inside an outer CTE filter",
  ],
  plan: [
    p("Combine grouped window aggregation with tie handling from Module 8:"),
    {
      type: "pages",
      ids: ["m09-rank-dense-rank", "m08-cte-pipelines"],
      notes: [
        "Choose DENSE_RANK() when 'Top 3 revenue tiers' must never skip ranks after a tie.",
        "Nest GROUP BY + OVER in CTE 1 cleanly before filtering `dr <= 3`.",
      ],
    },
  ],
  project: {
    title: "Build a tie-aware Top-3 product leaderboard per category",
    goal: "Rank ShopNova products within each category by valid item revenue (`order_items` joined to `orders` and `products`), keeping rows with `dense_rank <= 3`.",
    requirements: [
      "Sum `oi.line_total AS revenue` across valid orders (`INNER JOIN orders`)",
      "Compute `DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC) AS dr`",
      "Filter `WHERE dr <= 3` in the outer SELECT",
      "Sort deterministically by `category ASC, dr ASC, product_name ASC`",
    ],
    steps: [
      "Join `order_items oi -> orders o -> products p` and group by `p.category, p.product_id, p.product_name`.",
      "Compute `DENSE_RANK()` directly over `SUM(oi.line_total) DESC` per `p.category` inside the same CTE!",
      "Select where `dr <= 3` ordered clearly by category and rank.",
    ],
    starter: {
      filename: "p10_top3_products_per_cat.sql",
      code: `WITH ranked AS (
  SELECT p.category,
         p.product_name,
         SUM(oi.line_total) AS revenue,
         ___ AS dr
  FROM order_items oi
  INNER JOIN orders o ON o.order_id = oi.order_id
  INNER JOIN products p ON p.product_id = oi.product_id
  GROUP BY p.category, p.product_id, p.product_name
)
SELECT category, product_name, revenue, dr
FROM ranked
WHERE ___
ORDER BY category ASC, dr ASC, product_name ASC;`,
    },
    stretch: [
      "Left-join `products` first so Archival Pen Pack (`$0`) also enters Office rank #3 (`0` revenue) instead of disappearing cleanly under INNER JOIN!",
      "Compare `DENSE_RANK()` vs `RANK()` across Electronics (#4 Mechanical Keyboard `298` vs #5?) and Home (#3 `120` vs `75`).",
    ],
    solution: {
      filename: "p10_top3_products_per_cat.sql",
      code: `WITH ranked AS (
  SELECT p.category,
         p.product_name,
         SUM(oi.line_total) AS revenue,
         DENSE_RANK() OVER (
           PARTITION BY p.category
           ORDER BY SUM(oi.line_total) DESC
         ) AS dr
  FROM order_items oi
  INNER JOIN orders o ON o.order_id = oi.order_id
  INNER JOIN products p ON p.product_id = oi.product_id
  GROUP BY p.category, p.product_id, p.product_name
)
SELECT category, product_name, revenue, dr
FROM ranked
WHERE dr <= 3
ORDER BY category ASC, dr ASC, product_name ASC;`,
      output: `category    | product_name            | revenue | dr
------------+-------------------------+---------+---
Electronics | 4K USB-C Monitor        |    1996 |  1
Electronics | Pro Laptop 14           |    1299 |  2
Electronics | Noise-Cancel Headphones |     996 |  3
Home        | Ergonomic Desk Chair    |     760 |  1
Home        | Standing Desk Converter |     220 |  2
Home        | LED Task Lamp           |      75 |  3
Office      | Desk Mat XL             |      83 |  1
Office      | Hardcover Notebook Set  |      72 |  2`,
    },
    solutionNote:
      "Works identically across PostgreSQL, MySQL 8.0+, and Oracle! Remember you CAN sort a window directly by `SUM(oi.line_total) DESC` in the same SELECT because SQL evaluates GROUP BY before windows.",
  },
  extend: [
    "Swap to Advanced SQL Projects next to build full B2B funnels, cohort retention matrices, and RFM scoring!",
  ],
  takeaways: [
    "Congratulations on completing all 5 Intermediate SQL projects!",
    "Choose `DENSE_RANK()` for tie-preserving Top-N tiers cleanly inside a single grouped window CTE.",
  ],
  references: [
    {
      title: "Oracle DENSE_RANK Analytic Function",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/DENSE_RANK.html",
      note: "Top-N ranking per category partition.",
    },
  ],
  next: {
    id: "m15-p01",
    connection: "Advance to Project 11 (Advanced SQL Projects) to build LeadForge's multi-stage B2B conversion funnel.",
  },
});
