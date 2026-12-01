import { makeSqlPage, part, p, h3, ul, ol, t, note, warn, sql, sh, code, table, under, pack, sqlTabs, osTabs, ex } from "./_kit.js";

export default makeSqlPage({
  id: "setup",
  number: 0,
  module: 0,
  kind: "setup",
  eyebrow: "Start here · Setup",
  title: "Set up PostgreSQL, MySQL, or Oracle and load the datasets",
  subtitle: "Install one SQL database on your computer, load the ShopNova & analytics practice tables, and run your first query.",
  minutes: 15,
  introduction:
    "Every lesson in this course ends with hands-on SQL queries you run against realistic business tables. You only need one database on your own computer—PostgreSQL 16+, MySQL 8.0+, or Oracle 19c/23ai—plus our downloadable dataset pack.",
  objectives: [
    "Install PostgreSQL, MySQL, or Oracle Database Free on Windows, macOS, or Linux",
    "Download the SQL practice datasets pack and seed all 13 course tables",
    "Connect with psql, mysql, SQLcl, or a GUI client like DBeaver",
    "Run your first verification query and confirm exact row counts",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Why you practise in a real database",
      [
        p(
          "SQL dialects share 90% of their core grammar, yet real analyst work lives in the remaining 10%: date truncation, string splitting, row limiting, NULL behaviour, and query plans. Nothing runs inside this website—you write and execute real queries in PostgreSQL, MySQL, or Oracle just as you will at work.",
        ),
        ul([
          t("Which database should I pick?", "PostgreSQL 16+ is the closest match to modern analytics warehouses (Redshift, DuckDB, Snowflake patterns). MySQL 8.0+ and Oracle 19c/23ai are equally supported in every lesson via dialect tabs."),
          t("What does it cost?", "Nothing. PostgreSQL, MySQL Community Edition, Oracle Database Free, and DBeaver are all free."),
          t("What do the datasets include?", "ShopNova (e-commerce), PeopleOps (org chart), LeadForge (B2B funnel), AdPulse (sessions & clickstream), and TrustBank (ledger retries & overdrafts)—dirty strings, NULLs, ties, and orphans included on purpose."),
        ]),
      ],
      2,
    ),
    part(
      "install",
      "Install",
      "1. Install your database",
      [
        p("Pick your operating system below to install PostgreSQL, MySQL, or Oracle Database Free (via container)."),
        osTabs(
          [
            p("On Windows, install via winget in PowerShell or Terminal:"),
            sh(
              `# PostgreSQL 16\nwinget install PostgreSQL.PostgreSQL.16\n\n# MySQL 8.0+\nwinget install Oracle.MySQL\n\n# Oracle Database Free (Docker Desktop)\ndocker run -d --name oracle-free -p 1521:1521 -e ORACLE_PWD=YourPassword123 container-registry.oracle.com/database/free:latest`,
              { verify: false, reason: "Windows package manager / Docker install" },
            ),
          ],
          [
            p("On macOS, install via Homebrew (or Docker Desktop for Oracle):"),
            sh(
              `# PostgreSQL 16\nbrew install postgresql@16 && brew services start postgresql@16\n\n# MySQL 8.0+\nbrew install mysql && brew services start mysql\n\n# Oracle Database Free (Docker)\ndocker run -d --name oracle-free -p 1521:1521 -e ORACLE_PWD=YourPassword123 container-registry.oracle.com/database/free:latest`,
              { verify: false, reason: "macOS Homebrew / Docker install" },
            ),
          ],
          [
            p("On Linux (Ubuntu/Debian), install via apt (or Docker for Oracle):"),
            sh(
              `# PostgreSQL\nsudo apt update && sudo apt install -y postgresql postgresql-contrib\n\n# MySQL\nsudo apt update && sudo apt install -y mysql-server\n\n# Oracle Database Free (Docker)\ndocker run -d --name oracle-free -p 1521:1521 -e ORACLE_PWD=YourPassword123 container-registry.oracle.com/database/free:latest`,
              { verify: false, reason: "Linux apt / Docker install" },
            ),
          ],
        ),
        h3("Connect in your terminal"),
        sqlTabs(
          [
            p("Open a database named shopnova (create it once with createdb shopnova if needed):"),
            sh("psql -U postgres -d shopnova", { verify: false, reason: "Interactive PostgreSQL shell" }),
          ],
          [
            p("Open the MySQL client and create a database for the course:"),
            sh("mysql -u root -p -e \"CREATE DATABASE IF NOT EXISTS shopnova;\" && mysql -u root -p shopnova", { verify: false, reason: "Interactive MySQL shell" }),
          ],
          [
            p("Connect to Oracle Database Free using SQLcl or SQL*Plus:"),
            sh("sqlplus system/YourPassword123@localhost:1521/FREEPDB1", { verify: false, reason: "Interactive Oracle shell" }),
          ],
        ),
      ],
      4,
    ),
    part(
      "datasets",
      "Load datasets",
      "2. Download and seed the sample datasets",
      [
        p("Download the SQL practice pack below. Unzip it into a folder such as sql-practice—you will find ready-to-run setup scripts for PostgreSQL, MySQL, Oracle, and SQLite."),
        pack(
          "datasets",
          "SQL practice datasets (13 tables, 4 dialects)",
          "Includes postgresql_setup.sql, mysql_setup.sql, oracle_setup.sql, sqlite_setup.sql, and README.txt for ShopNova, PeopleOps, LeadForge, AdPulse, and TrustBank.",
        ),
        table(
          ["Tables", "Used in"],
          ["ShopNova", "customers, products, orders, order_items, returns, daily_summary, daily_orders", "Modules 1–12 & Projects 1–7, 9–10, 13–15"],
          ["PeopleOps", "employees, reps", "Self-joins, recursive CTEs & Project 8"],
          ["LeadForge", "lead_stages", "Conversion funnels & Project 11"],
          ["AdPulse", "web_sessions, web_events", "Channel funnels, sessionisation & Project 12"],
          ["TrustBank", "transactions", "Deduplication & running overdrafts (Module 11)"],
        ),
        p("Run the script matching your database from inside your unzipped sql-practice-datasets folder:"),
        sqlTabs(
          [
            sh("psql -U postgres -d shopnova -f postgresql_setup.sql", { verify: false, reason: "Loads tables into local PostgreSQL" }),
            p("Or open ShopNova in psql with \\i postgresql_setup.sql. Below is the core customers DDL snippet for reference:"),
            sql(
              `CREATE TABLE customers (\n  customer_id INT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(150) NOT NULL,\n  city VARCHAR(60) NOT NULL,\n  state VARCHAR(50) NOT NULL,\n  channel VARCHAR(50),\n  signup_date DATE NOT NULL\n);`,
              { filename: "postgresql_setup.sql (excerpt)" },
            ),
          ],
          [
            sh("mysql -u root -p shopnova < mysql_setup.sql", { verify: false, reason: "Loads tables into local MySQL" }),
            p("MySQL uses DECIMAL for exact currency and DATETIME for timestamps:"),
            sql(
              `CREATE TABLE customers (\n  customer_id INT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(150) NOT NULL,\n  city VARCHAR(60) NOT NULL,\n  state VARCHAR(50) NOT NULL,\n  channel VARCHAR(50),\n  signup_date DATE NOT NULL\n);`,
              { filename: "mysql_setup.sql (excerpt)" },
            ),
          ],
          [
            sh("sqlplus system/YourPassword123@localhost:1521/FREEPDB1 @oracle_setup.sql", { verify: false, reason: "Loads tables into local Oracle" }),
            p("Oracle uses NUMBER and VARCHAR2 for strings and numeric types:"),
            sql(
              `CREATE TABLE customers (\n  customer_id NUMBER PRIMARY KEY,\n  name VARCHAR2(100) NOT NULL,\n  email VARCHAR2(150) NOT NULL,\n  city VARCHAR2(60) NOT NULL,\n  state VARCHAR2(50) NOT NULL,\n  channel VARCHAR2(50),\n  signup_date DATE NOT NULL\n);`,
              { filename: "oracle_setup.sql (excerpt)" },
            ),
          ],
        ),
        note("Tip", "Already have SQLite? You can also run sqlite3 shopnova.db < sqlite_setup.sql for lightweight local practice."),
        under("Why analytics tables keep intentional 'flaws'", [
          p("Clean toy databases hide real bugs. In postgresql_setup.sql, Priya Nair's state is stored as ' ca ', Liam Brooks's email is uppercase, order 5012 has ship_date earlier than order_date, order 5018 has no order_items, and order_item 9025 points to missing order 9999 so your anti-join and FULL JOIN queries find real discrepancies."),
        ]),
      ],
      4,
    ),
    part(
      "clients",
      "SQL client",
      "3. Pick a query editor",
      [
        p("You can run every query directly inside psql, mysql, or SQLcl, or install a graphical editor:"),
        ul([
          t("DBeaver Community (Free)", "Connects to PostgreSQL, MySQL, Oracle, and SQLite with table previews and autocomplete."),
          t("pgAdmin / MySQL Workbench / SQL Developer", "Official GUI tools built for each engine."),
          t("VS Code + SQLTools / Database Client", "Write .sql files in a folder and execute highlighted statements side by side."),
        ]),
      ],
      2,
    ),
    part(
      "verify",
      "Verify",
      "4. Verify row counts and run your first exercises",
      [
        p("Run this sanity check across the core tables after loading the dataset pack:"),
        sql(
          `SELECT 'customers' AS table_name, COUNT(*) AS rows FROM customers\nUNION ALL\nSELECT 'products', COUNT(*) FROM products\nUNION ALL\nSELECT 'orders', COUNT(*) FROM orders\nUNION ALL\nSELECT 'order_items', COUNT(*) FROM order_items\nUNION ALL\nSELECT 'returns', COUNT(*) FROM returns;`,
          {
            output:
              `table_name  | rows\n------------+-----\ncustomers   |   10\nproducts    |   12\norders      |   18\norder_items |   24\nreturns     |    3`,
          },
        ),
        ex(
          "setup-first-query",
          "build",
          "Verify your customers table",
          "Write a query returning the total row count of customers aliased as customer_count.",
          "SELECT ___ FROM customers;",
          "customer_count\n--------------\n            10",
          ["Use COUNT(*) to count all rows in customers."],
          "SELECT COUNT(*) AS customer_count FROM customers;",
          "COUNT(*) counts every row in customers, confirming all 10 sample customers loaded.",
        ),
        ex(
          "setup-verify-orders",
          "predict",
          "Predict total shipped orders",
          "How many rows in orders have status = 'shipped'?",
          "SELECT COUNT(*) AS shipped_count\nFROM orders\nWHERE status = 'shipped';",
          "shipped_count\n-------------\n           11",
          ["Run the query on your seeded orders table and inspect status values."],
          "SELECT COUNT(*) AS shipped_count\nFROM orders\nWHERE status = 'shipped';",
          "There are 11 rows with exact status = 'shipped' (one more row has leading whitespace ' delivered').",
        ),
        ex(
          "setup-fix-alias",
          "fix",
          "Fix an invalid Oracle table alias",
          "In PostgreSQL and MySQL, AS is optional for table aliases, but in Oracle, AS before a table alias throws ORA-00933. Fix this query so it works in all three dialects.",
          "SELECT o.order_id, o.order_total\nFROM orders AS o\nWHERE o.order_total >= 1000;",
          "order_id | order_total\n---------+------------\n    5001 |        1299",
          ["Remove the AS keyword between orders and o."],
          "SELECT o.order_id, o.order_total\nFROM orders o\nWHERE o.order_total >= 1000;",
          "Omitting AS on table aliases makes joins portable across PostgreSQL, MySQL, and Oracle (keep AS for column aliases).",
        ),
      ],
      3,
    ),
    part(
      "trouble",
      "Troubleshooting",
      "Common setup problems",
      [
        ol([
          t("psql or mysql: command not found", "Add the database bin folder to PATH or reopen your terminal after installing."),
          t("Oracle port 1521 connection refused", "Wait 30–60 seconds after starting the Docker container for Oracle PDB initialization to finish, then retry."),
          t("ORA-00933 or syntax error on DATE literal", "Check that you selected the tab matching your database whenever DATE 'YYYY-MM-DD' or row-limiting syntax differs."),
        ]),
        warn("Keep AS for columns, drop AS for tables", "PostgreSQL and MySQL allow FROM orders AS o, but Oracle rejects AS before table aliases. Throughout this course we write FROM orders o everywhere."),
      ],
      1,
    ),
  ],
  takeaways: [
    "You only need one SQL engine (PostgreSQL, MySQL, or Oracle) and our datasets.zip pack.",
    "Standard SQL sits outside tabs; dialect tabs show exact PostgreSQL, MySQL, and Oracle syntax.",
    "Always verify row counts right after loading sample tables.",
  ],
  next: { id: "m01-select-where-order", connection: "Start Lesson 1 to filter and sort your first mailing list from ShopNova customers." },
  references: [
    { title: "PostgreSQL 16 Documentation", author: "PostgreSQL Global Development Group", url: "https://www.postgresql.org/docs/16/", note: "Official SQL reference and psql guide." },
    { title: "MySQL 8.0 Reference Manual", author: "Oracle Corporation", url: "https://dev.mysql.com/doc/refman/8.0/en/", note: "SQL syntax, functions, and mysql CLI guide." },
    { title: "Oracle Database SQL Language Reference", author: "Oracle Corporation", url: "https://docs.oracle.com/en/database/oracle/oracle-database/23/sqlrf/", note: "Oracle SQL grammar and data types." },
  ],
});
