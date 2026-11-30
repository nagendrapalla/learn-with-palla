import { makeSqlPage, part, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m11-p02",
  number: 46,
  module: 11,
  kind: "project",
  eyebrow: "Module 11 · Project 10",
  title: "Project 10: Orphaned orders and items reconciliation",
  subtitle: "Find orders without items and items without orders in one query.",
  minutes: 15,
  introduction: "Data engineering wants a two-sided orphan audit between orders and order_items.",
  objectives: ["Use FULL OUTER JOIN (PostgreSQL/Oracle) or LEFT UNION ALL RIGHT (MySQL)"],
  sections: [
    part("brief", "Brief", "1. Requirements", [ul(["Return order_id and side label ('order_without_items' or 'item_without_order')"])]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT COALESCE(o.order_id, oi.order_id) AS order_id,\n       CASE WHEN oi.order_id IS NULL THEN 'order_without_items' ELSE 'item_without_order' END AS issue\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL;" },
        { type: "code", lang: "sql", code: "SELECT o.order_id, 'order_without_items' AS issue\nFROM orders o LEFT JOIN order_items oi ON oi.order_id = o.order_id WHERE oi.order_id IS NULL\nUNION ALL\nSELECT oi.order_id, 'item_without_order' AS issue\nFROM orders o RIGHT JOIN order_items oi ON oi.order_id = o.order_id WHERE o.order_id IS NULL;" },
        { type: "code", lang: "sql", code: "SELECT COALESCE(o.order_id, oi.order_id) AS order_id,\n       CASE WHEN oi.order_id IS NULL THEN 'order_without_items' ELSE 'item_without_order' END AS issue\nFROM orders o\nFULL OUTER JOIN order_items oi ON oi.order_id = o.order_id\nWHERE o.order_id IS NULL OR oi.order_id IS NULL;" },
      ),
    ]),
  ],
  takeaways: ["Two-sided audits catch referential integrity gaps."],
  next: { id: "m11-p03", label: "Project 3: Org-chart depth with loop protection", connection: "Move on to Project 3." },
});
