import { project, p, sql, sqlTabs } from "./_kit.js";

export default project({
  id: "m05-p02",
  number: 50,
  module: 13,
  projectNo: 2,
  title: "Project 2: Top-10 premium product catalogue",
  subtitle: "List the 10 most expensive ShopNova products cleanly across PostgreSQL, MySQL, and Oracle ties.",
  minutes: 20,
  introduction:
    "Merchandising needs a ranked PDF extract of ShopNova's Top-10 highest-priced SKUs. Because multiple items tie at $149 and $75, omitting a tie-breaker key would scramble order between queries.",
  objectives: [
    "Apply primary sort descending with a deterministic secondary primary-key tie-breaker",
    "Limit rows accurately using dialect-correct LIMIT vs FETCH FIRST N ROWS ONLY",
    "Inspect tied rows cleanly when testing WITH TIES",
  ],
  plan: [
    p("Review sorting and Top-N row limiting if needed:"),
    {
      type: "pages",
      ids: ["m01-select-where-order", "m01-limit-fetch-ties"],
      notes: [
        "Sort multiple columns independently (`DESC`, `ASC`).",
        "Compare LIMIT (PG/MySQL) vs FETCH FIRST N ROWS ONLY (Oracle/PG).",
      ],
    },
  ],
  project: {
    title: "Build a deterministic Top-10 premium product list",
    goal: "Query the 10 highest-list_price products in `products`, sorting price highest-to-lowest with ties broken deterministically by `product_id ASC`.",
    requirements: [
      "Return strictly `product_id, product_name, category, list_price`",
      "Sort highest price first (`list_price DESC`), breaking ties (`149`, `75`) by `product_id ASC`",
      "Cap output at 10 rows using `LIMIT 10` (PostgreSQL/MySQL) or `FETCH FIRST 10 ROWS ONLY` (Oracle)",
    ],
    steps: [
      "Select the four requested columns from `products`.",
      "Order by `list_price DESC, product_id ASC`.",
      "Limit cleanly to 10 rows in your target SQL dialect.",
    ],
    starter: {
      filename: "p02_top10_products.sql",
      code: `SELECT product_id, product_name, category, list_price
FROM products
ORDER BY ___
___;`,
    },
    stretch: [
      "Filter the Top-5 strictly within `'Electronics'` + `'Home'` using `WHERE category IN (...)`.",
      "In PostgreSQL/Oracle, swap `ONLY` for `WITH TIES` on `FETCH FIRST 4 ROWS` and watch Wireless Dock (#5) join Mechanical Keyboard (#4) at $149!",
    ],
    solution: sqlTabs(
      sql(
        `SELECT product_id, product_name, category, list_price
FROM products
ORDER BY list_price DESC, product_id ASC
LIMIT 10;`,
        {
          filename: "p02_top10_products.sql",
          output: `product_id | product_name            | category    | list_price
-----------+-------------------------+-------------+-----------
         1 | Pro Laptop 14           | Electronics |       1299
         3 | 4K USB-C Monitor        | Electronics |        499
         6 | Ergonomic Desk Chair    | Home        |        380
         2 | Noise-Cancel Headphones | Electronics |        249
         7 | Standing Desk Converter | Home        |        220
         4 | Mechanical Keyboard     | Electronics |        149
         5 | Wireless Dock           | Electronics |        149
         8 | LED Task Lamp           | Home        |         75
         9 | Bamboo Monitor Stand    | Home        |         75
        11 | Desk Mat XL             | Office      |         32`,
        },
      ),
      sql(
        `SELECT product_id, product_name, category, list_price
FROM products
ORDER BY list_price DESC, product_id ASC
LIMIT 10;`,
        { filename: "p02_top10_products.sql" },
      ),
      sql(
        `SELECT product_id, product_name, category, list_price
FROM products
ORDER BY list_price DESC, product_id ASC
FETCH FIRST 10 ROWS ONLY;`,
        { filename: "p02_top10_products.sql" },
      ),
    ),
    solutionNote:
      "Products 10 ($24) and 12 ($18) drop off neatly at positions 11–12 while both $149 and $75 ties order deterministically by product_id.",
  },
  extend: [
    "Page through items 11–12 using `LIMIT 10 OFFSET 10` (PostgreSQL/MySQL) or `OFFSET 10 ROWS FETCH NEXT 10 ROWS ONLY` (Oracle).",
  ],
  takeaways: [
    "Always break sort ties explicitly with a unique column.",
    "Oracle requires `FETCH FIRST N ROWS ONLY` whereas PostgreSQL and MySQL accept `LIMIT N`.",
  ],
  references: [
    {
      title: "PostgreSQL LIMIT and OFFSET Reference",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/queries-limit.html",
      note: "Deterministic Top-N ordering.",
    },
  ],
  next: {
    id: "m05-p03",
    connection: "Move on to Project 3 to audit all shipped ShopNova orders across Q1 2025 safely.",
  },
});
