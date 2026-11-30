import { makeSqlPage, part, p, h3, ul, note, sql, sh, sqlTabs, osTabs, ex } from "./_kit.js";

export default makeSqlPage({
  id: "setup",
  number: 0,
  module: 0,
  kind: "setup",
  eyebrow: "Start here · Setup",
  title: "Set up PostgreSQL, MySQL, or Oracle and load the datasets",
  subtitle: "Install one database on your computer, create the ShopNova schema, and run your first query.",
  minutes: 15,
  introduction: "You only need one SQL database to follow this course—PostgreSQL 16+, MySQL 8.0+, or Oracle 19c/23ai. Every lesson shows standard SQL where it is identical, and separate dialect tabs whenever syntax differs.",
  objectives: [
    "Connect to PostgreSQL, MySQL, or Oracle from a terminal or GUI client",
    "Create the ShopNova practice tables (customers, products, orders, order_items)",
    "Run your first SELECT query and verify row counts",
  ],
  sections: [
    part("install", "Install", "1. Choose and install your database", [
      p("Pick whichever database matches your work or target role. PostgreSQL is the default for most analytics teams; MySQL and Oracle are widely used in product and enterprise environments."),
      h3("Install on your operating system"),
      osTabs(
        [
          p("On Windows, install via winget or the official installers:"),
          sh(
`# PostgreSQL
winget install PostgreSQL.PostgreSQL.16

# MySQL
winget install Oracle.MySQL

# Oracle Database Free (Docker)
docker run -d --name oracle-free -p 1521:1521 -e ORACLE_PWD=YourPassword123 container-registry.oracle.com/database/free:latest`,
            { verify: false, reason: "OS package manager / Docker install" },
          ),
        ],
        [
          p("On macOS, install via Homebrew (or Docker for Oracle):"),
          sh(
`# PostgreSQL
brew install postgresql@16 && brew services start postgresql@16

# MySQL
brew install mysql && brew services start mysql

# Oracle Database Free (Docker)
docker run -d --name oracle-free -p 1521:1521 -e ORACLE_PWD=YourPassword123 container-registry.oracle.com/database/free:latest`,
            { verify: false, reason: "Homebrew / Docker install" },
          ),
        ],
        [
          p("On Linux (Ubuntu/Debian), install via apt (or Docker for Oracle):"),
          sh(
`# PostgreSQL
sudo apt update && sudo apt install -y postgresql postgresql-contrib

# MySQL
sudo apt update && sudo apt install -y mysql-server

# Oracle Database Free (Docker)
docker run -d --name oracle-free -p 1521:1521 -e ORACLE_PWD=YourPassword123 container-registry.oracle.com/database/free:latest`,
            { verify: false, reason: "apt / Docker install" },
          ),
        ],
      ),
      h3("Connect to your database"),
      sqlTabs(
        [
          p("Install PostgreSQL 16+ from postgresql.org or with a package manager, then open psql:"),
          sh("psql -U postgres -d postgres", { verify: false, reason: "Interactive database shell" }),
        ],
        [
          p("Install MySQL 8.0+ from dev.mysql.com or with a package manager, then open the mysql client:"),
          sh("mysql -u root -p", { verify: false, reason: "Interactive database shell" }),
        ],
        [
          p("Use Oracle Database Free (23ai) or Oracle XE (21c/19c), then connect with SQL*Plus or SQLcl:"),
          sh("sqlplus system/your_password@localhost:1521/FREEPDB1", { verify: false, reason: "Interactive database shell" }),
        ],
      ),
    ]),
    part("schema", "Schema", "2. Create the ShopNova practice tables", [
      p("Run the setup script for your database to create the core tables used across Module 1."),
      sqlTabs(
        [
          sql(
`CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  state VARCHAR(50) NOT NULL,
  channel VARCHAR(50),
  signup_date DATE NOT NULL
);

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  list_price NUMERIC(10,2) NOT NULL
);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers(customer_id),
  order_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL,
  discount_code VARCHAR(30),
  order_total NUMERIC(10,2) NOT NULL
);`,
            { filename: "shopnova_postgres.sql" },
          ),
        ],
        [
          sql(
`CREATE TABLE customers (
  customer_id INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  state VARCHAR(50) NOT NULL,
  channel VARCHAR(50),
  signup_date DATE NOT NULL
);

CREATE TABLE products (
  product_id INT PRIMARY KEY,
  product_name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  list_price DECIMAL(10,2) NOT NULL
);

CREATE TABLE orders (
  order_id INT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(30) NOT NULL,
  discount_code VARCHAR(30),
  order_total DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);`,
            { filename: "shopnova_mysql.sql" },
          ),
        ],
        [
          sql(
`CREATE TABLE customers (
  customer_id NUMBER PRIMARY KEY,
  name VARCHAR2(100) NOT NULL,
  email VARCHAR2(150) NOT NULL,
  state VARCHAR2(50) NOT NULL,
  channel VARCHAR2(50),
  signup_date DATE NOT NULL
);

CREATE TABLE products (
  product_id NUMBER PRIMARY KEY,
  product_name VARCHAR2(120) NOT NULL,
  category VARCHAR2(60) NOT NULL,
  list_price NUMBER(10,2) NOT NULL
);

CREATE TABLE orders (
  order_id NUMBER PRIMARY KEY,
  customer_id NUMBER NOT NULL REFERENCES customers(customer_id),
  order_date DATE NOT NULL,
  status VARCHAR2(30) NOT NULL,
  discount_code VARCHAR2(30),
  order_total NUMBER(10,2) NOT NULL
);`,
            { filename: "shopnova_oracle.sql" },
          ),
        ],
      ),
      note("Tip", "Notice the small data-type differences already: PostgreSQL uses NUMERIC, MySQL uses DECIMAL, and Oracle uses NUMBER and VARCHAR2."),
    ]),
    part("verify", "Verify", "3. Run your first query", [
      p("Insert a few sample rows and run a quick check to confirm your database is ready."),
      ex(
        "setup-first-query",
        "build",
        "Verify your connection",
        "Write a query that returns the current count of rows in the customers table.",
        "SELECT ___ FROM customers;",
        "0",
        ["Use COUNT(*) to count all rows in a table."],
        "SELECT COUNT(*) AS customer_count FROM customers;",
        "COUNT(*) counts every row in the table, returning 0 right after table creation.",
      ),
    ]),
  ],
  takeaways: [
    "You only need one database (PostgreSQL, MySQL, or Oracle) to complete the course.",
    "Standard SQL is shared across all three; dialect tabs highlight where types or syntax differ.",
  ],
  next: { id: "m01-overview", label: "Module 1: First Queries and Filtering", connection: "Start Module 1 to write your first analytical queries." },
});
