// Module 2 · Review
import { review, q, qs, t } from "./_kit.js";

export default review({
  id: "m02-review",
  module: 2,
  title: "Module 2 review",
  introduction:
    "You have finished Excel for analyst work. Recap the craft, build a small reconcile-and-memo mini project, read a real-world case, then take the quiz.",
  objectives: [
    "Recall Tables, formulas, lookups, pivots and reconciliation",
    "Build a short workbook: clean → pivot → bridge → memo headline",
    "See why Count-vs-Sum and VLOOKUP traps hurt real teams",
    "Find gaps with a quiz",
  ],
  ids: [
    "m02-tables-types-and-formatting",
    "m02-formulas-maths-and-logic",
    "m02-text-and-date-functions",
    "m02-lookups-xlookup-index-match-fallback",
    "m02-cleaning-with-functions-and-power-query",
    "m02-pivottables-and-pivot-charts",
    "m02-clear-charts-and-a-one-page-weekly-repor",
    "m02-reconciliation-against-a-trusted-total",
  ],
  notes: [
    "Excel Tables, clear headers, correct types — left-aligned numbers are a warning.",
    "SUM/SUMIF, IF/IFS, helper columns; do not average rates blindly.",
    "TRIM/case/date windows aligned to the metric card.",
    "XLOOKUP with exact match and a missing sentinel; INDEX/MATCH fallback.",
    "Clean checklist; Power Query for refreshable Excel paths.",
    "Decision-first pivots; watch Count vs Sum and hidden filters.",
    "One-page report: headline, drivers, owned action, footer.",
    "Bridge to a trusted total; fail closed on material gaps.",
  ],
  project: {
    short: "clean, pivot, reconcile, headline",
    block: {
      title: "Mini sales pack",
      goal: "Using the Module 2 practice pack (orders_dirty.csv + finance_weekly.csv), clean channel, remove the duplicate order_id, build one pivot by channel, bridge revenue to finance for a week you choose, and write a three-line memo headline + action.",
      requirements: [
        "Excel Table (or frozen header) from the cleaned CSV",
        "channel_norm helper (TRIM + LOWER)",
        "One pivot: Sum of net_revenue by channel_norm",
        "Bridge row with status for one week vs finance_weekly.csv",
        "Memo: headline with comparison, one action with owner",
      ],
      steps: [
        "Import orders_dirty.csv; spot the duplicate 1007 and messy Paid values.",
        "Clean and Table-ise; XLOOKUP region names if you want stretch credit.",
        "Pivot and reconcile Grand Total to your filtered SUM.",
        "Write the memo last.",
      ],
      stretch: ["Add region_name via XLOOKUP.", "Second pivot: units by week_start."],
      solution: {
        lang: "text",
        filename: "sample-mini.txt",
        code: `Clean: LOWER(TRIM(channel)); drop duplicate order_id 1007.
Pivot: paid vs organic vs affiliate net_revenue.
Bridge: match week_start to finance_weekly trusted_net_revenue; log % gap.
Memo: “Paid still largest share; organic soft WoW — Growth watches paid conversion daily.”`,
      },
      solutionNote: "Exact figures depend on your week filter; the discipline is the product.",
    },
  },
  real: {
    lead: "Silent type bugs and positional VLOOKUPs still ship wrong board packs.",
    helps: [
      t("Types", "Catch text numbers before SUM lies."),
      t("XLOOKUP", "Survives column inserts that break VLOOKUP indexes."),
      t("Bridges", "Force a conversation when finance and ops disagree."),
    ],
    title: "Real-world pattern",
    text: "An analyst’s weekly pack used VLOOKUP column index 3 for “region.” Someone inserted a column for store type. The pack silently showed store type labels as regions for three weeks. Switching to XLOOKUP on a named return column, plus a Grand Total reconcile, caught the next break the same day.",
    takeaway: "Bind lookups to fields, not positions — and reconcile every send.",
    tryIt: [
      "Audit one workbook for VLOOKUP column indexes.",
      "Replace one with XLOOKUP or INDEX/MATCH.",
      "Add a bridge cell compared to a trusted total.",
    ],
  },
  quizIntro: "Fifteen questions on Module 2 craft.",
  quiz: [
    q("concept", "Why prefer an Excel Table over a plain range?", ["Tables print with more colour", "They auto-expand, support structured references and make stable pivot sources", "Tables disable filters", "Naked ranges cannot hold numbers"], 1, "Tables keep formulas and pivots aligned as rows grow."),
    q("concept", "Left-aligned values in a net_revenue column usually suggest:", ["Correct accounting format", "Text-stored numbers that SUM may skip", "That PivotTables are impossible", "A good use of merged cells"], 1, "Coerce to numbers and re-sum."),
    q("concept", "Safer default for attaching a dimension name by code:", ["VLOOKUP with a hard-coded column index", "XLOOKUP with exact match and an if_not_found sentinel", "Approximate match on unsorted codes", "Copy-paste values every Monday by hand only"], 1, "XLOOKUP binds to return arrays and makes misses visible."),
    q("concept", "Averaging daily conversion rates in a pivot to get a monthly conversion is wrong because:", ["Pivots cannot average", "It ignores uneven traffic; use totals (conversions/visits) for the period", "Conversion is never monthly", "You must use a pie chart instead"], 1, "Rates need careful roll-up."),
    q("concept", "A one-page weekly report should lead with:", ["Every region’s raw pivot", "The decision metric vs comparison, then drivers and an owned action", "A 3D pie of channels", "The AI prompt used to draft titles"], 1, "Page one is a decision brief."),
    q("concept", "Power Query fits best when:", ["You have a one-row file", "The same export must be cleaned the same way every week", "You refuse formulas forever", "You only use Sheets"], 1, "Refreshable steps beat irreproducible hand edits."),
    qs("You meant Sum of revenue but the pivot shows Count of revenue and Grand Total equals row count.", "What is the first fix?", ["Add a pie chart", "Value Field Settings → Sum, then verify source types", "Divide Grand Total by 100", "Remove the Table"], 1, "Read the aggregation label."),
    qs("Weekly export must be cleaned the same way every Monday.", "Which approach fits best in desktop Excel?", ["Only manual edits in place on the raw file", "Power Query steps you can Refresh, keeping raw archived", "Delete last week’s sheet and hope", "Email the CSV to yourself without changes"], 1, "Refreshable Query."),
    qs("Finance trusted total is $1,250,000. After documented filters your total is $1,249,500 (−0.04%).", "Best next step before sending the weekly?", ["Plug $500 into a balancing row silently", "Log the bridge as pass/warn per agreed band and send with the note if required", "Ignore finance — your extract is always right", "Change finance’s number in their system"], 1, "Documented bridges beat silent plugs."),
    qs("Someone inserts a column into a VLOOKUP dimension sheet that used column index 3.", "What is the risk?", ["Excel refuses to calculate", "Silent wrong return field because the index is positional", "XLOOKUP will also break the same way", "No risk if the sheet is green"], 1, "Hard-coded indexes shift."),
    qs("Lookup dimension has two rows for the same region code.", "What should you do first?", ["Trust XLOOKUP’s first match forever", "Dedupe or aggregate to the right grain and log the rule", "Average the two names", "Delete the fact table"], 1, "First-match bugs need grain fixes."),
    q("advanced", "Your reconciliation difference is −3.2% after all known adjustments and the deck is due in 20 minutes.", ["Publish without comment to hit the deadline", "Mark fail, escalate, and only send if the owner accepts an explicit caveat or you delay", "Round until it matches", "Hide the bridge sheet"], 1, "Trust outranks a quiet deadline.", "Material fail on a revenue reconcile."),
    q("advanced", "Week metric card says weeks start Monday. Formula uses WEEKDAY(...,2). Wednesday 4 Mar 2026 should map week_start to:", ["2026-03-04", "2026-03-02", "2026-03-01", "2026-03-08"], 1, "Monday of that week is 2 Mar 2026."),
    qs("Chart title is “Conversion.” Axis is truncated to exaggerate a tiny gap.", "What do you change first?", ["Add 3D effects", "Rewrite the title as a finding sentence and restore an honest axis", "Switch to a pie with 12 slices", "Remove the source note"], 1, "Honest encoding + sentence titles."),
    q("concept", "TRIM + LOWER on a channel column belongs in:", ["A helper column or Power Query step, keeping raw intact", "Overwriting finance’s system of record", "The chart title only", "A pie colour"], 1, "Keep raw; clean beside it."),
  ],
  takeaways: [
    "Reopen lookups, pivots or reconciliation if the quiz stung.",
    "Module 3 adds lean stats while keeping the same validation habit.",
  ],
  references: [
    { title: "Excel Tables and PivotTables", author: "Microsoft Support", note: "Table and pivot basics used throughout Module 2." },
    { title: "XLOOKUP function", author: "Microsoft Support", note: "Preferred lookup pattern in this course." },
  ],
  packSlug: "m02",
  next: { id: "m03-overview", connection: "Module 3 covers lean stats for decisions: sense-checks, bias and reading simple experiments." },
});
