import { makeSqlPage, part, p, ul, sqlTabs } from "./_kit.js";

export default makeSqlPage({
  id: "m05-p02",
  number: 18,
  module: 5,
  kind: "project",
  eyebrow: "Module 5 · Project 2",
  title: "Project 2: Top-10 premium product catalogue",
  subtitle: "List the 10 most expensive products with deterministic tie-breaking.",
  minutes: 15,
  introduction: "Merchandising wants the top 10 most expensive products in the catalogue, with ties broken by product_id.",
  objectives: ["Sort by list_price DESC, product_id ASC", "Limit to 10 rows in your dialect"],
  sections: [
    part("brief", "Brief", "1. Requirements", [
      ul(["Columns: product_id, product_name, category, list_price", "Top 10 by list_price descending, ties broken by product_id ascending"]),
    ]),
    part("solution", "Solution", "2. Worked solution", [
      sqlTabs(
        { type: "code", lang: "sql", code: "SELECT product_id, product_name, category, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nLIMIT 10;" },
        { type: "code", lang: "sql", code: "SELECT product_id, product_name, category, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nLIMIT 10;" },
        { type: "code", lang: "sql", code: "SELECT product_id, product_name, category, list_price\nFROM products\nORDER BY list_price DESC, product_id ASC\nFETCH FIRST 10 ROWS ONLY;" },
      ),
    ]),
  ],
  takeaways: ["Use LIMIT in PostgreSQL/MySQL and FETCH FIRST 10 ROWS ONLY in Oracle."],
  next: { id: "m05-p03", label: "Project 3: Quarterly shipped-orders audit", connection: "Move on to Project 3." },
});
