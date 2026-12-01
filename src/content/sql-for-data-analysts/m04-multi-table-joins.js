import { lesson, part, p, sql, warn, under, h3, ex } from "./_kit.js";

export default lesson({
  id: "m04-multi-table-joins",
  number: 15,
  module: 4,
  title: "Multi-table joins",
  subtitle: "Chaining 3–4 tables safely, preserving LEFT JOIN chains, and reconciling dropped orphans.",
  minutes: 15,
  introduction:
    "Category managers want revenue by product category across California vs Texas, filtering by order status. That requires chaining four ShopNova tables—customers -> orders -> order_items -> products—while watching carefully for dropped orphans along the chain.",
  objectives: [
    "Chain four tables along clean foreign-key paths",
    "Understand why adding an INNER JOIN downstream breaks an earlier LEFT JOIN",
    "Reconcile category totals against the standalone order_items table to spot orphan rows",
  ],
  parts: [
    part("multi-join", "Chaining 4 tables", "1. Monthly revenue across customers, orders, items, and products", [
      p(
        "Trace the grain step-by-step as you chain tables together: customers (1 customer) -> orders (many orders) -> order_items (many line items) -> products (1 product per line item). Notice how ShopNova's orphaned order_item 9025 (order_id = 9999) disappears if you INNER JOIN orders!",
      ),
      sql(
        `SELECT p.category,
       COUNT(DISTINCT o.order_id) AS shipped_orders,
       SUM(oi.line_total) AS item_revenue
FROM orders o
INNER JOIN order_items oi ON oi.order_id = o.order_id
INNER JOIN products p ON p.product_id = oi.product_id
WHERE o.status = 'shipped'
GROUP BY p.category
ORDER BY item_revenue DESC;`,
        {
          output: `category    | shipped_orders | item_revenue
------------+----------------+-------------
Electronics |              9 |         3990
Home        |              2 |          265
Office      |              4 |          155`,
        },
      ),
      under("Keep LEFT JOIN unbroken downstream", [
        p(
          "Suppose you start with customers c LEFT JOIN orders o (preserving Hana Sato and Lucas Meyer), then immediately follow with INNER JOIN order_items oi ON oi.order_id = o.order_id. For Hana Sato, o.order_id is NULL—so oi.order_id = NULL evaluates to UNKNOWN and deletes Hana Sato! Any table joined AFTER a LEFT JOIN MUST also use LEFT JOIN.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Putting an INNER JOIN after a LEFT JOIN",
      "An INNER JOIN referencing a right-side table column from an earlier LEFT JOIN immediately wipes out all NULL-padded rows.",
    ),
    warn(
      "Not comparing multi-table totals against standalone tables",
      "In ShopNova, SUM(line_total) FROM order_items includes orphan item 9025 (75). Joining INNER JOIN orders drops that 75 silently unless you audit the discrepancy.",
    ),
  ],
  exercises: [
    ex(
      "m04-l3-ex1",
      "predict",
      "Orphan reconciliation check",
      "ShopNova order_items contains orphan order_item 9025 (order_id = 9999, line_total = 75). Compare total line_total directly in order_items vs joining order_items INNER JOIN orders!",
      "SELECT (SELECT SUM(line_total) FROM order_items) AS raw_items_sum,\n       (SELECT SUM(oi.line_total)\n        FROM order_items oi\n        INNER JOIN orders o ON o.order_id = oi.order_id) AS joined_orders_sum;",
      `raw_items_sum | joined_orders_sum
--------------+------------------
         6366 |              6291`,
      ["Order 9999 does not exist in orders, so INNER JOIN orders excludes item 9025 (75)."],
      "SELECT (SELECT SUM(line_total) FROM order_items) AS raw_items_sum,\n       (SELECT SUM(oi.line_total)\n        FROM order_items oi\n        INNER JOIN orders o ON o.order_id = oi.order_id) AS joined_orders_sum;",
      "Always reconcile multi-table sums back to base tables—here INNER JOIN orders silently dropped orphan item 9025 worth 75!",
    ),
    ex(
      "m04-l3-ex2",
      "fix",
      "Preserve LEFT JOIN chain",
      "This query starts with customers LEFT JOIN orders to keep zero-order buyers, then accidentally drops them via INNER JOIN on order_items and products. Fix the chain.",
      "SELECT c.customer_id, p.product_name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nWHERE c.customer_id >= 118\nORDER BY c.customer_id;",
      `customer_id | product_name           
------------+------------------------
        118 | Mechanical Keyboard    
        118 | Noise-Cancel Headphones
        118 | 4K USB-C Monitor       
        118 | Desk Mat XL            
        118 | NULL                   
        120 | NULL                   
        121 | NULL                   `,
      ["Change both subsequent INNER JOINs to LEFT JOIN."],
      "SELECT c.customer_id, p.product_name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nLEFT JOIN order_items oi ON oi.order_id = o.order_id\nLEFT JOIN products p ON p.product_id = oi.product_id\nWHERE c.customer_id >= 118\nORDER BY c.customer_id;",
      "Continuing the LEFT JOIN chain downstream preserves Hana Sato (120) and Lucas Meyer (121) with NULL product names.",
    ),
    ex(
      "m04-l3-ex3",
      "complete",
      "Join customers through to products",
      "Complete the final join ON condition in this 4-table query linking customers to purchased product categories.",
      "SELECT DISTINCT UPPER(TRIM(c.state)) AS state, p.category\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.customer_id\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON ___\nORDER BY state, p.category\nLIMIT 6;",
      `state | category   
------+------------
CA    | Electronics
CA    | Home       
CA    | Office     
IL    | Electronics
MA    | Office     
NY    | Electronics`,
      ["Match p.product_id = oi.product_id."],
      "SELECT DISTINCT UPPER(TRIM(c.state)) AS state, p.category\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.customer_id\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nORDER BY state, p.category\nLIMIT 6;",
      "Linking order_items -> products closes the 4-table chain cleanly.",
    ),
    ex(
      "m04-l3-ex4",
      "build",
      "Revenue by state and category",
      "Join all 4 tables to return clean UPPER(TRIM(c.state)) AS state, p.category, and SUM(oi.line_total) AS revenue, sorted by revenue DESC LIMIT 6.",
      "SELECT UPPER(TRIM(c.state)) AS state, p.category, SUM(oi.line_total) AS revenue\nFROM customers c\nINNER JOIN orders o ON ___\nINNER JOIN order_items oi ON ___\nINNER JOIN products p ON ___\nGROUP BY UPPER(TRIM(c.state)), p.category\nORDER BY revenue DESC\nLIMIT 6;",
      `state | category    | revenue
------+-------------+--------
TX    | Electronics |    1798
CA    | Electronics |    1444
NY    | Electronics |     797
WA    | Electronics |     748
CA    | Home        |     720
TX    | Home        |     380`,
      ["Join c -> o -> oi -> p on customer_id, order_id, and product_id."],
      "SELECT UPPER(TRIM(c.state)) AS state, p.category, SUM(oi.line_total) AS revenue\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.customer_id\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY UPPER(TRIM(c.state)), p.category\nORDER BY revenue DESC\nLIMIT 6;",
      "Each state-category cell sums valid line items across all four joined tables.",
    ),
    ex(
      "m04-l3-ex5",
      "build",
      "Filter shipped orders cleanly",
      "Calculate category item revenue ONLY across shipped orders (o.status = 'shipped'), sorted by revenue DESC.",
      "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nWHERE ___\nGROUP BY p.category\nORDER BY revenue DESC;",
      `category    | revenue
------------+--------
Electronics |    3990
Home        |     265
Office      |     155`,
      ["Add WHERE o.status = 'shipped'."],
      "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM orders o\nINNER JOIN order_items oi ON oi.order_id = o.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nWHERE o.status = 'shipped'\nGROUP BY p.category\nORDER BY revenue DESC;",
      "Filtering o.status = 'shipped' limits category revenue strictly to shipped shipments.",
    ),
    ex(
      "m04-l3-ex6",
      "challenge",
      "Top revenue category (ANSI FETCH)",
      "Return the single highest-revenue product category across all valid order_items using ANSI FETCH FIRST syntax.",
      "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY revenue DESC\n___;",
      `category    | revenue
------------+--------
Electronics |    5036`,
      ["End with FETCH FIRST 1 ROW ONLY (works in PostgreSQL and Oracle)."],
      "SELECT p.category, SUM(oi.line_total) AS revenue\nFROM order_items oi\nINNER JOIN products p ON p.product_id = oi.product_id\nGROUP BY p.category\nORDER BY revenue DESC\nFETCH FIRST 1 ROW ONLY;",
      "Electronics leads cleanly with 5,036 across all line items.",
    ),
  ],
  takeaways: [
    "Once you start a LEFT JOIN, keep subsequent joins as LEFT JOIN too.",
    "Always reconcile 3- and 4-table aggregates back to standalone tables to spot orphan drops.",
  ],
  references: [
    {
      title: "PostgreSQL Multi-table Joins",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-table-expressions.html#QUERIES-JOIN",
      note: "Associativity and join ordering with outer joins.",
    },
    {
      title: "MySQL 8.0 Nested Join Execution",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/nested-join-optimization.html",
      note: "How outer and inner joins interact in sequence.",
    },
  ],
  next: {
    id: "m04-join-fanout-intro",
    connection: "Catch 1-to-many join fan-out before it doubles or triples order revenue.",
  },
});
