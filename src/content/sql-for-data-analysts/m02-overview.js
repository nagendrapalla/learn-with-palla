import { overview, p, lead, ol, t, note } from "./_kit.js";

export default overview({
  id: "m02-overview",
  module: 2,
  title: "Module 2: Cleaning Text, Dates, and Numbers",
  subtitle: "CASE expressions, COALESCE, NULLIF, string normalisation, date arithmetic, and safe division.",
  minutes: 5,
  introduction:
    "Raw business tables carry inconsistent casing, trailing whitespace, sentinel strings like 'NONE', and impossible timestamps. Module 2 teaches you how to standardise them directly in SQL before counting or charting.",
  objectives: [
    "Bucket rows with CASE and eliminate sentinels using COALESCE and NULLIF",
    "Normalise messy text and parse email domains across PostgreSQL, MySQL, and Oracle",
    "Truncate dates to weeks or months and compute durations across dialects",
    "Prevent integer division and zero-division crashes with explicit CAST and NULLIF",
  ],
  sections: [
    {
      id: "introduction",
      short: "Introduction",
      title: "Where this module fits",
      blocks: [
        lead(
          "Once you can filter rows reliably, the next job in every analytics team is data hygiene—turning dirty strings, unparsed dates, and unsafe denominators into clean metrics.",
        ),
        {
          type: "pages",
          ids: ["m01-review"],
          notes: ["Review Module 1 filtering, sorting, and NULL fundamentals before starting Module 2."],
        },
      ],
    },
    {
      id: "lessons",
      short: "The lessons",
      title: "What is in the module",
      minutes: 2,
      blocks: [
        p("Follow the four lessons in sequence, practising every dialect difference on ShopNova orders and customers."),
        {
          type: "pages",
          ids: [
            "m02-case-coalesce-nullif",
            "m02-text-cleaning",
            "m02-dates-and-time",
            "m02-casting-and-rounding",
            "m02-review",
            "m02-interview",
          ],
          notes: [
            "Build tiered buckets with CASE and collapse 'NONE' or NULL using NULLIF + COALESCE.",
            "Trim whitespace, fix mixed casing, and extract email domains across engines.",
            "Use DATE_TRUNC, DATE_FORMAT, TRUNC, and date differences cleanly.",
            "Avoid PostgreSQL integer truncation and divide safely using NULLIF(denom, 0).",
            "Module recap, mini project, real-world case study, and 15-question quiz.",
            "Twelve data-cleaning interview questions covering COALESCE, strings, dates, and division.",
          ],
        },
      ],
    },
    {
      id: "how",
      short: "How to work",
      title: "How to work through it",
      minutes: 2,
      blocks: [
        ol([
          t("Inspect dirty values first", "Look at ShopNova customers (row 108 has state ' ca ', row 102 is uppercase) and orders (row 5008 has ' delivered', row 5012 has ship_date < order_date)."),
          t("Compare the dialect tabs", "String splitting and date functions vary the most between PostgreSQL, MySQL, and Oracle."),
          t("Test edge cases", "Whenever you write division or CASE logic, test what happens on 0 and NULL inputs."),
        ]),
        note(
          "Clean once in SQL",
          "Every downstream GROUP BY or dashboard inherits uncleaned whitespace and wrong denominators unless you normalise them at query time.",
        ),
      ],
    },
  ],
  takeaways: [
    "Always clean text casing/whitespace and guard denominators with NULLIF before aggregating.",
    "Learn the equivalent date truncation function in your primary SQL dialect.",
  ],
  next: {
    id: "m02-case-coalesce-nullif",
    connection: "Classify order sizes with CASE and standardise sentinel values with COALESCE and NULLIF.",
  },
});
