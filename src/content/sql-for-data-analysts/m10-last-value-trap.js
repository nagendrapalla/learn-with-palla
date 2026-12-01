import { lesson, part, p, sql, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m10-last-value-trap",
  number: 36,
  module: 9,
  title: "FIRST_VALUE and the LAST_VALUE trap",
  subtitle: "Attaching first and latest states across a partition without falling into SQL's default frame boundary.",
  minutes: 15,
  introduction:
    "Analysts frequently attach a customer's very first order date and very latest order status onto every transaction row. FIRST_VALUE() works right out of the box—whereas LAST_VALUE() shocks beginners by returning the CURRENT ROW unless you override the default frame!",
  objectives: [
    "Explain why default UNBOUNDED PRECEDING AND CURRENT ROW breaks LAST_VALUE() when ORDER BY is used",
    "Fix LAST_VALUE() reliably with ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING",
    "Use reversed FIRST_VALUE() as a cleaner shorthand without needing long frame clauses",
  ],
  parts: [
    part("last-value-trap", "Why LAST_VALUE fails silently", "1. Default frame end is CURRENT ROW—not UNBOUNDED FOLLOWING", [
      p(
        "Whenever OVER (...) contains ORDER BY and NO frame clause, SQL applies the default frame ending at CURRENT ROW. That means LAST_VALUE() can only see up to the row it is currently standing on—returning each row's OWN value instead of the partition's final value!",
      ),
      table(
        ["Default frame with ORDER BY", "Result on LAST_VALUE(status)"],
        ["LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)", "Ends at CURRENT ROW", "Bug: repeats current row's status!"],
        ["LAST_VALUE(status) OVER (... ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)", "Covers whole partition", "Returns actual latest order status cleanly"],
        ["FIRST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)", "Ends at CURRENT ROW (starts at latest!)", "Clean shorthand returning latest status without frame clause"],
      ),
      sql(
        `SELECT order_id,
       order_date,
       status AS current_status,
       FIRST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS first_date,
       LAST_VALUE(status) OVER (
         PARTITION BY customer_id
         ORDER BY order_date, order_id
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
       ) AS latest_status
FROM orders
WHERE customer_id = 118
ORDER BY order_date, order_id;`,
        {
          output: `order_id | order_date | current_status | first_date | latest_status
---------+------------+----------------+------------+--------------
    5009 | 2025-01-22 | cancelled      | 2025-01-22 | pending      
    5014 | 2025-02-20 | shipped        | 2025-01-22 | pending      
    5018 | 2025-03-29 | pending        | 2025-01-22 | pending      `,
        },
      ),
      under("Notice FIRST_VALUE DESC needs NO frame clause", [
        p(
          "Why does FIRST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) work safely even under the default UNBOUNDED PRECEDING AND CURRENT ROW frame? Because the very FIRST row of the partition IS always present inside UNBOUNDED PRECEDING!",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Calling LAST_VALUE(col) OVER (ORDER BY ...) without UNBOUNDED FOLLOWING",
      "If you skip the frame clause on LAST_VALUE(), every row silently displays its own value rather than the partition's final row.",
    ),
    warn(
      "Using NTH_VALUE(col, 2) without UNBOUNDED FOLLOWING",
      "Row 1 of the partition has only 1 row inside UNBOUNDED PRECEDING AND CURRENT ROW—so NTH_VALUE(col, 2) returns NULL on row 1 unless you also expand the frame to UNBOUNDED FOLLOWING!",
    ),
  ],
  exercises: [
    ex(
      "m10-l4-ex1",
      "predict",
      "Buggy vs fixed LAST_VALUE on customer 118",
      "Customer 118 placed orders 5009 (cancelled), 5014 (shipped), and 5018 (pending). What does LAST_VALUE without UNBOUNDED FOLLOWING return vs WITH it on row 5009?",
      "SELECT order_id, status,\n       LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS default_last,\n       LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS true_last\nFROM orders\nWHERE customer_id = 118\nORDER BY order_date, order_id;",
      `order_id | status    | default_last | true_last
---------+-----------+--------------+----------
    5009 | cancelled | cancelled    | pending  
    5014 | shipped   | shipped      | pending  
    5018 | pending   | pending      | pending  `,
      ["Without UNBOUNDED FOLLOWING, default_last stops at the current row ('cancelled', 'shipped', 'pending')."],
      "SELECT order_id, status,\n       LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS default_last,\n       LAST_VALUE(status) OVER (PARTITION BY customer_id ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS true_last\nFROM orders\nWHERE customer_id = 118\nORDER BY order_date, order_id;",
      "Default framing hides future rows—adding UNBOUNDED FOLLOWING reveals 'pending' cleanly across all rows.",
    ),
    ex(
      "m10-l4-ex2",
      "fix",
      "Fix LAST_VALUE frame to reveal highest order",
      "This query tries to show each buyer's highest-total order alongside every order, but repeats current row's order_id. Add UNBOUNDED FOLLOWING cleanly.",
      "SELECT customer_id, order_id, order_total,\n       LAST_VALUE(order_id) OVER (PARTITION BY customer_id ORDER BY order_total ASC, order_id ASC) AS biggest_order_id\nFROM orders\nWHERE customer_id IN (101, 102)\nORDER BY customer_id, order_total, order_id;",
      `customer_id | order_id | order_total | biggest_order_id
------------+----------+-------------+-----------------
        101 |     5013 |         380 |             5001
        101 |     5004 |         499 |             5001
        101 |     5001 |        1299 |             5001
        102 |     5002 |         249 |             5010
        102 |     5010 |         523 |             5010`,
      ["Add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING inside OVER."],
      "SELECT customer_id, order_id, order_total,\n       LAST_VALUE(order_id) OVER (PARTITION BY customer_id ORDER BY order_total ASC, order_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS biggest_order_id\nFROM orders\nWHERE customer_id IN (101, 102)\nORDER BY customer_id, order_total, order_id;",
      "With UNBOUNDED FOLLOWING set, order 5001 (1299) and order 5010 (523) propagate onto every row cleanly.",
    ),
    ex(
      "m10-l4-ex3",
      "complete",
      "Attach customer first order date",
      "Complete the FIRST_VALUE expression to attach each buyer's very first order date to every order for customers 101 and 102.",
      "SELECT customer_id, order_id, order_date,\n       ___(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS first_order_date\nFROM orders\nWHERE customer_id IN (101, 102)\nORDER BY customer_id, order_date, order_id;",
      `customer_id | order_id | order_date | first_order_date
------------+----------+------------+-----------------
        101 |     5001 | 2024-12-03 | 2024-12-03      
        101 |     5004 | 2025-01-04 | 2024-12-03      
        101 |     5013 | 2025-02-14 | 2024-12-03      
        102 |     5002 | 2024-12-11 | 2024-12-11      
        102 |     5010 | 2025-01-29 | 2024-12-11      `,
      ["Call FIRST_VALUE(order_date)."],
      "SELECT customer_id, order_id, order_date,\n       FIRST_VALUE(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS first_order_date\nFROM orders\nWHERE customer_id IN (101, 102)\nORDER BY customer_id, order_date, order_id;",
      "FIRST_VALUE never needs UNBOUNDED FOLLOWING because row 1 is always inside UNBOUNDED PRECEDING!",
    ),
    ex(
      "m10-l4-ex4",
      "build",
      "Delta vs customer's first basket",
      "For customer 104 Maya Lin, compute each order's difference from her very first order_total (`order_total - FIRST_VALUE(order_total)...`).",
      "SELECT order_id, order_date, order_total,\n       order_total - ___ AS diff_from_first\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      `order_id | order_date | order_total | diff_from_first
---------+------------+-------------+----------------
    5003 | 2024-12-18 |         380 |               0
    5005 | 2025-01-10 |         149 |            -231
    5006 | 2025-01-11 |          75 |            -305
    5007 | 2025-01-12 |         220 |            -160
    5017 | 2025-03-15 |         149 |            -231`,
      ["Subtract FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date, order_id)."],
      "SELECT order_id, order_date, order_total,\n       order_total - FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date, order_id) AS diff_from_first\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      "Maya Lin's first basket was 380, so diff_from_first cleanly tracks subsequent spend shifts relative to acquisition.",
    ),
    ex(
      "m10-l4-ex5",
      "build",
      "Attach latest clean status via LAST_VALUE",
      "For customer 104 Maya Lin, attach latest_status using LAST_VALUE(LOWER(TRIM(status))) OVER (...) with explicit full-partition frame.",
      "SELECT order_id, order_date, status,\n       LAST_VALUE(LOWER(TRIM(status))) OVER (\n         PARTITION BY customer_id\n         ORDER BY order_date, order_id\n         ___\n       ) AS latest_status\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      `order_id | order_date | status    | latest_status
---------+------------+-----------+--------------
    5003 | 2024-12-18 | delivered | shipped      
    5005 | 2025-01-10 | shipped   | shipped      
    5006 | 2025-01-11 | delivered | shipped      
    5007 | 2025-01-12 | shipped   | shipped      
    5017 | 2025-03-15 | shipped   | shipped      `,
      ["Append ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING."],
      "SELECT order_id, order_date, status,\n       LAST_VALUE(LOWER(TRIM(status))) OVER (\n         PARTITION BY customer_id\n         ORDER BY order_date, order_id\n         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n       ) AS latest_status\nFROM orders\nWHERE customer_id = 104\nORDER BY order_date, order_id;",
      "Explicit UNBOUNDED FOLLOWING guarantees Maya's latest order status ('shipped') attaches cleanly to every earlier order.",
    ),
    ex(
      "m10-l4-ex6",
      "challenge",
      "Cleaner latest value via reversed FIRST_VALUE",
      "Rewrite latest order_total per customer for customer 118 using FIRST_VALUE with reversed DESC ordering so no explicit frame clause is needed!",
      "SELECT order_id, order_date, order_total,\n       ___ AS latest_order_total\nFROM orders\nWHERE customer_id = 118\nORDER BY order_date, order_id;",
      `order_id | order_date | order_total | latest_order_total
---------+------------+-------------+-------------------
    5009 | 2025-01-22 |         149 |                 99
    5014 | 2025-02-20 |         799 |                 99
    5018 | 2025-03-29 |          99 |                 99`,
      ["Reverse ORDER BY inside FIRST_VALUE: ORDER BY order_date DESC, order_id DESC."],
      "SELECT order_id, order_date, order_total,\n       FIRST_VALUE(order_total) OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS latest_order_total\nFROM orders\nWHERE customer_id = 118\nORDER BY order_date, order_id;",
      "Reversing ORDER BY inside FIRST_VALUE gets the latest row cleanly in fewer characters and avoids the LAST_VALUE trap completely.",
    ),
  ],
  takeaways: [
    "Default window frame ends at CURRENT ROW whenever ORDER BY is present, which breaks LAST_VALUE().",
    "Either add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING or invert ORDER BY inside FIRST_VALUE().",
  ],
  references: [
    {
      title: "PostgreSQL Window Functions (FIRST_VALUE / LAST_VALUE)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-window.html",
      note: "Why default frame framing affects LAST_VALUE and NTH_VALUE.",
    },
    {
      title: "Oracle LAST_VALUE Analytic Function",
      author: "Oracle Corporation",
      url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/LAST_VALUE.html",
      note: "Default RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW behaviour.",
    },
  ],
  next: {
    id: "m10-review",
    connection: "Review Module 9 with a running-balance mini project, real-world case study, and 15-question quiz.",
  },
});
