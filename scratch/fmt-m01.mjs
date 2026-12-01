import { createSeededDb, runSqlQuery, formatSqlRows } from "../scripts/lib/sql-content.mjs";
const db = createSeededDb();
const q = `SELECT customer_id, name, signup_date
FROM customers
ORDER BY signup_date DESC, customer_id ASC;`;
console.log(JSON.stringify(formatSqlRows(runSqlQuery(db, q))));
console.log("---");
console.log(JSON.stringify(formatSqlRows(runSqlQuery(db, `SELECT COUNT(DISTINCT c.customer_id) AS kept_customers
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'shipped'`))));
