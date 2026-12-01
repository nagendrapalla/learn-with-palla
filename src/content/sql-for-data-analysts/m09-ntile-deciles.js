import { lesson, part, p, sql, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m09-ntile-deciles",
  number: 32,
  module: 8,
  title: "NTILE and customer deciles",
  subtitle: "Bucketing sorted rows into roughly equal quartiles, RFM quintiles, and Pareto deciles.",
  minutes: 15,
  introduction:
    "Product and CRM teams segment buyers into Top 10% (decile 1) VIPs, price quartiles, or 1–5 RFM scores. NTILE(N) partitions an ordered set into N buckets as evenly as integers allow across PostgreSQL, MySQL, and Oracle.",
  objectives: [
    "Understand how NTILE(N) splits remainder rows across the earliest buckets",
    "Choose ASC vs DESC ordering intentionally inside NTILE(5) for RFM scoring vs decile VIP reports",
    "Reconcile Pareto revenue share per bucket using grouped window sums",
  ],
  parts: [
    part("ntile-buckets", "Bucketing with NTILE", "1. How NTILE(N) distributes remainders", [
      p(
        "When 10 customers split into NTILE(4), 10 / 4 = 2 remainder 2. SQL always gives the 2 leftover items to the FIRST 2 buckets—producing bucket sizes [3, 3, 2, 2]. Notice tied sort keys CAN cross a bucket boundary because NTILE forces strictly even counts:",
      ),
      sql(
        `WITH cust_rev AS (
  SELECT c.customer_id,
         c.name,
         COALESCE(SUM(o.order_total), 0) AS spend
  FROM customers c
  LEFT JOIN orders o ON o.customer_id = c.customer_id
  GROUP BY c.customer_id, c.name
)
SELECT customer_id,
       name,
       spend,
       NTILE(4) OVER (ORDER BY spend DESC, customer_id ASC) AS spend_quartile
FROM cust_rev
ORDER BY spend_quartile, spend DESC, customer_id ASC;`,
        {
          output: `customer_id | name        | spend | spend_quartile
------------+-------------+-------+---------------
        101 | Ava Chen    |  2178 |              1
        118 | Omar Patel  |  1047 |              1
        104 | Maya Lin    |   973 |              1
        105 | Noah Diaz   |   829 |              2
        102 | Liam Brooks |   772 |              2
        108 | Priya Nair  |   294 |              2
        112 | Ethan Cole  |   249 |              3
        115 | Sofia Rossi |    48 |              3
        120 | Hana Sato   |     0 |              4
        121 | Lucas Meyer |     0 |              4`,
        },
      ),
      under("When PERCENT_RANK / CUME_DIST beats NTILE", [
        p(
          "If two products cost the exact same 75.00, NTILE(4) puts one in bucket 3 and one in bucket 4 just to keep sizes balanced! Whenever equal values MUST stay in the same tier (like compensation bands), use PERCENT_RANK() or CUME_DIST() instead of NTILE.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Reversing ASC vs DESC between deciles and RFM scores",
      "For executive VIPs ('Top decile = bucket 1'), write ORDER BY revenue DESC so bucket 1 is highest. For 1–5 RFM scores ('5 = best, 1 = worst'), write ORDER BY frequency ASC!",
    ),
    warn(
      "Putting COUNT(*) < N into NTILE(N)",
      "If a partition only has 8 customers and you run NTILE(10), buckets 9 and 10 simply stay empty cleanly—no crash, just fewer buckets than 10.",
    ),
  ],
  exercises: [
    ex(
      "m09-l4-ex1",
      "predict",
      "Remainder sizes in NTILE(4) over 10 customers",
      "ShopNova has 10 customers. When running NTILE(4) OVER (ORDER BY customer_id), how many rows land in buckets 1, 2, 3, and 4?",
      "WITH buckets AS (\n  SELECT customer_id, NTILE(4) OVER (ORDER BY customer_id) AS q\n  FROM customers\n)\nSELECT q, COUNT(*) AS bucket_size\nFROM buckets\nGROUP BY q\nORDER BY q;",
      `q | bucket_size
--+------------
1 |           3
2 |           3
3 |           2
4 |           2`,
      ["10 divided by 4 leaves remainder 2; buckets 1 and 2 get one extra row each: 3, 3, 2, 2."],
      "WITH buckets AS (\n  SELECT customer_id, NTILE(4) OVER (ORDER BY customer_id) AS q\n  FROM customers\n)\nSELECT q, COUNT(*) AS bucket_size\nFROM buckets\nGROUP BY q\nORDER BY q;",
      "NTILE allocates remainder rows one-by-one starting from bucket 1 downward: [3, 3, 2, 2].",
    ),
    ex(
      "m09-l4-ex2",
      "fix",
      "Fix ordering so quartile 1 = highest buyers",
      "Currently ORDER BY revenue ASC assigns quartile 1 to zero-spend customers! Fix the sort direction so bucket 1 contains the top buyers.",
      "WITH cust_rev AS (\n  SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id\n)\nSELECT customer_id, revenue,\n       NTILE(4) OVER (ORDER BY revenue ASC, customer_id ASC) AS vip_quartile\nFROM cust_rev\nORDER BY vip_quartile, revenue DESC;",
      `customer_id | revenue | vip_quartile
------------+---------+-------------
        101 |    2178 |            1
        118 |    1047 |            1
        104 |     973 |            2
        105 |     829 |            2
        102 |     772 |            3
        108 |     294 |            3
        112 |     249 |            4
        115 |      48 |            4`,
      ["Change revenue ASC inside OVER to revenue DESC."],
      "WITH cust_rev AS (\n  SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id\n)\nSELECT customer_id, revenue,\n       NTILE(4) OVER (ORDER BY revenue DESC, customer_id ASC) AS vip_quartile\nFROM cust_rev\nORDER BY vip_quartile, revenue DESC;",
      "ORDER BY revenue DESC places top-spending customers 101 and 118 right inside quartile 1.",
    ),
    ex(
      "m09-l4-ex3",
      "complete",
      "Divide catalogue into 4 price quartiles",
      "Complete the query splitting ShopNova's 12 products into 4 price quartiles (1 = cheapest, 4 = priciest).",
      "SELECT product_name, list_price,\n       ___(4) OVER (ORDER BY list_price ASC, product_id ASC) AS quartile\nFROM products\nORDER BY quartile, list_price, product_id;",
      `product_name            | list_price | quartile
------------------------+------------+---------
Archival Pen Pack       |         18 |        1
Hardcover Notebook Set  |         24 |        1
Desk Mat XL             |         32 |        1
LED Task Lamp           |         75 |        2
Bamboo Monitor Stand    |         75 |        2
Mechanical Keyboard     |        149 |        2
Wireless Dock           |        149 |        3
Standing Desk Converter |        220 |        3
Noise-Cancel Headphones |        249 |        3
Ergonomic Desk Chair    |        380 |        4
4K USB-C Monitor        |        499 |        4
Pro Laptop 14           |       1299 |        4`,
      ["Call NTILE(4)."],
      "SELECT product_name, list_price,\n       NTILE(4) OVER (ORDER BY list_price ASC, product_id ASC) AS quartile\nFROM products\nORDER BY quartile, list_price, product_id;",
      "Notice Mechanical Keyboard and Wireless Dock (both 149) split cleanly across quartiles 2 and 3 because 12 / 4 = 3 per quartile!",
    ),
    ex(
      "m09-l4-ex4",
      "build",
      "Score customers 1–4 on frequency (4 = most orders)",
      "Compute an order-frequency score from 1 to 4 over active ShopNova buyers where f_score = 4 represents buyers with the highest order counts (tie-broken by customer_id ASC).",
      "WITH buyer_freq AS (\n  SELECT customer_id, COUNT(*) AS orders_cnt FROM orders GROUP BY customer_id\n)\nSELECT customer_id, orders_cnt,\n       ___ AS f_score\nFROM buyer_freq\nORDER BY f_score DESC, orders_cnt DESC, customer_id ASC;",
      `customer_id | orders_cnt | f_score
------------+------------+--------
        104 |          5 |       4
        118 |          3 |       4
        101 |          3 |       3
        105 |          2 |       3
        102 |          2 |       2
        115 |          1 |       2
        108 |          1 |       1
        112 |          1 |       1`,
      ["To make 4 the highest score, order ASC inside NTILE(4) OVER (ORDER BY orders_cnt ASC, customer_id ASC)."],
      "WITH buyer_freq AS (\n  SELECT customer_id, COUNT(*) AS orders_cnt FROM orders GROUP BY customer_id\n)\nSELECT customer_id, orders_cnt,\n       NTILE(4) OVER (ORDER BY orders_cnt ASC, customer_id ASC) AS f_score\nFROM buyer_freq\nORDER BY f_score DESC, orders_cnt DESC, customer_id ASC;",
      "Ascending sort puts highest frequency at the top score (4), matching RFM scoring standards.",
    ),
    ex(
      "m09-l4-ex5",
      "build",
      "Top quartile VIP revenue",
      "Using a CTE that assigns 4 quartiles ordered by buyer revenue DESC, compute total revenue contributed strictly by quartile = 1 buyers.",
      "WITH cust_rev AS (SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id),\n     quartiles AS (SELECT customer_id, revenue, NTILE(4) OVER (ORDER BY revenue DESC, customer_id ASC) AS q FROM cust_rev)\nSELECT SUM(revenue) AS top_quartile_rev\nFROM quartiles\nWHERE ___;",
      `top_quartile_rev
----------------
            3225`,
      ["Filter WHERE q = 1."],
      "WITH cust_rev AS (SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id),\n     quartiles AS (SELECT customer_id, revenue, NTILE(4) OVER (ORDER BY revenue DESC, customer_id ASC) AS q FROM cust_rev)\nSELECT SUM(revenue) AS top_quartile_rev\nFROM quartiles\nWHERE q = 1;",
      "The top quartile of active buyers (Ava Chen 2178 + Omar Patel 1047) drives 3,225—over half of ShopNova revenue!",
    ),
    ex(
      "m09-l4-ex6",
      "challenge",
      "Pareto share per quartile",
      "Extend your quartile CTE to report buyer count, revenue, and share of total revenue (%) for all 4 quartiles cleanly.",
      "WITH cust_rev AS (SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id),\n     quartiles AS (SELECT customer_id, revenue, NTILE(4) OVER (ORDER BY revenue DESC, customer_id ASC) AS q FROM cust_rev)\nSELECT q,\n       COUNT(*) AS buyers,\n       SUM(revenue) AS q_rev,\n       ___ AS rev_pct\nFROM quartiles\nGROUP BY q\nORDER BY q;",
      `q | buyers | q_rev | rev_pct
--+--------+-------+--------
1 |      2 |  3225 |   50.47
2 |      2 |  1802 |    28.2
3 |      2 |  1066 |   16.68
4 |      2 |   297 |    4.65`,
      ["Divide 100.0 * SUM(revenue) by SUM(SUM(revenue)) OVER () and round to 2 decimals."],
      "WITH cust_rev AS (SELECT customer_id, SUM(order_total) AS revenue FROM orders GROUP BY customer_id),\n     quartiles AS (SELECT customer_id, revenue, NTILE(4) OVER (ORDER BY revenue DESC, customer_id ASC) AS q FROM cust_rev)\nSELECT q,\n       COUNT(*) AS buyers,\n       SUM(revenue) AS q_rev,\n       ROUND(100.0 * SUM(revenue) / SUM(SUM(revenue)) OVER (), 2) AS rev_pct\nFROM quartiles\nGROUP BY q\nORDER BY q;",
      "Quartiles 1 + 2 (top 50% of buyers) generate 78.67% of ShopNova revenue—classic Pareto concentration.",
    ),
  ],
  takeaways: [
    "NTILE(N) splits uneven counts cleanly by placing extras in the lowest-numbered buckets.",
    "Match ORDER BY direction carefully: DESC when bucket 1 = VIP, ASC when highest N = top RFM score.",
  ],
  references: [
    {
      title: "PostgreSQL NTILE and CUME_DIST Reference",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Equal-count quantiles vs value-preserving CUME_DIST.",
    },
    {
      title: "Oracle NTILE Analytic Function",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/NTILE.html",
      note: "Bucket distribution semantics in Oracle.",
    },
  ],
  next: {
    id: "m09-review",
    connection: "Review Module 8 with a Top-N ranking mini project, real-world case study, and 15-question quiz.",
  },
});
