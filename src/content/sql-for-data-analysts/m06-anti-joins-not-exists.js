import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m06-anti-joins-not-exists",
  number: 19,
  module: 5,
  title: "Anti-joins with NOT EXISTS",
  subtitle: "Finding rows in A missing from B cleanly—even when B contains NULL values.",
  minutes: 15,
  introduction:
    "Every analyst writes anti-joins: customers with zero orders, orders without line items, or buyers who never requested a return. Unlike NOT IN, which silently returns zero rows if one NULL hides in the target column, NOT EXISTS stays rock-solid.",
  objectives: [
    "Write correlated NOT EXISTS subqueries across PostgreSQL, MySQL, and Oracle",
    "Understand why NOT EXISTS is immune to NULLs compared with NOT IN",
    "Avoid fan-out surprises from careless LEFT JOIN checks by sticking to NOT EXISTS",
  ],
  parts: [
    part("not-exists", "Anti-join reliability", "1. Why NOT EXISTS beats NOT IN on nullable keys", [
      p(
        "Consider comparing ShopNova's returns table or order_items against orders. Even if the inner table contains NULLs or duplicates, NOT EXISTS tests existence per outer row and short-circuits on the first matching index hit:",
      ),
      table(
        ["NULL safe?", "Handles duplicates cleanly?"],
        ["WHERE NOT EXISTS (...)", "Yes (ignores NULL join mismatches)", "Yes (no row multiplication)"],
        ["LEFT JOIN ... WHERE right.id IS NULL", "Yes", "Only if right-side filter sits in ON"],
        ["WHERE id NOT IN (...)", "NO (0 rows if subquery yields any NULL!)", "N/A"],
      ),
      sql(
        `SELECT p.product_id, p.product_name, p.category
FROM products p
WHERE NOT EXISTS (
  SELECT 1
  FROM order_items oi
  WHERE oi.product_id = p.product_id
)
ORDER BY p.product_id;`,
        {
          output: `product_id | product_name      | category
-----------+-------------------+---------
        12 | Archival Pen Pack | Office  `,
        },
      ),
      under("Why SQL planners optimize SELECT 1 inside EXISTS", [
        p(
          "In PostgreSQL, MySQL 8+, and Oracle, EXISTS ignores what columns you project in the subquery SELECT list—SELECT 1, SELECT NULL, and SELECT * generate identical plans and stop scanning the moment the engine confirms one matching row.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Forgetting the correlation predicate inside NOT EXISTS",
      "Writing WHERE NOT EXISTS (SELECT 1 FROM orders o) without WHERE o.customer_id = c.customer_id checks whether the ENTIRE orders table is empty—returning zero customers as soon as one order exists!",
    ),
    warn(
      "Putting NOT IN onnullable columns like discount_code or customer_id",
      "A single corrupted NULL in a subquery makes WHERE x NOT IN (...) return an empty set silently.",
    ),
  ],
  exercises: [
    ex(
      "m06-l3-ex1",
      "predict",
      "NOT EXISTS immunity to NULL",
      "Why does NOT EXISTS still return unpurchased product 12 (Archival Pen Pack) whereas WHERE product_id NOT IN (SELECT NULLIF(product_id, 1) FROM order_items) would return ZERO products?",
      "SELECT p.product_id, p.product_name\nFROM products p\nWHERE NOT EXISTS (\n  SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id\n);",
      `product_id | product_name     
-----------+------------------
        12 | Archival Pen Pack`,
      ["In EXISTS, oi.product_id = p.product_id evaluates to UNKNOWN on NULLs (skipped, not failing the whole set)."],
      "SELECT p.product_id, p.product_name\nFROM products p\nWHERE NOT EXISTS (\n  SELECT 1 FROM order_items oi WHERE oi.product_id = p.product_id\n);",
      "EXISTS tests per-row match existence: NULL rows inside order_items simply fail to match p.product_id, keeping product 12 intact.",
    ),
    ex(
      "m06-l3-ex2",
      "fix",
      "Fix uncorrelated NOT EXISTS",
      "This query returns zero customers because the inner subquery forgets to link back to c.customer_id. Add the correlation check to find Hana Sato (120) and Lucas Meyer (121).",
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n)\nORDER BY c.customer_id;",
      `customer_id | name       
------------+------------
        120 | Hana Sato  
        121 | Lucas Meyer`,
      ["Add WHERE o.customer_id = c.customer_id inside the NOT EXISTS subquery."],
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id\n)\nORDER BY c.customer_id;",
      "Correlating o.customer_id = c.customer_id evaluates NOT EXISTS per outer customer row.",
    ),
    ex(
      "m06-l3-ex3",
      "complete",
      "Complete the anti-join",
      "Complete the query to keep only products that appear in ZERO rows of returns.",
      "SELECT p.product_id, p.product_name\nFROM products p\nWHERE ___ (\n  SELECT 1 FROM returns r WHERE r.product_id = p.product_id\n)\nORDER BY p.product_id\nLIMIT 5;",
      `product_id | product_name           
-----------+------------------------
         1 | Pro Laptop 14          
         3 | 4K USB-C Monitor       
         5 | Wireless Dock          
         6 | Ergonomic Desk Chair   
         7 | Standing Desk Converter`,
      ["Use NOT EXISTS right after WHERE."],
      "SELECT p.product_id, p.product_name\nFROM products p\nWHERE NOT EXISTS (\n  SELECT 1 FROM returns r WHERE r.product_id = p.product_id\n)\nORDER BY p.product_id\nLIMIT 5;",
      "Products 2 (Headphones) and 4 (Keyboard) have returns (801, 802, 803) and are cleanly excluded.",
    ),
    ex(
      "m06-l3-ex4",
      "build",
      "Customers with zero returns",
      "Return customer_id and name for ShopNova customers who have NEVER had any returned order (join orders -> returns inside NOT EXISTS).",
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM orders o\n  INNER JOIN returns r ON r.order_id = o.order_id\n  WHERE ___\n)\nORDER BY c.customer_id\nLIMIT 6;",
      `customer_id | name       
------------+------------
        101 | Ava Chen   
        102 | Liam Brooks
        104 | Maya Lin   
        105 | Noah Diaz  
        108 | Priya Nair 
        115 | Sofia Rossi`,
      ["Link the inner orders row back to outer customer: WHERE o.customer_id = c.customer_id."],
      "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM orders o\n  INNER JOIN returns r ON r.order_id = o.order_id\n  WHERE o.customer_id = c.customer_id\n)\nORDER BY c.customer_id\nLIMIT 6;",
      "Customers 112 (Ethan Cole, order 5015) and 118 (Omar Patel, orders 5009 & 5014) had returns and are cleanly filtered out.",
    ),
    ex(
      "m06-l3-ex5",
      "build",
      "Orders lacking line items",
      "Use NOT EXISTS to return order_id and order_total for any order in orders that has zero rows in order_items.",
      "SELECT o.order_id, o.order_total\nFROM orders o\nWHERE NOT EXISTS (___);",
      `order_id | order_total
---------+------------
    5018 |          99`,
      ["Subquery checks SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id."],
      "SELECT o.order_id, o.order_total\nFROM orders o\nWHERE NOT EXISTS (\n  SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id\n);",
      "Confirms orphan order 5018 (99) lacks line items without scanning or multiplying rows.",
    ),
    ex(
      "m06-l3-ex6",
      "challenge",
      "Find orders with NO returns and NO orphan check",
      "Return count of ShopNova orders that ARE present in order_items (EXISTS) AND do NOT have any row in returns (NOT EXISTS).",
      "SELECT COUNT(*) AS fulfilled_clean_orders\nFROM orders o\nWHERE EXISTS (___)\n  AND NOT EXISTS (___);",
      `fulfilled_clean_orders
----------------------
                    14`,
      ["Check EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id).", "Check NOT EXISTS (SELECT 1 FROM returns r WHERE r.order_id = o.order_id)."],
      "SELECT COUNT(*) AS fulfilled_clean_orders\nFROM orders o\nWHERE EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id)\n  AND NOT EXISTS (SELECT 1 FROM returns r WHERE r.order_id = o.order_id);",
      "Out of 18 orders, 5018 lacks items and 5009/5014/5015 had returns, leaving 14 cleanly fulfilled orders.",
    ),
  ],
  takeaways: [
    "Default to NOT EXISTS rather than NOT IN for anti-joins so NULLs never break results.",
    "Always verify the correlation predicate linking inner alias to outer alias inside EXISTS.",
  ],
  references: [
    {
      title: "PostgreSQL EXISTS Subquery Expression",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-subquery.html",
      note: "Short-circuit evaluation and planner anti-join transformations.",
    },
    {
      title: "MySQL 8.0 Optimizing Subqueries with Semi-Join / Anti-Join",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/semijoins.html",
      note: "How MySQL rewrites correlated NOT EXISTS internally.",
    },
  ],
  next: {
    id: "m06-calendar-series-fanout",
    connection: "Generate gap-free date spines and aggregate child tables separately to compute exact net revenue.",
  },
});
