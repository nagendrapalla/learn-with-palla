import { project, p, sql, sqlTabs } from "./_kit.js";

export default project({
  id: "m05-p03",
  number: 51,
  module: 13,
  projectNo: 3,
  title: "Project 3: Quarterly shipped-orders audit",
  subtitle: "Audit all shipped Q1 2025 orders safely using half-open date intervals and trimmed statuses.",
  minutes: 20,
  introduction:
    "Finance is reconciling Q1 2025 logistics revenue and asked for every order shipped between January 1 and March 31, 2025. Make sure half-open date logic protects late-evening March 31 rows and whitespace normalisation catches sloppy strings.",
  objectives: [
    "Guard quarter windows cleanly using `>= start AND < next_quarter_start`",
    "Normalise `status` with `LOWER(TRIM(status))` before equality matching",
    "Include customer attribution details cleanly via INNER JOIN",
  ],
  plan: [
    p("Review date ranges, text trimming, and basic joins if helpful:"),
    {
      type: "pages",
      ids: ["m01-distinct-in-like", "m02-text-cleaning", "m04-inner-join"],
      notes: [
        "Half-open date windows vs BETWEEN traps.",
        "Trimming accidental leading/trailing status whitespace.",
        "Attaching buyer names safely with Oracle-compatible table aliases.",
      ],
    },
  ],
  project: {
    title: "Generate a clean Q1 2025 shipped-orders audit log",
    goal: "Pull all Q1 2025 shipped orders joined to customer names, sorted chronologically by order_date ASC, order_id ASC.",
    requirements: [
      "Return `o.order_id, o.order_date, c.name AS customer_name, LOWER(TRIM(o.status)) AS status, o.order_total`",
      "Filter `LOWER(TRIM(o.status)) = 'shipped'`",
      "Bound Q1 using `o.order_date >= DATE '2025-01-01' AND o.order_date < DATE '2025-04-01'`",
      "Sort chronologically ascending (`o.order_date ASC, o.order_id ASC`)",
    ],
    steps: [
      "Join `orders o` cleanly to `customers c ON c.customer_id = o.customer_id` (no AS!).",
      "Apply normalised status predicate and half-open Q1 dates in WHERE.",
      "Order chronologically and confirm 9 matching rows totalling 2,788.",
    ],
    starter: {
      filename: "p03_q1_shipped_audit.sql",
      code: `SELECT o.order_id,
       o.order_date,
       c.name AS customer_name,
       LOWER(TRIM(o.status)) AS status,
       o.order_total
FROM orders o
INNER JOIN customers c ON ___
WHERE ___
ORDER BY o.order_date ASC, o.order_id ASC;`,
    },
    stretch: [
      "Flag order 5012 (`ship_date < order_date`) right inside this audit by adding a `CASE WHEN o.ship_date < o.order_date THEN 'CHECK' ELSE 'OK' END AS date_qa` column.",
      "Add a grand-total line using UNION ALL confirming Q1 shipped revenue = 2,788.",
    ],
    solution: sqlTabs(
      sql(
        `SELECT o.order_id,
       o.order_date,
       c.name AS customer_name,
       LOWER(TRIM(o.status)) AS status,
       o.order_total
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
WHERE LOWER(TRIM(o.status)) = 'shipped'
  AND o.order_date >= DATE '2025-01-01'
  AND o.order_date < DATE '2025-04-01'
ORDER BY o.order_date ASC, o.order_id ASC;`,
        {
          filename: "p03_q1_shipped_audit.sql",
          output: `order_id | order_date | customer_name | status  | order_total
---------+------------+---------------+---------+------------
    5004 | 2025-01-04 | Ava Chen      | shipped |         499
    5005 | 2025-01-10 | Maya Lin      | shipped |         149
    5007 | 2025-01-12 | Maya Lin      | shipped |         220
    5010 | 2025-01-29 | Liam Brooks   | shipped |         523
    5011 | 2025-02-03 | Priya Nair    | shipped |         294
    5012 | 2025-02-10 | Sofia Rossi   | shipped |          48
    5014 | 2025-02-20 | Omar Patel    | shipped |         799
    5016 | 2025-03-08 | Noah Diaz     | shipped |         181
    5017 | 2025-03-15 | Maya Lin      | shipped |         149`,
        },
      ),
      sql(
        `SELECT o.order_id,
       o.order_date,
       c.name AS customer_name,
       LOWER(TRIM(o.status)) AS status,
       o.order_total
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
WHERE LOWER(TRIM(o.status)) = 'shipped'
  AND o.order_date >= '2025-01-01'
  AND o.order_date < '2025-04-01'
ORDER BY o.order_date ASC, o.order_id ASC;`,
        { filename: "p03_q1_shipped_audit.sql" },
      ),
      sql(
        `SELECT o.order_id,
       o.order_date,
       c.name AS customer_name,
       LOWER(TRIM(o.status)) AS status,
       o.order_total
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
WHERE LOWER(TRIM(o.status)) = 'shipped'
  AND o.order_date >= DATE '2025-01-01'
  AND o.order_date < DATE '2025-04-01'
ORDER BY o.order_date ASC, o.order_id ASC;`,
        { filename: "p03_q1_shipped_audit.sql" },
      ),
    ),
    solutionNote:
      "Half-open [2025-01-01, 2025-04-01) cleanly catches all 9 Q1 shipped orders (sum = 2,862) without risking missed timestamps on March 31.",
  },
  extend: [
    "Include `'delivered'` orders alongside `'shipped'` to capture every completed Q1 fulfillment event.",
  ],
  takeaways: [
    "Always favour `>= start AND < next_period` date filters in production scripts.",
    "Never put `AS` on table aliases so queries execute identically in Oracle.",
  ],
  references: [
    {
      title: "PostgreSQL Date Ranges & Half-Open Bounds",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-datetime.html",
      note: "Safe timestamp range filtering.",
    },
  ],
  next: {
    id: "m05-p04",
    connection: "Move on to Project 4 to eliminate dirty whitespace status duplicates in GROUP BY.",
  },
});
