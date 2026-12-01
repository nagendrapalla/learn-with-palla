import { project, p, sql } from "./_kit.js";

export default project({
  id: "m11-p04",
  number: 57,
  module: 14,
  projectNo: 9,
  title: "Project 9: Latest order per customer",
  subtitle: "Return strictly one latest order row per active customer using ROW_NUMBER and deterministic tie-breakers.",
  minutes: 20,
  introduction:
    "CRM dashboards want a customer profile table displaying each buyer's single most recent order_id, order_date, cleaned status, and order_total—never splitting ties into two rows if a buyer ordered twice in one day.",
  objectives: [
    "Assign unique sequential ranks per buyer using ROW_NUMBER() OVER (PARTITION BY customer_id ...)",
    "Include secondary primary-key sorting (`order_date DESC, order_id DESC`) for deterministic winners",
    "Keep non-buyers (Hana Sato, Lucas Meyer) out or explicitly left-joined cleanly depending on requirement",
  ],
  plan: [
    p("Review window deduplication and correlated latest-order trade-offs:"),
    {
      type: "pages",
      ids: ["m09-row-number-dedupe", "m14-rewriting-slow-queries"],
      notes: [
        "Filter `rn = 1` cleanly inside an outer SELECT after CTE ranking.",
        "Ensure `order_date DESC, order_id DESC` breaks same-day order ties deterministically.",
      ],
    },
  ],
  project: {
    title: "Extract each buyer's latest ShopNova order cleanly",
    goal: "Join `customers` with a `ROW_NUMBER() = 1` ranked orders CTE returning one row per buyer (`customer_id, name, order_id, order_date, status_clean, order_total`).",
    requirements: [
      "Partition strictly by `customer_id` ordered `order_date DESC, order_id DESC`",
      "Filter `WHERE rn = 1` outside the CTE (remember WHERE runs before window functions!)",
      "Attach customer names via INNER JOIN to return the 8 buyers sorted by `customer_id ASC`",
      "Normalise `status` cleanly with `LOWER(TRIM(o.status))`",
    ],
    steps: [
      "Rank all rows in `orders` inside CTE `ranked` using `ROW_NUMBER() OVER (...)`.",
      "Filter `WHERE r.rn = 1` while joining `customers c ON c.customer_id = r.customer_id`.",
      "Verify strictly 8 active customer rows return (101..118).",
    ],
    starter: {
      filename: "p09_latest_order_per_customer.sql",
      code: `WITH ranked AS (
  SELECT customer_id, order_id, order_date,
         LOWER(TRIM(status)) AS status_clean,
         order_total,
         ___ AS rn
  FROM orders
)
SELECT r.customer_id, c.name, r.order_id, r.order_date, r.status_clean, r.order_total
FROM ranked r
INNER JOIN customers c ON c.customer_id = r.customer_id
WHERE ___
ORDER BY r.customer_id ASC;`,
    },
    stretch: [
      "Left-join `ranked` ON `r.customer_id = c.customer_id AND r.rn = 1` onto ALL 10 customers so Hana Sato and Lucas Meyer appear with `NULL` latest order!",
      "Exclude `'cancelled'` orders inside `ranked` before selecting `rn = 1` and see customer 118 stay on Mar 29 (`5018`).",
    ],
    solution: {
      filename: "p09_latest_order_per_customer.sql",
      code: `WITH ranked AS (
  SELECT customer_id, order_id, order_date,
         LOWER(TRIM(status)) AS status_clean,
         order_total,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY order_date DESC, order_id DESC
         ) AS rn
  FROM orders
)
SELECT r.customer_id, c.name, r.order_id, r.order_date, r.status_clean, r.order_total
FROM ranked r
INNER JOIN customers c ON c.customer_id = r.customer_id
WHERE r.rn = 1
ORDER BY r.customer_id ASC;`,
      output: `customer_id | name        | order_id | order_date | status_clean | order_total
------------+-------------+----------+------------+--------------+------------
        101 | Ava Chen    |     5013 | 2025-02-14 | delivered    |         380
        102 | Liam Brooks |     5010 | 2025-01-29 | shipped      |         523
        104 | Maya Lin    |     5017 | 2025-03-15 | shipped      |         149
        105 | Noah Diaz   |     5016 | 2025-03-08 | shipped      |         181
        108 | Priya Nair  |     5011 | 2025-02-03 | shipped      |         294
        112 | Ethan Cole  |     5015 | 2025-03-02 | refunded     |         249
        115 | Sofia Rossi |     5012 | 2025-02-10 | shipped      |          48
        118 | Omar Patel  |     5018 | 2025-03-29 | pending      |          99`,
    },
    solutionNote:
      "Works identically across PostgreSQL, MySQL 8.0+, and Oracle! Single-scan window partitioning avoids correlated `MAX(order_date)` ties or quadratic self-scans.",
  },
  extend: [
    "Attach `LAG(order_date)` inside the CTE to also report how many days elapsed between the customer's second-latest and latest order!",
  ],
  takeaways: [
    "Always pair date DESC sorting inside ROW_NUMBER() with primary-key DESC (`order_id DESC`).",
    "Never put window filters inside WHERE without lifting into a CTE first.",
  ],
  references: [
    {
      title: "PostgreSQL ROW_NUMBER Reference",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Top-1 per group via partitioned ranking.",
    },
  ],
  next: {
    id: "m11-p05",
    connection: "Close Level 2 Projects with Project 10: Top 3 products per category using DENSE_RANK.",
  },
});
