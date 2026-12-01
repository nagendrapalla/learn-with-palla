// Module 2 · Lesson 12: Cleaning with functions and Power Query
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, warn, pair, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-cleaning-with-functions-and-power-query",
  number: 12,
  module: 2,
  eyebrow: "Lesson 12 · Module 2",
  title: "Cleaning with functions and Power Query",
  subtitle: "Excel for analyst work",
  introduction:
    "Messy extracts are normal. This lesson shows a cleaning ladder: quick formula helpers for small files, then Power Query (Excel) for repeatable, refreshable cleans — with Sheets alternatives called out.",
  minutes: 15,
  objectives: [
    "Choose formula cleaning vs Power Query for a job",
    "Apply a standard clean checklist (trim, types, blanks, duplicates)",
    "Outline a simple Power Query path: get data → transform → load",
    "Log cleans in the validation log",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Clean enough to trust",
      [
        lead(
          "Cleaning is not a separate career — it is the price of an honest metric. Do the minimum that makes grain, keys and measures trustworthy, and write down what you changed.",
        ),
      ],
    ),
    part(
      "ladder",
      "Ladder",
      "When formulas vs Power Query",
      [
        pair(
          "Formulas / helper columns",
          [
            "One-off or tiny files",
            "You want to see raw beside clean",
            "Sheets-only workflow",
          ],
          "Power Query (Excel)",
          [
            "Same export every week",
            "Many steps (split, unpivot, type)",
            "You need Refresh to replay the clean",
          ],
        ),
        warn(
          "Excel-only note",
          "Power Query is strongest in desktop Excel (Get Data). Excel on the web and Google Sheets need formula cleans or their own import tools. Learn the ideas here even if you practise the Query steps later on desktop.",
        ),
      ],
      3,
    ),
    part(
      "checklist",
      "Checklist",
      "A clean checklist that fits a log",
      [
        ol([
          "Remove totally blank rows; keep a copy of the raw file.",
          "TRIM/CLEAN key and category text; normalise case.",
          "Set types: dates as dates, amounts as numbers.",
          "Replace obvious sentinels (`NULL`, `n/a`) with true blanks or coded values — pick one rule.",
          "Deduplicate at the claimed grain; count rows before/after.",
          "Reconcile one additive total to a trusted number.",
        ]),
        h3("Power Query sketch (Excel desktop)"),
        ul([
          t("Get Data", "From File / From Folder / From CSV."),
          t("Transform", "Use First Row as Headers → Change Type → Replace Values → Remove Duplicates."),
          t("Load", "To Table on a sheet or to the Data Model; Refresh later."),
        ]),
        note(
          "AI habit",
          "Specify the clean rules in a bullet list first. Draft M steps or formulas if stuck. Check row counts and a total before/after. Own the refresh path you hand to a teammate.",
        ),
      ],
      5,
    ),
    part(
      "practice",
      "Practice",
      "Your turn",
      [
        ex(
          "clean-plan",
          "build",
          "Write a clean plan",
          "You receive `orders_raw.csv` weekly: trailing spaces in `channel`, dates like `03/01/2026` mixed with `2026-03-01`, duplicate `order_id` rows, and `net_revenue` sometimes blank. Write a six-step clean plan and mark which steps you would put in Power Query vs helper columns.",
          ["Match the checklist order.", "Say how you will detect duplicate order_id."],
          `1) Archive raw file unchanged.
2) Promote headers; trim channel (PQ or TRIM helper).
3) Parse dates to one type (PQ Change Type or DATEVALUE after normalising).
4) Decide blank revenue: exclude from revenue sums but keep row for order counts — document it.
5) Remove duplicate order_id (keep latest ship/update) — PQ Remove Duplicates or COUNTIF flag.
6) Log row count before/after and sum(net_revenue) vs finance weekly total.
PQ for steps 2–5 if weekly refresh; helpers OK for a one-off.`,
          "A plan with ownership of blanks/duplicates beats jumping straight into pivots.",
        ),
        ex(
          "before-after",
          "predict",
          "What belongs in the validation log?",
          "After cleaning, row count drops from 10,050 to 10,000 because of duplicate order_ids. What two log lines should you write before building a PivotTable?",
          ["Row count before/after.", "A money or key total if you have one."],
          "Log (1) duplicate removal: expected unique order_id = 10,000, observed 10,000 after drop of 50; status pass/warn with rule used. (2) A revenue (or units) reconcile vs trusted total on the cleaned set. Do not pivot on undocumented drops.",
          "Undocumented row loss is how “the number moved” mysteries start.",
          {
            expected:
              "Log duplicate drop (before/after counts + rule) and a trusted-total reconcile on the cleaned data.",
          },
        ),
        ex(
          "pq-fix-step",
          "fix",
          "Fix the refresh surprise",
          "Power Query “Changed Type” step hard-failed after CSV added a new channel value `marketplace`. What do you change so refresh survives (one PQ strategy + one validation habit)?",
          ["Avoid brittle enum steps early.", "Log distinct values after refresh."],
          `Strategy: trim/normalise channel first; use Replace Errors or conditional replace for unknown → "UNKNOWN" instead of failing type/enums; document allowed list in validation log.
Habit: after refresh, distinct-count channel vs last week and fail if new value appears unreviewed.`,
          "PQ that fails on first new category is not production-ready.",
        ),
        ex(
          "duplicate-complete-rule",
          "complete",
          "Complete the duplicate rule",
          "Duplicate `order_id` rows differ only by `updated_at`. Complete: “Keep row where ___ is ___ ; log ___ before/after.”",
          ["Latest timestamp wins is common.", "Log counts always."],
          `Keep row where updated_at is max per order_id (or latest ship_date if that is the source of truth); log row_count and sum(net_revenue) before/after dedupe with rule name in validation log.`,
          "Duplicate rules belong in the log, not tribal knowledge.",
        ),
        ex(
          "clean-challenge-weekly",
          "challenge",
          "Weekly clean SOP",
          "Write a seven-line SOP for `orders_raw.csv` → `Orders_clean` Table: archive, PQ vs formula choice, three transforms, two log lines, reconcile, then who may pivot. No prose essay — one line each.",
          ["Mirror lesson checklist.", "Block pivot on fail."],
          `1) Archive raw unchanged with date stamp.
2) PQ refresh to Orders_clean for repeatability.
3) Trim channel; parse dates; flag duplicates.
4) Drop dupes keep latest updated_at.
5) Log row count before/after + duplicate rule.
6) Log sum(net_revenue) vs finance week.
7) Analyst may pivot only on pass/warn accepted by owner.`,
          "SOP turns cleaning from heroics into a refereeable process.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Use formulas for small/one-off cleans; Power Query for repeatable Excel refreshes.",
    "Follow a checklist: blanks, trim, types, sentinels, duplicates, reconcile.",
    "Keep raw files; clean into Tables you can refresh.",
    "Every material row drop gets a validation-log line.",
  ],
  next: {
    id: "m02-pivottables-and-pivot-charts",
    connection: "Next: summarise clean Tables with PivotTables and honest charts.",
  },
});
