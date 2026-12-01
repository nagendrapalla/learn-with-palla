// Single source of truth for all sample datasets used in SQL for Data Analysts.
// Renders runnable DDL + seed INSERT scripts for PostgreSQL, MySQL, Oracle, and SQLite.

const TABLES = [
  {
    name: "customers",
    comment: "ShopNova customers (includes dirty whitespace states, mixed-case emails, NULL channels, and non-buyers).",
    columns: [
      { name: "customer_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "name", pg: "VARCHAR(100) NOT NULL", my: "VARCHAR(100) NOT NULL", ora: "VARCHAR2(100) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "email", pg: "VARCHAR(150) NOT NULL", my: "VARCHAR(150) NOT NULL", ora: "VARCHAR2(150) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "city", pg: "VARCHAR(60) NOT NULL", my: "VARCHAR(60) NOT NULL", ora: "VARCHAR2(60) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "state", pg: "VARCHAR(50) NOT NULL", my: "VARCHAR(50) NOT NULL", ora: "VARCHAR2(50) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "channel", pg: "VARCHAR(50)", my: "VARCHAR(50)", ora: "VARCHAR2(50)", sq: "TEXT" },
      { name: "signup_date", pg: "DATE NOT NULL", my: "DATE NOT NULL", ora: "DATE NOT NULL", sq: "TEXT NOT NULL" },
    ],
    dateCols: new Set(["signup_date"]),
    rows: [
      [101, "Ava Chen", "ava.chen@gmail.com", "Austin", "TX", "organic", "2024-01-05"],
      [102, "Liam Brooks", "LIAM.BROOKS@YAHOO.COM", "Seattle", "WA", "paid_search", "2024-01-09"],
      [104, "Maya Lin", "maya.lin@gmail.com", "San Jose", "CA", "organic", "2024-01-12"],
      [105, "Noah Diaz", "noah@company.io", "New York", "NY", "referral", "2024-02-14"],
      [108, "Priya Nair", "priya.nair@gmail.com", "San Diego", " ca ", "organic", "2024-02-20"],
      [112, "Ethan Cole", "ethan.cole@yahoo.com", "Chicago", "IL", null, "2024-03-01"],
      [115, "Sofia Rossi", "sofia@company.io", "Boston", "MA", "paid_search", "2024-03-10"],
      [118, "Omar Patel", "omar.patel@gmail.com", "Los Angeles", "CA", "referral", "2024-03-04"],
      [120, "Hana Sato", "hana.sato@gmail.com", "Denver", "CO", "organic", "2024-04-02"],
      [121, "Lucas Meyer", "lucas@outlook.com", "Miami", "FL", null, "2024-04-15"],
    ],
  },
  {
    name: "products",
    comment: "ShopNova product catalogue (includes tied prices and unpurchased dead stock for NOT EXISTS lessons).",
    columns: [
      { name: "product_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "product_name", pg: "VARCHAR(120) NOT NULL", my: "VARCHAR(120) NOT NULL", ora: "VARCHAR2(120) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "category", pg: "VARCHAR(60) NOT NULL", my: "VARCHAR(60) NOT NULL", ora: "VARCHAR2(60) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "list_price", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
    ],
    rows: [
      [1, "Pro Laptop 14", "Electronics", 1299.0],
      [2, "Noise-Cancel Headphones", "Electronics", 249.0],
      [3, "4K USB-C Monitor", "Electronics", 499.0],
      [4, "Mechanical Keyboard", "Electronics", 149.0],
      [5, "Wireless Dock", "Electronics", 149.0],
      [6, "Ergonomic Desk Chair", "Home", 380.0],
      [7, "Standing Desk Converter", "Home", 220.0],
      [8, "LED Task Lamp", "Home", 75.0],
      [9, "Bamboo Monitor Stand", "Home", 75.0],
      [10, "Hardcover Notebook Set", "Office", 24.0],
      [11, "Desk Mat XL", "Office", 32.0],
      [12, "Archival Pen Pack", "Office", 18.0],
    ],
  },
  {
    name: "orders",
    comment: "ShopNova customer orders (includes dirty status text, sentinel 'NONE' discounts, an invalid ship_date < order_date, consecutive order dates, and an orphan order 5018).",
    columns: [
      { name: "order_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "customer_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "order_date", pg: "DATE NOT NULL", my: "DATE NOT NULL", ora: "DATE NOT NULL", sq: "TEXT NOT NULL" },
      { name: "ship_date", pg: "DATE", my: "DATE", ora: "DATE", sq: "TEXT" },
      { name: "status", pg: "VARCHAR(30) NOT NULL", my: "VARCHAR(30) NOT NULL", ora: "VARCHAR2(30) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "discount_code", pg: "VARCHAR(30)", my: "VARCHAR(30)", ora: "VARCHAR2(30)", sq: "TEXT" },
      { name: "order_total", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
    ],
    dateCols: new Set(["order_date", "ship_date"]),
    rows: [
      [5001, 101, "2024-12-03", "2024-12-05", "shipped", null, 1299.0],
      [5002, 102, "2024-12-11", "2024-12-13", "shipped", "WELCOME10", 249.0],
      [5003, 104, "2024-12-18", "2024-12-20", "delivered", "NONE", 380.0],
      [5004, 101, "2025-01-04", "2025-01-06", "shipped", null, 499.0],
      [5005, 104, "2025-01-10", "2025-01-12", "shipped", "SPRING15", 149.0],
      [5006, 104, "2025-01-11", "2025-01-13", "delivered", null, 75.0],
      [5007, 104, "2025-01-12", "2025-01-14", "shipped", null, 220.0],
      [5008, 105, "2025-01-15", "2025-01-18", " delivered", "NONE", 648.0],
      [5009, 118, "2025-01-22", null, "cancelled", null, 149.0],
      [5010, 102, "2025-01-29", "2025-02-01", "shipped", "WELCOME10", 523.0],
      [5011, 108, "2025-02-03", "2025-02-06", "shipped", null, 294.0],
      [5012, 115, "2025-02-10", "2025-02-08", "shipped", null, 48.0],
      [5013, 101, "2025-02-14", "2025-02-16", "delivered", "SPRING15", 380.0],
      [5014, 118, "2025-02-20", "2025-02-22", "shipped", null, 799.0],
      [5015, 112, "2025-03-02", null, "refunded", null, 249.0],
      [5016, 105, "2025-03-08", "2025-03-10", "shipped", "NONE", 181.0],
      [5017, 104, "2025-03-15", "2025-03-17", "shipped", null, 149.0],
      [5018, 118, "2025-03-29", null, "pending", null, 99.0],
    ],
  },
  {
    name: "order_items",
    comment: "Line items for ShopNova orders. Kept without strict FK on order_id so row 9025 demonstrates item-without-order orphan detection.",
    columns: [
      { name: "order_item_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "order_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "product_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "quantity", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "line_total", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
    ],
    rows: [
      [9001, 5001, 1, 1, 1299.0],
      [9002, 5002, 2, 1, 249.0],
      [9003, 5003, 6, 1, 380.0],
      [9004, 5004, 3, 1, 499.0],
      [9005, 5005, 4, 1, 149.0],
      [9006, 5006, 8, 1, 75.0],
      [9007, 5007, 7, 1, 220.0],
      [9008, 5008, 3, 1, 499.0],
      [9009, 5008, 5, 1, 149.0],
      [9010, 5009, 4, 1, 149.0],
      [9011, 5010, 3, 1, 499.0],
      [9012, 5010, 10, 1, 24.0],
      [9013, 5011, 2, 1, 249.0],
      [9014, 5011, 9, 1, 45.0],
      [9015, 5012, 10, 2, 48.0],
      [9016, 5013, 6, 1, 380.0],
      [9017, 5014, 3, 1, 499.0],
      [9018, 5014, 2, 1, 249.0],
      [9019, 5014, 11, 1, 51.0],
      [9020, 5015, 2, 1, 249.0],
      [9021, 5016, 5, 1, 149.0],
      [9022, 5016, 11, 1, 32.0],
      [9023, 5017, 5, 1, 149.0],
      [9025, 9999, 8, 1, 75.0],
    ],
  },
  {
    name: "returns",
    comment: "Refunds and returns tied to order_id and order_item_id/product_id for fan-out-safe reconciliation.",
    columns: [
      { name: "return_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "order_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "product_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "return_date", pg: "DATE NOT NULL", my: "DATE NOT NULL", ora: "DATE NOT NULL", sq: "TEXT NOT NULL" },
      { name: "refund_amount", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
      { name: "reason", pg: "VARCHAR(80) NOT NULL", my: "VARCHAR(80) NOT NULL", ora: "VARCHAR2(80) NOT NULL", sq: "TEXT NOT NULL" },
    ],
    dateCols: new Set(["return_date"]),
    rows: [
      [801, 5009, 4, "2025-01-25", 149.0, "Cancelled before shipment"],
      [802, 5014, 2, "2025-02-27", 249.0, "Defective earcup"],
      [803, 5015, 2, "2025-03-06", 249.0, "Changed mind"],
    ],
  },
  {
    name: "daily_summary",
    comment: "Daily operational rollups (includes a 0-order day to test NULLIF safe division).",
    columns: [
      { name: "summary_date", pg: "DATE PRIMARY KEY", my: "DATE PRIMARY KEY", ora: "DATE PRIMARY KEY", sq: "TEXT PRIMARY KEY" },
      { name: "total_orders", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "shipped_orders", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
    ],
    dateCols: new Set(["summary_date"]),
    rows: [
      ["2025-01-10", 40, 36],
      ["2025-01-11", 25, 20],
      ["2025-01-12", 0, 0],
      ["2025-01-13", 30, 27],
    ],
  },
  {
    name: "daily_orders",
    comment: "Daily order volume series for 7-day moving-average window lessons.",
    columns: [
      { name: "day", pg: "DATE PRIMARY KEY", my: "DATE PRIMARY KEY", ora: "DATE PRIMARY KEY", sq: "TEXT PRIMARY KEY" },
      { name: "daily_orders", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "revenue", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
    ],
    dateCols: new Set(["day"]),
    rows: [
      ["2025-01-01", 10, 1200.0],
      ["2025-01-02", 14, 1680.0],
      ["2025-01-03", 12, 1440.0],
      ["2025-01-04", 18, 2160.0],
      ["2025-01-05", 16, 1920.0],
      ["2025-01-06", 20, 2400.0],
      ["2025-01-07", 22, 2640.0],
      ["2025-01-08", 17, 2040.0],
    ],
  },
  {
    name: "employees",
    comment: "PeopleOps organisation hierarchy (CEO -> Directors -> Managers -> Analysts).",
    columns: [
      { name: "employee_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "name", pg: "VARCHAR(100) NOT NULL", my: "VARCHAR(100) NOT NULL", ora: "VARCHAR2(100) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "department", pg: "VARCHAR(60) NOT NULL", my: "VARCHAR(60) NOT NULL", ora: "VARCHAR2(60) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "manager_id", pg: "INT", my: "INT", ora: "NUMBER", sq: "INTEGER" },
      { name: "salary", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
    ],
    rows: [
      [1, "Elena Vance", "Executive", null, 210000.0],
      [2, "Marcus Reed", "Analytics", 1, 155000.0],
      [3, "Priya Kapoor", "Engineering", 1, 162000.0],
      [4, "Devon Cho", "Analytics", 2, 118000.0],
      [5, "Nadia Silva", "Analytics", 4, 92000.0],
      [6, "Samir Shah", "Analytics", 4, 96000.0],
      [7, "Tessa Holt", "Engineering", 3, 128000.0],
    ],
  },
  {
    name: "reps",
    comment: "Sales representative reporting structure for self-join lessons.",
    columns: [
      { name: "rep_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "rep_name", pg: "VARCHAR(100) NOT NULL", my: "VARCHAR(100) NOT NULL", ora: "VARCHAR2(100) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "manager_id", pg: "INT", my: "INT", ora: "NUMBER", sq: "INTEGER" },
      { name: "region", pg: "VARCHAR(40) NOT NULL", my: "VARCHAR(40) NOT NULL", ora: "VARCHAR2(40) NOT NULL", sq: "TEXT NOT NULL" },
    ],
    rows: [
      [10, "Rachel Kim", null, "West"],
      [11, "Carlos Vega", 10, "West"],
      [12, "Hannah Abbott", 10, "East"],
      [13, "Owen Wright", 11, "West"],
    ],
  },
  {
    name: "lead_stages",
    comment: "LeadForge B2B pipeline stages for funnel projects and lessons.",
    columns: [
      { name: "lead_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "channel", pg: "VARCHAR(50) NOT NULL", my: "VARCHAR(50) NOT NULL", ora: "VARCHAR2(50) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "stage", pg: "VARCHAR(30) NOT NULL", my: "VARCHAR(30) NOT NULL", ora: "VARCHAR2(30) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "deal_value", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
    ],
    rows: [
      [201, "organic", "won", 12000.0],
      [202, "organic", "opportunity", 8500.0],
      [203, "organic", "lead", 4000.0],
      [204, "paid_search", "won", 15000.0],
      [205, "paid_search", "lead", 3000.0],
      [206, "paid_search", "lead", 2500.0],
      [207, "referral", "won", 18000.0],
      [208, "referral", "opportunity", 9000.0],
      [209, "outbound", "opportunity", 7000.0],
      [210, "outbound", "lead", 3500.0],
    ],
  },
  {
    name: "web_sessions",
    comment: "AdPulse marketing attribution sessions by acquisition channel.",
    columns: [
      { name: "session_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "user_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "channel", pg: "VARCHAR(50) NOT NULL", my: "VARCHAR(50) NOT NULL", ora: "VARCHAR2(50) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "signed_up", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER(1) NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "subscribed", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER(1) NOT NULL", sq: "INTEGER NOT NULL" },
    ],
    rows: [
      [301, 1, "organic", 1, 1],
      [302, 2, "organic", 1, 0],
      [303, 3, "organic", 0, 0],
      [304, 4, "paid_search", 1, 1],
      [305, 5, "paid_search", 1, 0],
      [306, 6, "paid_search", 1, 0],
      [307, 7, "paid_search", 0, 0],
      [308, 8, "referral", 1, 1],
      [309, 9, "referral", 1, 1],
      [310, 10, "social", 1, 0],
      [311, 11, "social", 0, 0],
    ],
  },
  {
    name: "web_events",
    comment: "AdPulse clickstream timestamps for 30-minute sessionisation.",
    columns: [
      { name: "event_id", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "user_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "event_time", pg: "TIMESTAMP NOT NULL", my: "DATETIME NOT NULL", ora: "TIMESTAMP NOT NULL", sq: "TEXT NOT NULL" },
      { name: "event_name", pg: "VARCHAR(60) NOT NULL", my: "VARCHAR(60) NOT NULL", ora: "VARCHAR2(60) NOT NULL", sq: "TEXT NOT NULL" },
    ],
    tsCols: new Set(["event_time"]),
    rows: [
      [401, 1, "2025-02-01 09:00:00", "page_view"],
      [402, 1, "2025-02-01 09:12:00", "product_view"],
      [403, 1, "2025-02-01 10:05:00", "add_to_cart"],
      [404, 1, "2025-02-01 10:15:00", "checkout"],
      [405, 2, "2025-02-01 14:00:00", "page_view"],
      [406, 2, "2025-02-01 14:45:00", "signup"],
    ],
  },
  {
    name: "transactions",
    comment: "TrustBank ledger (includes duplicate txn_id webhook retries and an account overdraft).",
    columns: [
      { name: "event_seq", pg: "INT PRIMARY KEY", my: "INT PRIMARY KEY", ora: "NUMBER PRIMARY KEY", sq: "INTEGER PRIMARY KEY" },
      { name: "txn_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "account_id", pg: "INT NOT NULL", my: "INT NOT NULL", ora: "NUMBER NOT NULL", sq: "INTEGER NOT NULL" },
      { name: "txn_date", pg: "DATE NOT NULL", my: "DATE NOT NULL", ora: "DATE NOT NULL", sq: "TEXT NOT NULL" },
      { name: "txn_type", pg: "VARCHAR(20) NOT NULL", my: "VARCHAR(20) NOT NULL", ora: "VARCHAR2(20) NOT NULL", sq: "TEXT NOT NULL" },
      { name: "amount", pg: "NUMERIC(10,2) NOT NULL", my: "DECIMAL(10,2) NOT NULL", ora: "NUMBER(10,2) NOT NULL", sq: "REAL NOT NULL" },
      { name: "updated_at", pg: "TIMESTAMP NOT NULL", my: "DATETIME NOT NULL", ora: "TIMESTAMP NOT NULL", sq: "TEXT NOT NULL" },
    ],
    dateCols: new Set(["txn_date"]),
    tsCols: new Set(["updated_at"]),
    rows: [
      [1, 7001, 10, "2025-02-01", "credit", 500.0, "2025-02-01 09:00:00"],
      [2, 7002, 10, "2025-02-03", "debit", 200.0, "2025-02-03 10:00:00"],
      [3, 7002, 10, "2025-02-03", "debit", 200.0, "2025-02-03 10:00:05"],
      [4, 7003, 10, "2025-02-05", "debit", 450.0, "2025-02-05 11:00:00"],
      [5, 7004, 10, "2025-02-08", "credit", 300.0, "2025-02-08 12:00:00"],
      [6, 7005, 20, "2025-02-02", "credit", 1000.0, "2025-02-02 08:30:00"],
      [7, 7006, 20, "2025-02-06", "debit", 250.0, "2025-02-06 15:20:00"],
    ],
  },
];

function literal(val, colName, table, dialect) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number") return Number.isInteger(val) ? String(val) : val.toFixed(2);
  const esc = String(val).replace(/'/g, "''");
  if (table.dateCols?.has(colName)) {
    if (dialect === "pg" || dialect === "ora") return `DATE '${esc}'`;
    return `'${esc}'`;
  }
  if (table.tsCols?.has(colName)) {
    if (dialect === "pg") return `TIMESTAMP '${esc}'`;
    if (dialect === "ora") return `TO_TIMESTAMP('${esc}', 'YYYY-MM-DD HH24:MI:SS')`;
    return `'${esc}'`;
  }
  return `'${esc}'`;
}

export function renderDatasetSql(dialect) {
  const names = { pg: "PostgreSQL 16+", mysql: "MySQL 8.0+", ora: "Oracle 19c/23ai", sq: "SQLite 3.39+" };
  const colKey = dialect === "mysql" ? "my" : dialect === "oracle" ? "ora" : dialect === "sqlite" ? "sq" : "pg";
  const litKey = dialect === "mysql" ? "my" : dialect === "oracle" ? "ora" : dialect === "sqlite" ? "sq" : "pg";

  const out = [
    `-- Learn With Palla · SQL for Data Analysts (${names[litKey] || dialect})`,
    `-- Sample datasets: ShopNova, PeopleOps, LeadForge, AdPulse, TrustBank`,
    ``,
  ];

  // Drop in reverse order when re-running in dev
  if (dialect === "oracle") {
    out.push("-- Run each CREATE TABLE and INSERT block in SQLcl, SQL*Plus, or SQL Developer.");
    out.push("");
  } else {
    for (const t of [...TABLES].reverse()) {
      out.push(`DROP TABLE IF EXISTS ${t.name};`);
    }
    out.push("");
  }

  for (const t of TABLES) {
    out.push(`-- ${t.comment}`);
    const defs = t.columns.map((c) => `  ${c.name} ${c[colKey]}`);
    out.push(`CREATE TABLE ${t.name} (\n${defs.join(",\n")}\n);`);
    const cols = t.columns.map((c) => c.name).join(", ");
    for (const row of t.rows) {
      const vals = row.map((v, i) => literal(v, t.columns[i].name, t, litKey)).join(", ");
      out.push(`INSERT INTO ${t.name} (${cols}) VALUES (${vals});`);
    }
    out.push("");
  }

  return out.join("\n");
}
