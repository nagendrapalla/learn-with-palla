import { lesson, part, p, sql, sqlTabs, table, under, warn, h3, ex } from "./_kit.js";

export default lesson({
  id: "m02-text-cleaning",
  number: 6,
  module: 2,
  title: "Cleaning text and extracting domains",
  subtitle: "TRIM, UPPER/LOWER normalization, and splitting strings across PostgreSQL, MySQL, and Oracle.",
  minutes: 15,
  introduction:
    "In ShopNova, Priya Nair's state is ' ca ', Liam Brooks's email is all uppercase, and order 5008's status is ' delivered'. Without normalising text before grouping, 'CA' and ' ca ' split into two fake regions and email domains fragment across cases.",
  objectives: [
    "Strip accidental leading/trailing whitespace with TRIM",
    "Standardise case consistently using UPPER and LOWER",
    "Extract substrings around delimiters in PostgreSQL, MySQL, and Oracle",
  ],
  parts: [
    part("trim-case", "TRIM, UPPER & LOWER", "1. Normalising states and statuses", [
      p(
        "Combine UPPER(TRIM(col)) for codes like state, or LOWER(TRIM(col)) for emails and statuses. Notice how cleaning collapses ShopNova's split statuses and states cleanly:",
      ),
      sql(
        `SELECT customer_id,
       state AS raw_state,
       UPPER(TRIM(state)) AS clean_state
FROM customers
WHERE customer_id IN (104, 108, 118)
ORDER BY customer_id;`,
        {
          output: `customer_id | raw_state | clean_state
------------+-----------+------------
        104 | CA        | CA         
        108 |  ca       | CA         
        118 | CA        | CA         `,
        },
      ),
    ]),
    part("extract-domains", "String splitting by dialect", "2. Extracting email domains across dialects", [
      p(
        "While TRIM, UPPER, and LOWER are identical across all three databases, string-splitting functions differ sharply by engine:",
      ),
      table(
        ["Domain extraction expression"],
        ["PostgreSQL", "LOWER(SPLIT_PART(email, '@', 2))"],
        ["MySQL 8.0+", "LOWER(SUBSTRING_INDEX(email, '@', -1))"],
        ["Oracle 19c/23ai", "LOWER(SUBSTR(email, INSTR(email, '@') + 1))"],
      ),
      sqlTabs(
        sql(
          `SELECT customer_id,
       LOWER(SPLIT_PART(email, '@', 2)) AS domain
FROM customers
ORDER BY customer_id
LIMIT 5;`,
          {
            output: `customer_id | domain    
------------+-----------
        101 | gmail.com 
        102 | yahoo.com 
        104 | gmail.com 
        105 | company.io
        108 | gmail.com `,
          },
        ),
        sql(
          `SELECT customer_id,
       LOWER(SUBSTRING_INDEX(email, '@', -1)) AS domain
FROM customers
ORDER BY customer_id
LIMIT 5;`,
        ),
        sql(
          `SELECT customer_id,
       LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain
FROM customers
ORDER BY customer_id
LIMIT 5
/* Oracle 12c+: FETCH FIRST 5 ROWS ONLY */;`,
        ),
      ),
      under("How GROUP BY reacts to dirty strings", [
        p(
          "PostgreSQL and Oracle always treat 'CA' and ' ca ' as two completely separate groups; even case-insensitive MySQL collations still distinguish leading/trailing spaces! Always clean both the SELECT expression and the GROUP BY expression—or clean once inside a CTE.",
        ),
      ]),
    ]),
  ],
  mistakes: [
    h3("Common mistakes at this stage"),
    warn(
      "Using TRIM expecting inner spaces to vanish",
      "TRIM only strips characters at the start and end of a string. Use REPLACE(col, ' ', '') if you ever need to remove spaces inside the string.",
    ),
    warn(
      "Cleaning SELECT but forgetting GROUP BY / WHERE",
      "Writing SELECT UPPER(TRIM(state)), COUNT(*) FROM customers GROUP BY state still creates separate groups for 'CA' and ' ca ' in PostgreSQL/Oracle!",
    ),
    warn(
      "Oracle SUBSTR + INSTR when '@' is missing",
      "In Oracle, INSTR(email, '@') returns 0 when '@' is absent, so INSTR(...) + 1 returns 1 and leaks the whole email—guard with WHERE email LIKE '%@%'.",
    ),
  ],
  exercises: [
    ex(
      "m02-l2-ex1",
      "predict",
      "TRIM behaviour",
      "What does TRIM('  in transit  ') return—does it touch the single space in the middle?",
      "SELECT TRIM('  in transit  ') AS cleaned;",
      `cleaned   
----------
in transit`,
      ["TRIM removes leading and trailing spaces only."],
      "SELECT TRIM('  in transit  ') AS cleaned;",
      "TRIM strips leading and trailing spaces while preserving spaces inside the text.",
    ),
    ex(
      "m02-l2-ex2",
      "fix",
      "Group dirty states cleanly",
      "Currently 'CA' (2 rows) and ' ca ' (1 row) split into two separate rows. Fix the query so all 3 California customers group together as 'CA'.",
      "SELECT state, COUNT(*) AS customer_count\nFROM customers\nGROUP BY state\nHAVING UPPER(TRIM(state)) = 'CA';",
      `clean_state | customer_count
------------+---------------
CA          |              3`,
      ["Wrap state with UPPER(TRIM(state)) in both SELECT and GROUP BY."],
      "SELECT UPPER(TRIM(state)) AS clean_state, COUNT(*) AS customer_count\nFROM customers\nGROUP BY UPPER(TRIM(state))\nHAVING UPPER(TRIM(state)) = 'CA';",
      "Normalising inside both SELECT and GROUP BY merges 'CA' and ' ca ' into a single row with count 3.",
    ),
    ex(
      "m02-l2-ex3",
      "complete",
      "Normalise order status",
      "Complete the query so order 5008 (' delivered') counts under 'delivered', returning distinct clean statuses sorted alphabetically.",
      "SELECT DISTINCT ___(TRIM(status)) AS status_clean\nFROM orders\nORDER BY status_clean;",
      `status_clean
------------
cancelled   
delivered   
pending     
refunded    
shipped     `,
      ["Use LOWER(TRIM(status))."],
      "SELECT DISTINCT LOWER(TRIM(status)) AS status_clean\nFROM orders\nORDER BY status_clean;",
      "LOWER(TRIM(status)) merges ' delivered' (5008) cleanly with 'delivered' (5003, 5006, 5013).",
    ),
    ex(
      "m02-l2-ex4",
      "build",
      "PostgreSQL email domain",
      "Write a PostgreSQL query extracting the lowercase email domain from customers for customer_ids 101–105.",
      "SELECT customer_id, ___ AS domain\nFROM customers\nWHERE customer_id <= 105\nORDER BY customer_id;",
      `customer_id | domain    
------------+-----------
        101 | gmail.com 
        102 | yahoo.com 
        104 | gmail.com 
        105 | company.io`,
      ["Use SPLIT_PART(email, '@', 2) wrapped in LOWER(...)."],
      "SELECT customer_id, LOWER(SPLIT_PART(email, '@', 2)) AS domain\nFROM customers\nWHERE customer_id <= 105\nORDER BY customer_id;",
      "SPLIT_PART(email, '@', 2) grabs everything after '@', and LOWER handles Liam Brooks's uppercase domain.",
    ),
    ex(
      "m02-l2-ex5",
      "build",
      "MySQL email domain",
      "Write the MySQL equivalent using SUBSTRING_INDEX for customer_ids 101–105.",
      "SELECT customer_id, ___ AS domain\nFROM customers\nWHERE customer_id <= 105\nORDER BY customer_id;",
      `customer_id | domain    
------------+-----------
        101 | gmail.com 
        102 | yahoo.com 
        104 | gmail.com 
        105 | company.io`,
      ["Pass -1 to SUBSTRING_INDEX(email, '@', -1) to read from the right."],
      "SELECT customer_id, LOWER(SUBSTRING_INDEX(email, '@', -1)) AS domain\nFROM customers\nWHERE customer_id <= 105\nORDER BY customer_id;",
      "Negative count (-1) tells SUBSTRING_INDEX to take everything after the final delimiter.",
    ),
    ex(
      "m02-l2-ex6",
      "challenge",
      "Oracle email domain",
      "Write the portable/Oracle expression extracting lowercase email domains using SUBSTR and INSTR for customer_ids 101–105.",
      "SELECT customer_id, LOWER(SUBSTR(email, ___)) AS domain\nFROM customers\nWHERE customer_id <= 105\nORDER BY customer_id;",
      `customer_id | domain    
------------+-----------
        101 | gmail.com 
        102 | yahoo.com 
        104 | gmail.com 
        105 | company.io`,
      ["Find '@' position with INSTR(email, '@'), then start one character after (+ 1)."],
      "SELECT customer_id, LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain\nFROM customers\nWHERE customer_id <= 105\nORDER BY customer_id;",
      "SUBSTR(email, INSTR(email, '@') + 1) works natively in Oracle (and SQLite) without needing a split function.",
    ),
  ],
  takeaways: [
    "Apply LOWER(TRIM(...)) or UPPER(TRIM(...)) identically in SELECT, WHERE, and GROUP BY.",
    "Remember dialect string splitters: SPLIT_PART (PostgreSQL), SUBSTRING_INDEX (MySQL), and SUBSTR + INSTR (Oracle).",
  ],
  references: [
    {
      title: "PostgreSQL String Functions and Operators",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-string.html",
      note: "TRIM, LOWER, UPPER, SPLIT_PART, and regexp helpers.",
    },
    {
      title: "MySQL 8.0 String Functions (SUBSTRING_INDEX)",
      author: "Oracle Corporation",
      url: "https://dev.mysql.com/doc/refman/8.0/en/string-functions.html",
      note: "Delimiter-based slicing and collation casing.",
    },
  ],
  next: {
    id: "m02-dates-and-time",
    connection: "Truncate dates to weeks or months and calculate shipping durations safely across dialects.",
  },
});
