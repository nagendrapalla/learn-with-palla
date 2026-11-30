import { lesson, part, p, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m06-full-join-orphans",
  number: 25,
  module: 6,
  title: "FULL JOIN and two-sided orphans",
  subtitle: "Finding unmatched rows in both directions across PostgreSQL, MySQL, and Oracle.",
  minutes: 15,
  introduction: "Data quality audits often ask: which orders have no items, AND which order_items have no parent order? PostgreSQL and Oracle support FULL OUTER JOIN; MySQL emulates it with LEFT JOIN UNION ALL RIGHT JOIN.",
  objectives: [
    "Use FULL OUTER JOIN in PostgreSQL and Oracle",
    "Emulate FULL OUTER JOIN in MySQL 8.0",
  ],
  parts: [
    part("full-join", "FULL JOIN", "1. Two-sided orphan check", [
      p("Compare PostgreSQL/Oracle FULL JOIN with MySQL:"),
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT o.order_id AS order_side, oi.order_id AS item_side\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL;" },
        { type: "code", lang: "sql", code: "SELECT o.order_id AS order_side, oi.order_id AS item_side\nFROM orders o\nLEFT JOIN order_items oi ON oi.order_id = o.order_id\nWHERE oi.order_id IS NULL\nUNION ALL\nSELECT o.order_id AS order_side, oi.order_id AS item_side\nFROM orders o\nRIGHT JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL;" },
        { type: "code", lang: "sql", code: "SELECT o.order_id AS order_side, oi.order_id AS item_side\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL;" },
      ),
    ]),
  ],
  mistakes: [
    warn("FULL JOIN in MySQL", "MySQL throws a syntax error on FULL OUTER JOIN. Always use LEFT JOIN ... UNION ALL RIGHT JOIN WHERE left.pk IS NULL."),
  ],
  exercises: [
    ex("m06-l1-ex1", "predict", "FULL JOIN rows", "If table A has {1, 2} and table B has {2, 3}, how many rows does A FULL JOIN B return?", "SELECT * FROM A FULL JOIN B ON A.id = B.id;", "3 rows: (1, NULL), (2, 2), (NULL, 3).", ["FULL JOIN keeps matched and unmatched rows from both sides."], "SELECT * FROM A FULL JOIN B ON A.id = B.id;", "Keeps 1 from A, 2 matched, and 3 from B."),
    ex("m06-l1-ex2", "fix", "MySQL FULL JOIN", "Why does FULL OUTER JOIN fail in MySQL?", "SELECT * FROM orders o FULL OUTER JOIN order_items oi ON oi.order_id = o.order_id;", "MySQL does not implement FULL OUTER JOIN.", ["Emulate with LEFT JOIN UNION ALL RIGHT JOIN."], "SELECT o.order_id, oi.order_id FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.order_id WHERE oi.order_id IS NULL UNION ALL SELECT o.order_id, oi.order_id FROM orders o RIGHT JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id IS NULL;", "Emulates FULL OUTER JOIN in MySQL."),
    ex("m06-l1-ex3", "complete", "Filter to orphans only", "Keep only unmatched rows from a FULL JOIN.", "SELECT o.order_id, oi.order_id FROM orders o FULL JOIN order_items oi ON oi.order_id = o.order_id WHERE ___;", "o.order_id IS NULL OR oi.order_id IS NULL", ["Check IS NULL on either side."], "SELECT o.order_id, oi.order_id FROM orders o FULL JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id IS NULL OR oi.order_id IS NULL;", "Isolates orphans on both sides."),
    ex("m06-l1-ex4", "build", "Side label", "Label each orphan as 'order_without_items' or 'item_without_order'.", "SELECT CASE WHEN oi.order_id IS NULL THEN 'order_without_items' ELSE 'item_without_order' END AS issue FROM orders o FULL JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id IS NULL OR oi.order_id IS NULL;", "Side label CASE", ["Use CASE WHEN oi.order_id IS NULL."], "SELECT COALESCE(o.order_id, oi.order_id) AS id, CASE WHEN oi.order_id IS NULL THEN 'order_without_items' ELSE 'item_without_order' END AS issue FROM orders o FULL JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id IS NULL OR oi.order_id IS NULL;", "Labels which side is missing."),
    ex("m06-l1-ex5", "build", "Reconcile orphan count", "Count total orphans using FULL JOIN.", "SELECT COUNT(*) FROM orders o FULL JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id IS NULL OR oi.order_id IS NULL;", "Orphan count", ["Count rows where either key is NULL."], "SELECT COUNT(*) AS orphan_count FROM orders o FULL JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id IS NULL OR oi.order_id IS NULL;", "Should equal the sum of both one-sided anti-joins."),
    ex("m06-l1-ex6", "challenge", "UNION vs UNION ALL", "Why is UNION ALL safe in the MySQL FULL JOIN emulation?", "LEFT JOIN ... WHERE right IS NULL UNION ALL RIGHT JOIN ... WHERE left IS NULL", "The two sets are disjoint (one has left=NULL, the other has right=NULL), so no duplicates exist.", ["UNION ALL avoids an unnecessary sort/dedupe."], "UNION ALL", "Disjoint sets need no deduplication."),
  ],
  takeaways: ["PostgreSQL and Oracle support FULL OUTER JOIN; MySQL uses LEFT JOIN UNION ALL RIGHT JOIN."],
  next: { id: "m06-self-joins", label: "Lesson 2: Self-joins for hierarchies", connection: "Join a table to itself to pair reps with their managers." },
});
