import { project, p, sql, sqlTabs } from "./_kit.js";

export default project({
  id: "m05-p01",
  number: 49,
  module: 13,
  projectNo: 1,
  title: "Project 1: Regional customer mailing list",
  subtitle: "Clean state whitespace/case and produce a normalized email list for California customers.",
  minutes: 20,
  introduction:
    "Marketing requested a clean opt-in outreach extract of every California ShopNova subscriber. In the raw customers table, Priya Nair's state was typed as `' ca '` with lowercase letters and leading/trailing spaces—so naive WHERE filters miss her.",
  objectives: [
    "Normalise dirty state values in WHERE using UPPER(TRIM(state))",
    "Lowercase email addresses and backfill missing channels cleanly with COALESCE",
    "Order contacts deterministically oldest-to-newest with a unique key tie-breaker",
  ],
  plan: [
    p("Use filtering and text-cleaning techniques from these lessons if you need a refresher:"),
    {
      type: "pages",
      ids: ["m01-select-where-order", "m02-case-coalesce-nullif", "m02-text-cleaning"],
      notes: [
        "Filter candidate rows and sort deterministically.",
        "Replace NULL channel values cleanly with COALESCE.",
        "Strip accidental spaces and standardise casing via UPPER(TRIM(state)) and LOWER(email).",
      ],
    },
  ],
  project: {
    title: "Export a cleaned California marketing contact list",
    goal: "Return all three California ShopNova customers with normalised columns: customer_id, name, lowercase email, clean uppercase state, channel_clean, and signup_date.",
    requirements: [
      "Capture all CA customers regardless of casing or padding (`UPPER(TRIM(state)) = 'CA'`)",
      "Normalize email addresses to lowercase (`LOWER(TRIM(email)) AS email`)",
      "Replace NULL channels cleanly with `'direct'` via COALESCE",
      "Sort oldest signups first (`ORDER BY signup_date ASC, customer_id ASC`)",
    ],
    steps: [
      "Select explicit columns rather than `SELECT *`.",
      "Apply `LOWER(TRIM(email))`, `UPPER(TRIM(state))`, and `COALESCE(channel, 'direct')` in SELECT.",
      "Filter `WHERE UPPER(TRIM(state)) = 'CA'` and sort `ORDER BY signup_date ASC, customer_id ASC`.",
    ],
    starter: {
      filename: "p01_ca_mailing_list.sql",
      code: `SELECT customer_id,
       name,
       ___ AS email,
       ___ AS state,
       ___ AS channel,
       signup_date
FROM customers
WHERE ___
ORDER BY ___;`,
    },
    stretch: [
      "Extract each customer's lowercase email domain alongside the contact details across PostgreSQL (`SPLIT_PART`), MySQL (`SUBSTRING_INDEX`), and Oracle (`SUBSTR + INSTR`).",
      "Expand the mailing list to West Coast states (`'CA'`, `'WA'`) and count buyers per cleaned state.",
    ],
    solution: sqlTabs(
      sql(
        `SELECT customer_id,
       name,
       LOWER(TRIM(email)) AS email,
       UPPER(TRIM(state)) AS state,
       COALESCE(channel, 'direct') AS channel,
       signup_date
FROM customers
WHERE UPPER(TRIM(state)) = 'CA'
ORDER BY signup_date ASC, customer_id ASC;`,
        {
          filename: "p01_ca_mailing_list.sql",
          output: `customer_id | name       | email                | state | channel  | signup_date
------------+------------+----------------------+-------+----------+------------
        104 | Maya Lin   | maya.lin@gmail.com   | CA    | organic  | 2024-01-12 
        108 | Priya Nair | priya.nair@gmail.com | CA    | organic  | 2024-02-20 
        118 | Omar Patel | omar.patel@gmail.com | CA    | referral | 2024-03-04 `,
        },
      ),
      sql(
        `SELECT customer_id,
       name,
       LOWER(TRIM(email)) AS email,
       UPPER(TRIM(state)) AS state,
       COALESCE(channel, 'direct') AS channel,
       signup_date
FROM customers
WHERE UPPER(TRIM(state)) = 'CA'
ORDER BY signup_date ASC, customer_id ASC;`,
        { filename: "p01_ca_mailing_list.sql" },
      ),
      sql(
        `SELECT customer_id,
       name,
       LOWER(TRIM(email)) AS email,
       UPPER(TRIM(state)) AS state,
       COALESCE(channel, 'direct') AS channel,
       signup_date
FROM customers
WHERE UPPER(TRIM(state)) = 'CA'
ORDER BY signup_date ASC, customer_id ASC;`,
        { filename: "p01_ca_mailing_list.sql" },
      ),
    ),
    solutionNote:
      "Standard ANSI functions UPPER, LOWER, TRIM, and COALESCE work identically across PostgreSQL, MySQL, and Oracle—surfacing Priya Nair (108) cleanly instead of silently losing 33% of California contacts.",
  },
  extend: [
    "Flag customers who have NOT yet placed an order using LEFT JOIN / NOT EXISTS so lifecycle teams can tailor welcome offers.",
  ],
  takeaways: [
    "Always clean dirty dimension strings in WHERE and SELECT before exporting contact files.",
    "Include a unique tie-breaker key when ordering dates.",
  ],
  references: [
    {
      title: "PostgreSQL String Functions (TRIM / UPPER / LOWER)",
      author: "PostgreSQL Global Development Group",
      url: "https://www.postgresql.org/docs/16/functions-string.html",
      note: "Portable string cleaning utilities.",
    },
  ],
  next: {
    id: "m05-p02",
    connection: "Move on to Project 2 to generate a deterministic Top-10 premium product catalogue.",
  },
});
