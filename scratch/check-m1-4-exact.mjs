import { createSeededDb, runSqlQuery, formatSqlRows } from "../scripts/lib/sql-content.mjs";
const db = createSeededDb();
const queries = [
  ["m03-l1-ex5", "SELECT ROUND(AVG(CASE WHEN status IN ('cancelled', 'refunded') THEN 0 ELSE order_total END), 2) AS realized_aov FROM orders;"],
  ["m03-l1-ex6", "SELECT ROUND(1.0 * SUM(order_total) / NULLIF(COUNT(*), 0), 2) AS aov FROM orders;"],
  ["m03-l3-ex6", "SELECT ROUND(100.0 * SUM(CASE WHEN TRIM(status) = 'delivered' THEN order_total ELSE 0 END) / NULLIF(SUM(order_total), 0), 2) AS delivered_pct FROM orders;"],
  ["m04-l1-ex1", "SELECT COUNT(*) AS joined_rows FROM orders o INNER JOIN customers c ON c.customer_id = o.customer_id;"],
  ["m04-l4-ex5", "SELECT SUM(order_total) AS true_revenue FROM orders;"],
  ["m03-rollup-orders", "SELECT LOWER(TRIM(status)) AS status_clean, SUM(order_total) AS rev FROM orders GROUP BY LOWER(TRIM(status)) UNION ALL SELECT 'ALL' AS status_clean, SUM(order_total) AS rev FROM orders;"],
  ["m04-l3-ex1-cat", "SELECT SUM(oi.line_total) AS raw_sum FROM order_items oi INNER JOIN products p ON p.product_id = oi.product_id;"],
];
for (const [k, q] of queries) {
  console.log("===", k, "===");
  console.log(formatSqlRows(runSqlQuery(db, q)));
}
