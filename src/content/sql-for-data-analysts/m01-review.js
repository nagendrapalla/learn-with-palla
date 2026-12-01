import { review, q, qScenario } from "./_kit.js";

export default review({
  id: "m01-review",
  module: 1,
  title: "Module 1 review: First Queries and Filtering",
  subtitle: "Recap, mini project, real-world case study, and 15-question quiz.",
  minutes: 20,
  introduction:
    "You have completed all four filtering lessons of Module 1. Retrieve each rule from memory, build the Q1 shipped-orders leaderboard without peeking, see how silent NULL bugs skew production exports, and test yourself with 15 mixed questions.",
  objectives: [
    "Recall Module 1 column selection, precedence, pagination, and NULL rules from memory",
    "Build a deterministic Q1 shipped-orders leaderboard across PostgreSQL, MySQL, and Oracle",
    "Diagnose three-valued logic failures caused by unparenthesised ORs or nullable NOT IN",
    "Check every gap with a 15-question concept, scenario, and edge-case quiz",
  ],
  ids: [
    "m01-select-where-order",
    "m01-distinct-in-like",
    "m01-limit-fetch-ties",
    "m01-null-basics",
  ],
  notes: [
    "List columns explicitly, obey FROM -> WHERE -> SELECT -> ORDER BY order, and parenthesise OR inside AND.",
    "Audit categories with DISTINCT, check sets with IN, isolate timestamps with half-open >= / < bounds, and match text portably via LOWER(col) LIKE.",
    "Use LIMIT in PostgreSQL/MySQL and FETCH FIRST N ROWS ONLY in Oracle—always paired with a unique tie-breaker in ORDER BY.",
    "Test missing values using IS NULL / IS NOT NULL and keep nullable subqueries out of NOT IN.",
  ],
  project: {
    short: "Top-5 shipped orders in Q1 2025",
    block: {
      title: "Pull the top 5 highest-value shipped orders from Q1 2025",
      goal: "Write a clean query returning order_id, order_date, status, and order_total for ShopNova's top 5 Q1 2025 shipped orders.",
      requirements: [
        "Filter exclusively to status = 'shipped'",
        "Use a half-open date window (>= 2025-01-01 and < 2025-04-01)",
        "Sort highest order_total first and break ties deterministically by order_id ASC",
        "Cap output at 5 rows using LIMIT (PostgreSQL/MySQL) or FETCH FIRST (Oracle)",
      ],
      steps: [
        "Select order_id, order_date, status, order_total FROM orders.",
        "Add exact status and Q1 date bounds in WHERE.",
        "Sort ORDER BY order_total DESC, order_id ASC and apply row limiting.",
      ],
      starter: {
        filename: "m01_top5_q1_orders.sql",
        code: `SELECT order_id, order_date, status, order_total
FROM orders
WHERE ___
ORDER BY ___;`,
      },
      stretch: [
        "Also include orders whose discount_code is NOT 'WELCOME10' (without dropping NULL discount_code rows!).",
        "Switch ORDER BY to FETCH FIRST 5 ROWS WITH TIES in PostgreSQL/Oracle and inspect whether row 5 ties.",
      ],
      solution: {
        filename: "m01_top5_q1_orders.sql",
        code: `SELECT order_id, order_date, status, order_total
FROM orders
WHERE status = 'shipped'
  AND order_date >= DATE '2025-01-01'
  AND order_date < DATE '2025-04-01'
ORDER BY order_total DESC, order_id ASC
LIMIT 5;`,
        output: `order_id | order_date | status  | order_total
---------+------------+---------+------------
    5014 | 2025-02-20 | shipped |         799
    5010 | 2025-01-29 | shipped |         523
    5004 | 2025-01-04 | shipped |         499
    5011 | 2025-02-03 | shipped |         294
    5007 | 2025-01-12 | shipped |         220`,
      },
      solutionNote:
        "Notice half-open bounds [2025-01-01, 2025-04-01) exclude late 2024 orders like 5001 (1299) and remain safe even if order_date later stores timestamps. Replace LIMIT 5 with FETCH FIRST 5 ROWS ONLY for Oracle.",
    },
  },
  real: {
    lead: "Filtering bugs rarely throw SQL errors—instead they return silently incomplete numbers that make it straight onto executive slides.",
    helpsTitle: "How Module 1 prevents everyday data leaks",
    helps: [
      { title: "Deterministic exports", text: "Tie-breakers in ORDER BY guarantee paginated API exports never skip or duplicate tied rows between requests." },
      { title: "Unlost midnight transactions", text: "Half-open >= start AND < next_month filters capture every late-evening checkout on the 31st." },
      { title: "Protected exclusion lists", text: "Handling IS NULL explicitly stops NOT IN / <> filters from vanishing half a customer table." },
    ],
    title: "The vanishing Black Friday suppression list",
    text: [
      "During a holiday promotion, an analyst exported 'active buyers NOT on our bounce suppression list' using WHERE email NOT IN (SELECT email FROM blocked_emails). Almost immediately the campaign tool reported ZERO recipients.",
      "One test row in blocked_emails had a NULL email address. Under SQL's three-valued logic, comparing every customer against NULL inside NOT IN returned UNKNOWN, wiping out the entire campaign query without raising a single warning.",
    ],
    takeaway: "Never trust an exclusion filter unless you explicitly check how NULL behaves on both sides.",
    tryIt: [
      "Run SELECT COUNT(*) FROM orders WHERE discount_code <> 'WELCOME10' vs adding OR discount_code IS NULL on your ShopNova database.",
      "Compare BETWEEN DATE '2025-01-01' AND DATE '2025-01-31' against >= / < syntax.",
    ],
  },
  quiz: [
    q("concept", "Which clause runs FIRST logically in a single-table SELECT query?", ["ORDER BY", "WHERE", "SELECT", "LIMIT"], 1, "SQL locates FROM, filters in WHERE, computes SELECT expressions, and sorts last in ORDER BY."),
    q("concept", "Which Boolean operator has higher binding precedence in WHERE?", ["OR", "AND", "Both evaluate strictly left-to-right", "Precedence varies by engine"], 1, "AND always binds tighter than OR—parenthesise mixed OR predicates cleanly."),
    q("concept", "How must SQL test whether channel has a missing NULL value?", ["channel = NULL", "channel == NULL", "channel IS NULL", "COALESCE(channel) = NULL"], 2, "Any = or <> against NULL evaluates to UNKNOWN; always use IS NULL / IS NOT NULL."),
    q("concept", "Which syntax caps result rows natively in Oracle 19c/23ai?", ["LIMIT 10", "TOP 10", "FETCH FIRST 10 ROWS ONLY", "TAKE 10"], 2, "Oracle rejects LIMIT and implements ANSI FETCH FIRST N ROWS ONLY."),
    q("concept", "Which case-insensitive text filter is PostgreSQL-only (not valid in Oracle or MySQL)?", ["LOWER(email) LIKE '%@gmail.com'", "email ILIKE '%@gmail.com'", "UPPER(email) LIKE '%@GMAIL.COM'", "email LIKE 'Maya%'"], 1, "ILIKE is PostgreSQL-specific; wrap with LOWER(...) before LIKE for portable SQL."),
    q("concept", "Why append a unique primary key column at the end of ORDER BY ... LIMIT 5?", ["It accelerates the disk read", "It breaks sort ties deterministically across runs", "PostgreSQL errors without it", "It removes NULL rows"], 1, "Without a unique tie-breaker, equal prices or timestamps can shift rows across runs."),
    q("concept", "What does SELECT DISTINCT a, b FROM t deduplicate?", ["Distinct values of column a only", "Distinct (a, b) row combinations", "Nulls only", "Primary keys only"], 1, "DISTINCT always applies across the full projected tuple in SELECT."),
    qScenario("Marketing asks for CA customers acquired via organic or referral, and a teammate writes WHERE state = 'CA' AND channel = 'organic' OR channel = 'referral'.", "What wrong rows appear?", ["CA paid_search customers", "Non-CA referral customers (such as NY Noah Diaz)", "All zero-channel customers", "Empty set"], 1, "AND binds tighter than OR, turning the predicate into (state = 'CA' AND channel = 'organic') OR (channel = 'referral')."),
    qScenario("An order_date column is upgraded from DATE to TIMESTAMP WITHOUT TIME ZONE (storing '2025-01-31 23:45:00').", "Which filter still captures every January order cleanly?", ["order_date BETWEEN '2025-01-01' AND '2025-01-31'", "order_date >= DATE '2025-01-01' AND order_date < DATE '2025-02-01'", "order_date <= DATE '2025-01-31'", "order_date LIKE '2025-01'"], 1, "BETWEEN ends at 00:00:00 midnight on Jan 31, dropping 23h45m of checkout volume—half-open < Feb 1 captures all of Jan 31."),
    qScenario("You paginate products using OFFSET 10 LIMIT 5 on a table sorted non-uniquely by category.", "What pagination bug can occur as pages flip?", ["Rows skipped or shown twice on different pages", "OFFSET converts numbers to text", "ORDER BY executes before WHERE", "Negative rows returned"], 0, "Without a unique tie-breaker in ORDER BY, tied rows can shift across OFFSET boundaries between requests."),
    qScenario("You run SELECT COUNT(*) FROM customers WHERE channel NOT IN ('organic', NULL) on ShopNova.", "How many customers come back?", ["6 customers", "8 customers", "0 customers", "All 10 customers"], 2, "Any NULL in NOT IN turns every comparison into x <> NULL = UNKNOWN, yielding zero rows."),
    qScenario("Finance writes SELECT order_total * 1.1 AS gross FROM orders WHERE gross > 500.", "Why does PostgreSQL/MySQL/Oracle reject the query?", ["Aliases cannot be used in WHERE because WHERE runs before SELECT", "Multiplying decimal constants is invalid", "AS is forbidden in SELECT column aliases", "ORDER BY is missing"], 0, "SELECT expressions run AFTER WHERE—repeat order_total * 1.1 > 500 or divide constant (order_total > 500 / 1.1)."),
    q("advanced", "How do PostgreSQL/Oracle vs MySQL sort NULLs by default under ORDER BY col ASC?", ["PostgreSQL & Oracle sort NULL LAST; MySQL sorts NULL FIRST", "All three sort NULL FIRST", "PostgreSQL sorts NULL FIRST; Oracle sorts NULL LAST", "NULLs are dropped by ORDER BY"], 0, "PostgreSQL/Oracle treat NULL as larger than non-NULLs (NULLS LAST in ASC), whereas MySQL puts NULLs lowest (FIRST in ASC)."),
    q("advanced", "What does WHERE a = b evaluate to when BOTH a and b are NULL?", ["TRUE", "FALSE", "UNKNOWN", "Depends on database ANSI mode"], 2, "Comparing NULL = NULL always produces UNKNOWN in standard SQL three-valued logic."),
    q("advanced", "Why can ORDER BY price DESC LIMIT 5 run dramatically faster than sorting all 50M rows first?", ["LIMIT skips WHERE entirely", "Optimisers use a bounded 5-slot Top-N heap in RAM without sorting every remaining row", "ORDER BY runs only on indexed text", "LIMIT disables ties automatically"], 1, "Top-N heapsort maintains only K candidate elements in memory instead of performing a full external merge sort."),
  ],
  takeaways: [
    "Always write explicit column names, parenthesised OR groups, half-open dates, and deterministic ORDER BY tie-breakers.",
    "Guard every inequality or NOT IN filter explicitly against NULL.",
  ],
  next: {
    id: "m02-case-coalesce-nullif",
    connection: "Move into Module 2 to classify order tiers with CASE and handle dirty text and sentinel values.",
  },
});
