import { lesson, part, p, sql, sqlTabs, warn, ex } from "./_kit.js";

export default lesson({
  id: "m02-text-cleaning",
  number: 2,
  module: 2,
  title: "Cleaning text and extracting domains",
  subtitle: "TRIM, LOWER, UPPER, and splitting strings in PostgreSQL, MySQL, and Oracle.",
  minutes: 15,
  introduction: "Raw status columns often have trailing spaces or mixed casing ('Shipped', ' shipped '), and marketing wants to group customers by email domain. Standardisation is portable, while string splitting varies by dialect.",
  objectives: [
    "Normalise whitespace and casing with TRIM and LOWER",
    "Extract substrings and email domains in PostgreSQL, MySQL, and Oracle",
  ],
  parts: [
    part("trim-lower", "TRIM & LOWER", "1. Standardising messy labels", [
      p("LOWER(TRIM(col)) works identically in PostgreSQL, MySQL, and Oracle:"),
      sql(
`SELECT LOWER(TRIM(status)) AS status_clean,
       COUNT(*) AS orders
FROM orders
GROUP BY LOWER(TRIM(status));`,
      ),
    ]),
    part("split-dialects", "Splitting text", "2. Extracting email domains by dialect", [
      p("Splitting on '@' uses SPLIT_PART in PostgreSQL, SUBSTRING_INDEX in MySQL, and SUBSTR + INSTR in Oracle:"),
      sqlTabs(
        sql("SELECT LOWER(SPLIT_PART(email, '@', 2)) AS domain, COUNT(*) AS customers\nFROM customers\nGROUP BY LOWER(SPLIT_PART(email, '@', 2));"),
        sql("SELECT LOWER(SUBSTRING_INDEX(email, '@', -1)) AS domain, COUNT(*) AS customers\nFROM customers\nGROUP BY LOWER(SUBSTRING_INDEX(email, '@', -1));"),
        sql("SELECT LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain, COUNT(*) AS customers\nFROM customers\nGROUP BY LOWER(SUBSTR(email, INSTR(email, '@') + 1));"),
      ),
    ]),
  ],
  mistakes: [
    warn("Grouping before cleaning", "If you GROUP BY status without TRIM/LOWER, 'shipped' and 'Shipped ' become two separate rows in your report."),
  ],
  exercises: [
    ex("m02-l2-ex1", "predict", "TRIM behaviour", "Does TRIM('  shipped  ') remove spaces in the middle of a string?", "SELECT TRIM('  shipped  ');", "No, TRIM only removes leading and trailing characters.", ["Spaces inside the string are untouched."], "SELECT TRIM('  shipped  ');", "TRIM strips only leading and trailing spaces."),
    ex("m02-l2-ex2", "fix", "Portable casing", "Fix this query so 'CA' and 'ca ' are grouped together.", "SELECT state, COUNT(*) FROM customers GROUP BY state;", "UPPER(TRIM(state))", ["Use UPPER(TRIM(state))."], "SELECT UPPER(TRIM(state)) AS state_clean, COUNT(*) FROM customers GROUP BY UPPER(TRIM(state));", "Normalises both whitespace and casing."),
    ex("m02-l2-ex3", "complete", "Clean status", "Complete the query to normalise status.", "SELECT ___(TRIM(status)) AS status_clean FROM orders;", "LOWER", ["Use LOWER."], "SELECT LOWER(TRIM(status)) AS status_clean FROM orders;", "LOWER(TRIM(status)) produces lowercase trimmed labels."),
    ex("m02-l2-ex4", "build", "PostgreSQL domain", "Extract the lowercase domain from email in PostgreSQL.", "SELECT ___ AS domain FROM customers;", "SPLIT_PART", ["Use SPLIT_PART(email, '@', 2)."], "SELECT LOWER(SPLIT_PART(email, '@', 2)) AS domain FROM customers;", "SPLIT_PART(..., '@', 2) returns the part after '@'."),
    ex("m02-l2-ex5", "build", "MySQL domain", "Extract the lowercase domain from email in MySQL.", "SELECT ___ AS domain FROM customers;", "SUBSTRING_INDEX", ["Use SUBSTRING_INDEX(email, '@', -1)."], "SELECT LOWER(SUBSTRING_INDEX(email, '@', -1)) AS domain FROM customers;", "Negative index -1 takes everything after the last '@'."),
    ex("m02-l2-ex6", "challenge", "Oracle domain", "Extract the lowercase domain from email in Oracle using SUBSTR and INSTR.", "SELECT LOWER(SUBSTR(email, ___)) AS domain FROM customers;", "INSTR(email, '@') + 1", ["Find '@' with INSTR(email, '@') and add 1."], "SELECT LOWER(SUBSTR(email, INSTR(email, '@') + 1)) AS domain FROM customers;", "Starts one character after '@' through the end of the string."),
  ],
  takeaways: [
    "Always clean text with LOWER(TRIM(col)) before grouping.",
    "Use SPLIT_PART (PostgreSQL), SUBSTRING_INDEX (MySQL), or SUBSTR + INSTR (Oracle) to split strings.",
  ],
  next: { id: "m02-dates-and-time", label: "Lesson 3: Dates, truncation, and date arithmetic", connection: "Bucket orders by week/month and calculate shipping delays." },
});
