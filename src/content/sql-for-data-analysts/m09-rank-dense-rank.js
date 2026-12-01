import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m09-rank-dense-rank",
  number: 31,
  module: 8,
  title: "RANK vs DENSE_RANK (Top-N per group)",
  subtitle: "Ranking items within partitions with ties, choosing between gap-skipping RANK and dense DENSE_RANK.",
  minutes: 15,
  introduction:
    "When finding the 3rd-highest priced product per category or top performers per state, ROW_NUMBER breaks ties arbitrarily. RANK() and DENSE_RANK() keep tied items at the same rank—differing cleanly on what rank number comes right after a tie.",
  objectives: [
    "Predict exact rank numbers for tied inputs across ROW_NUMBER, RANK, and DENSE_RANK",
    "Select Top-N distinct tiers cleanly using DENSE_RANK() inside a CTE",
    "Combine GROUP BY sums with window ranking (OVER (ORDER BY SUM(...))) in the same query step",
  ],
  parts: [
    part("rank-dense", "RANK vs DENSE_RANK", "1. How ties affect subsequent rank positions", [
      p(
        "Look at ShopNova Electronics list prices: 1299, 499, 249, 149, 149. Both #4 (Keyboard) and #5 (Wireless Dock) tie at 149. Compare how all three functions number those 5 products:",
      ),
      table(
        ["Scores: [100, 90, 90, 80]", "After a 2-way tie for #2"],
        ["ROW_NUMBER()", "1, 2, 3, 4", "Splits ties arbitrarily unless secondary tie-breaker present"],
        ["RANK()", "1, 2, 2, 4", "Skips #3 (Olympic podium rules)"],
        ["DENSE_RANK()", "1, 2, 2, 3", "No gaps—next distinct value gets #3 ('N distinct values')"],
      ),
      sql(
        `SELECT product_name,
       list_price,
       ROW_NUMBER() OVER (ORDER BY list_price DESC, product_id ASC) AS rn,
       RANK() OVER (ORDER BY list_price DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY list_price DESC) AS dr
FROM products
WHERE category = 'Electronics'
ORDER BY list_price DESC, product_id ASC;`,
        {
          output: `product_name            | list_price | rn | rnk | dr
------------------------+------------+----+-----+---
Pro Laptop 14           |       1299 |  1 |   1 |  1
4K USB-C Monitor        |        499 |  2 |   2 |  2
Noise-Cancel Headphones |        249 |  3 |   3 |  3
Mechanical Keyboard     |        149 |  4 |   4 |  4
Wireless Dock           |        149 |  5 |   4 |  4`,
        },
      ),
      under("Ranking already-grouped totals cleanly", [
        p(
          "Remember SQL evaluates GROUP BY BEFORE window functions! That means inside one query step you can write SELECT p.category, SUM(oi.line_total) AS rev, DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC) AS dr ... GROUP BY p.category, p.product_name—zero extra CTEs required before computing the rank!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using ROW_NUMBER() <= 3 on Top-N leaderboards when ties should win too",
      "ROW_NUMBER picks one arbitrary winner on equal sales; switch to DENSE_RANK() <= 3 if tied products must share the podium.",
    ),
    warn(
      "Putting RANK() for 'second-highest distinct salary/price'",
      "If two people tie for 1st place, RANK() assigns them 1, 1, 3—skipping rank 2 completely! Only DENSE_RANK() = 2 reliably finds the second-highest distinct tier.",
    ),
  ],
  exercises: [
    ex(
      "m09-l3-ex1",
      "predict",
      "RANK vs DENSE_RANK on Home ties",
      "ShopNova Home products cost 380, 220, 75, 75. Check all 4 prices with RANK() vs DENSE_RANK()—both 75s tie for 3rd, and what would the next cheapest price below 75 receive under RANK() vs DENSE_RANK()?",
      "SELECT product_name, list_price,\n       RANK() OVER (ORDER BY list_price DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY list_price DESC) AS dr\nFROM products\nWHERE category = 'Home'\nORDER BY list_price DESC, product_id ASC;",
      `product_name            | list_price | rnk | dr
------------------------+------------+-----+---
Ergonomic Desk Chair    |        380 |   1 |  1
Standing Desk Converter |        220 |   2 |  2
LED Task Lamp           |         75 |   3 |  3
Bamboo Monitor Stand    |         75 |   3 |  3`,
      ["A row priced below 75 would receive rnk = 5 (skipping 4) under RANK(), vs dr = 4 under DENSE_RANK()."],
      "SELECT product_name, list_price,\n       RANK() OVER (ORDER BY list_price DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY list_price DESC) AS dr\nFROM products\nWHERE category = 'Home'\nORDER BY list_price DESC, product_id ASC;",
      "Both tied 75 products share position 3; under RANK(), the next distinct row jumps past the tie count to 5, while DENSE_RANK moves smoothly to 4.",
    ),
    ex(
      "m09-l3-ex2",
      "fix",
      "Include tied 3rd-place Home items",
      "Someone used ROW_NUMBER() <= 3 on Home products, accidentally chopping off Bamboo Monitor Stand (also 75!). Fix it to keep ALL tied top-3 items sorted by product_id.",
      "WITH r AS (\n  SELECT product_id, product_name, list_price,\n         ROW_NUMBER() OVER (ORDER BY list_price DESC, product_id ASC) AS rn\n  FROM products WHERE category = 'Home'\n)\nSELECT product_id, product_name, list_price FROM r WHERE rn <= 3 ORDER BY list_price DESC, product_id;",
      `product_id | product_name            | list_price
-----------+-------------------------+-----------
         6 | Ergonomic Desk Chair    |        380
         7 | Standing Desk Converter |        220
         8 | LED Task Lamp           |         75
         9 | Bamboo Monitor Stand    |         75`,
      ["Swap ROW_NUMBER() for DENSE_RANK() OVER (ORDER BY list_price DESC)."],
      "WITH r AS (\n  SELECT product_id, product_name, list_price,\n         DENSE_RANK() OVER (ORDER BY list_price DESC) AS dr\n  FROM products WHERE category = 'Home'\n)\nSELECT product_id, product_name, list_price FROM r WHERE dr <= 3 ORDER BY list_price DESC, product_id;",
      "DENSE_RANK() gives both 75 items dr = 3 so Bamboo Monitor Stand is kept alongside LED Task Lamp.",
    ),
    ex(
      "m09-l3-ex3",
      "complete",
      "Top-2 products per category by revenue",
      "Complete the DENSE_RANK() partition and order clauses to find the top 2 highest-revenue products inside EACH category.",
      "WITH prod_rev AS (\n  SELECT p.category, p.product_name, SUM(oi.line_total) AS revenue\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category, p.product_name\n),\nranked AS (\n  SELECT category, product_name, revenue,\n         DENSE_RANK() OVER (___) AS dr\n  FROM prod_rev\n)\nSELECT category, product_name, revenue, dr\nFROM ranked\nWHERE dr <= 2\nORDER BY category, dr, product_name;",
      `category    | product_name            | revenue | dr
------------+-------------------------+---------+---
Electronics | 4K USB-C Monitor        |    1996 |  1
Electronics | Pro Laptop 14           |    1299 |  2
Home        | Ergonomic Desk Chair    |     760 |  1
Home        | Standing Desk Converter |     220 |  2
Office      | Desk Mat XL             |      83 |  1
Office      | Hardcover Notebook Set  |      72 |  2`,
      ["Partition by category and sort by revenue DESC."],
      "WITH prod_rev AS (\n  SELECT p.category, p.product_name, SUM(oi.line_total) AS revenue\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category, p.product_name\n),\nranked AS (\n  SELECT category, product_name, revenue,\n         DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS dr\n  FROM prod_rev\n)\nSELECT category, product_name, revenue, dr\nFROM ranked\nWHERE dr <= 2\nORDER BY category, dr, product_name;",
      "DENSE_RANK restarts at 1 inside Electronics, Home, and Office cleanly.",
    ),
    ex(
      "m09-l3-ex4",
      "build",
      "Second highest revenue product per category",
      "Return ONLY the 2nd highest revenue product (dr = 2) per category across ShopNova.",
      "WITH prod_rev AS (\n  SELECT p.category, p.product_name, SUM(oi.line_total) AS revenue,\n         ___ AS dr\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category, p.product_name\n)\nSELECT category, product_name, revenue\nFROM prod_rev\nWHERE dr = 2\nORDER BY category;",
      `category    | product_name            | revenue
------------+-------------------------+--------
Electronics | Pro Laptop 14           |    1299
Home        | Standing Desk Converter |     220
Office      | Hardcover Notebook Set  |      72`,
      ["You can rank SUM(oi.line_total) directly inside OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC)!"],
      "WITH prod_rev AS (\n  SELECT p.category, p.product_name, SUM(oi.line_total) AS revenue,\n         DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.line_total) DESC) AS dr\n  FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id\n  GROUP BY p.category, p.product_name\n)\nSELECT category, product_name, revenue\nFROM prod_rev\nWHERE dr = 2\nORDER BY category;",
      "Notice mixing GROUP BY + DENSE_RANK() OVER (PARTITION BY category ORDER BY SUM(...)) solves Top-N-per-group in a single CTE step.",
    ),
    ex(
      "m09-l3-ex5",
      "build",
      "Side-by-side comparison of all 3 rank functions",
      "List product_name, list_price, ROW_NUMBER, RANK, and DENSE_RANK ordered by list_price DESC across ShopNova products priced <= 150.",
      "SELECT product_name, list_price,\n       ___ AS rn,\n       ___ AS rnk,\n       ___ AS dr\nFROM products\nWHERE list_price <= 150\nORDER BY list_price DESC, product_id ASC;",
      `product_name           | list_price | rn | rnk | dr
-----------------------+------------+----+-----+---
Mechanical Keyboard    |        149 |  1 |   1 |  1
Wireless Dock          |        149 |  2 |   1 |  1
LED Task Lamp          |         75 |  3 |   3 |  2
Bamboo Monitor Stand   |         75 |  4 |   3 |  2
Desk Mat XL            |         32 |  5 |   5 |  3
Hardcover Notebook Set |         24 |  6 |   6 |  4
Archival Pen Pack      |         18 |  7 |   7 |  5`,
      ["Use OVER (ORDER BY list_price DESC, product_id ASC) for ROW_NUMBER and OVER (ORDER BY list_price DESC) for RANK and DENSE_RANK."],
      "SELECT product_name, list_price,\n       ROW_NUMBER() OVER (ORDER BY list_price DESC, product_id ASC) AS rn,\n       RANK() OVER (ORDER BY list_price DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY list_price DESC) AS dr\nFROM products\nWHERE list_price <= 150\nORDER BY list_price DESC, product_id ASC;",
      "Notice two back-to-back ties (149 and 75): RANK skips to 3 then 5, while DENSE_RANK increments 1, 2, 3, 4, 5 seamlessly.",
    ),
    ex(
      "m09-l3-ex6",
      "challenge",
      "Top customer spend per state using grouped window",
      "In a single CTE using GROUP BY + DENSE_RANK() OVER (PARTITION BY UPPER(TRIM(c.state)) ORDER BY SUM(o.order_total) DESC), return the top spender in each state with spend > 500.",
      "WITH state_leaders AS (\n  SELECT UPPER(TRIM(c.state)) AS clean_state,\n         c.name,\n         SUM(o.order_total) AS total_spend,\n         ___ AS dr\n  FROM customers c\n  INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY UPPER(TRIM(c.state)), c.customer_id, c.name\n)\nSELECT clean_state, name, total_spend\nFROM state_leaders\nWHERE dr = 1 AND total_spend > 500\nORDER BY total_spend DESC;",
      `clean_state | name        | total_spend
------------+-------------+------------
TX          | Ava Chen    |        2178
CA          | Omar Patel  |        1047
NY          | Noah Diaz   |         829
WA          | Liam Brooks |         772`,
      ["Rank inside OVER (PARTITION BY UPPER(TRIM(c.state)) ORDER BY SUM(o.order_total) DESC)."],
      "WITH state_leaders AS (\n  SELECT UPPER(TRIM(c.state)) AS clean_state,\n         c.name,\n         SUM(o.order_total) AS total_spend,\n         DENSE_RANK() OVER (PARTITION BY UPPER(TRIM(c.state)) ORDER BY SUM(o.order_total) DESC) AS dr\n  FROM customers c\n  INNER JOIN orders o ON o.customer_id = c.customer_id\n  GROUP BY UPPER(TRIM(c.state)), c.customer_id, c.name\n)\nSELECT clean_state, name, total_spend\nFROM state_leaders\nWHERE dr = 1 AND total_spend > 500\nORDER BY total_spend DESC;",
      "In CA, Omar Patel (1047) leads Maya Lin (973) and Priya Nair (294)—DENSE_RANK() picks him cleanly alongside GROUP BY.",
    ),
  ],
  takeaways: [
    "RANK() leaves gaps after ties (1, 2, 2, 4); DENSE_RANK() leaves none (1, 2, 2, 3).",
    "Window functions can directly wrap GROUP BY aggregates like ORDER BY SUM(total) DESC inside the same SELECT.",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions (RANK vs DENSE_RANK)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Peer tie groups and ranking gaps.",
    },
    {
      title: "Oracle Analytic Functions (DENSE_RANK)",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/DENSE_RANK.html",
      note: "Top-N per category patterns.",
    },
  ],
  next: {
    id: "m09-ntile-deciles",
    connection: "Segment buyers into quartiles, quintiles, and deciles using NTILE(N).",
  },
});
