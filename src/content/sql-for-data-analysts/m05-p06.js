import { makeSqlPage, part, ul, sql } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p06",
  number: 22,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 6",
  title: "Project 6: Category and subcategory revenue breakdown",
  subtitle: "Join order_items and products to report revenue by category and subcategory.",
  minutes: 15,
  introduction: "Product managers need a revenue breakdown by category and subcategory, reconciled against total item revenue.",
  objectives: ["Join order_items to products", "Group by two columns and reconcile totals"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul(["Columns: category, subcategory, orders, revenue", "Sum of revenue equals SUM(line_total) from order_items"]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      sql(
`SELECT p.category,
       p.subcategory,
       COUNT(DISTINCT oi.order_id) AS orders,
       SUM(oi.line_total) AS revenue
FROM order_items oi
INNER JOIN products p ON p.product_id = oi.product_id
GROUP BY p.category, p.subcategory
ORDER BY p.category ASC, revenue DESC;`,
      ),
    ]),
  ],
  takeaways: ["Use COUNT(DISTINCT oi.order_id) so multi-item orders aren't counted twice."],
  next: { id: "m05-p07", label: "Project 7: Order-size segmentation report", connection: "Move on to Project 7." },
});
