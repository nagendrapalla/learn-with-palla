// Module 1 · Lesson 6: Data types, quality and a validation log
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, table, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-data-types-quality-and-a-validation-log",
  number: 6,
  module: 1,
  eyebrow: "Lesson 6 · Module 1",
  title: "Data types, quality and a validation log",
  subtitle: "Think like an analyst",
  introduction:
    "A perfect metric definition on broken data is still wrong. This lesson covers common data-quality issues, how types in a spreadsheet mislead you, and a simple validation log you will keep for the rest of the course.",
  minutes: 15,
  objectives: [
    "Name common data-quality dimensions analysts check",
    "Spot type problems in spreadsheet columns",
    "Run a short validation checklist against a trusted total",
    "Record checks in a reusable validation log",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Trust is earned in checks",
      [
        lead(
          "Stakeholders remember the one time your number did not match finance. Validation is how you avoid becoming that story. It is not glamorous, and it is not optional.",
        ),
        p(
          "You do not need a data-quality platform yet. You need a habit: before analysis, write what you checked and what still worries you.",
        ),
      ],
    ),
    part(
      "quality",
      "Quality",
      "What to check",
      [
        ul([
          t("Completeness", "Missing values, empty IDs, truncated exports."),
          t("Uniqueness", "Duplicate keys at the claimed grain."),
          t("Validity", "Impossible dates, negative quantities where none should exist."),
          t("Consistency", "Same customer, different regions; status values that conflict."),
          t("Timeliness", "How fresh is the extract? Are late events still landing?"),
          t("Accuracy", "Does a total match a trusted system (finance, billing, platform admin)?"),
        ]),
        h3("Spreadsheet type traps"),
        table(
          ["Often is", "Risk"],
          ["Numbers stored as text", "Left-aligned IDs or amounts", "SUM ignores them or silently skips"],
          ["Dates as text", "2024-01-02 in a general column", "Wrong sorts and failed week groups"],
          ["Percentages as decimals vs 0–100", "Mixed conventions", "Rates off by 100×"],
          ["Nulls as blank vs “NULL” vs 0", "Inconsistent exports", "Counts and averages shift"],
        ),
      ],
      5,
    ),
    part(
      "log",
      "Validation log",
      "A log you can keep in one sheet",
      [
        p("Create a tab named `validation-log` in your practice workbook with columns like these:"),
        ol([
          "date — when you ran the check",
          "dataset — file or table name",
          "check — what you tested (row count, sum of revenue, distinct IDs…)",
          "expected — trusted total or rule",
          "observed — what you got",
          "status — pass / fail / warn",
          "notes — next action or caveat for the insight",
        ]),
        note(
          "Reconcile early",
          "Match at least one additive total to a source of truth before you build charts. If you cannot, put that caveat in the insight — do not hide it.",
        ),
        note(
          "AI habit",
          "Specify the checks you will run. Draft extra edge cases with AI if useful. Check by actually computing expected vs observed. Own any caveat you ship.",
        ),
      ],
      3,
    ),
    part(
      "practice",
      "Practice",
      "Your turn",
      [
        ex(
          "log-rows",
          "build",
          "Fill three log rows",
          "You received `orders_export.csv` claiming one row per order. Finance says March net revenue was $1,250,000. Invent three validation-log rows (including at least one fail or warn) that you might record before analysis.",
          ["Include a grain check and a total check.", "A warn might be late-arriving refunds."],
          `1) date: 2026-03-02 | dataset: orders_export.csv | check: duplicate order_id | expected: 0 duplicates | observed: 0 | status: pass | notes: grain ok
2) date: 2026-03-02 | dataset: orders_export.csv | check: sum(net_revenue) for March | expected: 1,250,000 (finance) | observed: 1,248,420 | status: warn | notes: −0.13%; refunds after export cutoff — confirm with finance before external reporting
3) date: 2026-03-02 | dataset: orders_export.csv | check: order_date nulls | expected: 0 | observed: 12 | status: fail | notes: exclude or fix before cohorting by day`,
          "The exact numbers can differ; what matters is expected vs observed, a status, and a note that changes how you analyse.",
        ),
        ex(
          "type-trap",
          "predict",
          "Why is the sum too low?",
          "A revenue column looks numeric but some cells are left-aligned. SUM of the column is lower than a hand total of the visible figures. What is the likely cause and the fix?",
          ["Left-aligned often means text.", "Coerce types before aggregating."],
          "Some amounts are stored as text, so SUM skipped them. Fix by converting the column to numbers (Paste Special / VALUE / cleaning non-breaking spaces) and re-summing; log the check.",
          "Type traps are silent. Eyeball alignment and spot-check totals.",
          {
            expected: "Text-formatted numbers excluded from SUM; convert to numeric and re-check.",
          },
        ),
        ex(
          "log-fix-status",
          "fix",
          "Fix a useless log row",
          "Log row: “check: data quality | status: pass | notes: looks fine.” Rewrite it into one row with expected, observed, and a check that could fail.",
          ["Pass/warn/fail needs evidence.", "Name a specific check (uniqueness, total, nulls)."],
          `date: 2026-03-02 | dataset: orders_export.csv | check: duplicate order_id | expected: 0 duplicates | observed: 3 (ids listed) | status: fail | notes: hold revenue sum; dedupe rule = keep latest ship_date before analysis.`,
          "Vague pass rows do not protect you when the number shifts tomorrow.",
        ),
        ex(
          "quality-complete-six",
          "complete",
          "One check per dimension",
          "Pick `orders_export.csv`. Complete one example check line for each: completeness, uniqueness, validity, consistency (each one short phrase: what you compare).",
          ["You do not need six log rows — six ideas.", "Timeliness and accuracy can overlap finance reconcile."],
          `Completeness: % non-null order_date (expect 100%).
Uniqueness: duplicate order_id count (expect 0).
Validity: order_date between 2020 and today (expect 0 violations).
Consistency: channel values ⊆ allowed list {paid, organic, email} (expect 0 unknowns).
Timeliness: max order_date within 24h of extract stamp.
Accuracy: sum(net_revenue) Mar vs finance 1,250,000 (within agreed band).`,
          "The six dimensions are a mnemonic for checks, not a bureaucracy quota.",
        ),
        ex(
          "type-challenge-mixed",
          "challenge",
          "Mixed types in one export",
          "Column `order_id` has values `1001`, `1002`, `1001 ` (trailing space), and `1001` stored as text while others are numbers. Uniqueness check says 0 duplicates. Explain the false pass in two sentences and one fix before analysis.",
          ["Trim and cast before DISTINCT/COUNT.", "Eyeball alignment and a spot distinct count."],
          `1001 and "1001 " (trailing space) are different strings; text/number mix may sort as separate keys so duplicate physical orders slip through.
Fix: TRIM + consistent type (text IDs end-to-end), then re-run duplicate check and log before/after counts.`,
          "Type and whitespace bugs mimic healthy uniqueness checks.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Check completeness, uniqueness, validity, consistency, timeliness and accuracy.",
    "Spreadsheet types hide errors — watch text numbers and date formats.",
    "Keep a validation log: expected vs observed, status, notes.",
    "Reconcile to a trusted total before you tell a story.",
  ],
  next: {
    id: "m01-case-studies-retail-ops-finance-product",
    connection: "Next: put the Module 1 toolkit to work on short retail, ops/finance and product cases.",
  },
});
