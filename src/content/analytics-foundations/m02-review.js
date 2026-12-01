// Module 2 · Review
import { makeAnalyticsPage, part, p, lead, ul, t, q, qs } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-review",
  number: 0,
  module: 2,
  kind: "review",
  eyebrow: "Module 2 · Review",
  title: "Module 2 review",
  subtitle: "Check what you learned in Module 2",
  introduction:
    "This page recaps Excel for analyst work and checks you with a short quiz. Module 3 will assume you can Table, formula, pivot and reconcile without rediscovering the basics.",
  minutes: 20,
  objectives: [
    "Recall Tables, types, core formulas and lookups",
    "Describe a clean checklist and pivot traps",
    "Outline a one-page report and a reconciliation bridge",
    "Apply the ideas on short scenarios in the quiz",
  ],
  sections: [
    part(
      "introduction",
      "Recap",
      "What Module 2 covered",
      [
        lead(
          "You practised the spreadsheet craft that turns metric cards into numbers other people can trust: Tables, formulas, cleans, pivots, a one-pager and reconciliation.",
        ),
        ul([
          t("Tables", "Named Excel Tables, clear headers, correct types."),
          t("Formulas", "SUM/SUMIF, IF/IFS, text/date helpers, XLOOKUP (INDEX/MATCH fallback)."),
          t("Cleaning", "Checklist + Power Query for refreshable Excel paths."),
          t("Pivots", "Decision-first layouts; watch Count vs Sum and rate averages."),
          t("Report", "One page: headline, drivers, action, footer with validation."),
          t("Reconcile", "Bridge to a trusted total before send."),
        ]),
      ],
      5,
    ),
    part(
      "assessment",
      "Quiz",
      "Check yourself",
      [
        p("Ten questions on concepts and scenarios. Answers stay in this browser."),
        { type: "assessment" },
      ],
      15,
    ),
  ],
  takeaways: [
    "Reopen any lesson whose quiz items felt shaky — especially lookups, pivots and reconciliation.",
    "Module 3 moves into lean stats for decisions while keeping the same validation habit.",
  ],
  quiz: [
    q(
      "concept",
      "Why prefer an Excel Table over a naked range for analyst work?",
      [
        "Tables print with more colour",
        "They auto-expand, support structured references and make stable pivot sources",
        "Tables disable filters",
        "Naked ranges cannot hold numbers",
      ],
      1,
      "Tables keep formulas and pivots aligned as rows grow.",
    ),
    q(
      "concept",
      "Left-aligned values in a net_revenue column usually suggest:",
      [
        "Correct accounting format",
        "Text-stored numbers that SUM may skip",
        "That PivotTables are impossible",
        "A good use of merged cells",
      ],
      1,
      "Alignment is a type clue — coerce to numbers and re-sum.",
    ),
    q(
      "concept",
      "Which is the safer default for attaching a dimension name by code?",
      [
        "VLOOKUP with a hard-coded column index",
        "XLOOKUP with exact match and an if_not_found sentinel",
        "Approximate match on unsorted codes",
        "Copy-paste values every Monday by hand only",
      ],
      1,
      "XLOOKUP binds to return arrays and makes misses visible.",
    ),
    q(
      "concept",
      "Averaging daily conversion rates in a pivot to get a monthly conversion is wrong because:",
      [
        "Pivots cannot average",
        "It ignores uneven traffic; use totals (conversions/visits) for the period",
        "Conversion is never monthly",
        "You must use a pie chart instead",
      ],
      1,
      "Same Module 1 grain lesson — rates need careful roll-up.",
    ),
    q(
      "concept",
      "A one-page weekly report should lead with:",
      [
        "Every region’s raw pivot",
        "The decision metric vs comparison, then drivers and an owned action",
        "A 3D pie of channels",
        "The AI prompt used to draft titles",
      ],
      1,
      "Page one is a decision brief, not an appendix dump.",
    ),
    qs(
      "You meant Sum of revenue but the pivot shows Count of revenue and Grand Total equals row count.",
      "What is the first fix?",
      [
        "Add a pie chart",
        "Value Field Settings → Sum, then verify source types",
        "Divide Grand Total by 100",
        "Remove the Table",
      ],
      1,
      "Read the aggregation label; fix Sum and types.",
    ),
    qs(
      "Weekly export must be cleaned the same way every Monday.",
      "Which approach fits best in desktop Excel?",
      [
        "Only manual edits in place on the raw file",
        "Power Query steps you can Refresh, keeping raw archived",
        "Delete last week’s sheet and hope",
        "Email the CSV to yourself without changes",
      ],
      1,
      "Refreshable Query beats irreproducible hand edits.",
    ),
    qs(
      "Finance trusted total is $1,250,000. After documented filters your total is $1,249,500 (−0.04%).",
      "Best next step before sending the weekly?",
      [
        "Plug $500 into a balancing row silently",
        "Log the bridge as pass/warn per agreed band and send with the note if required",
        "Ignore finance — your extract is always right",
        "Change finance’s number in their system",
      ],
      1,
      "Documented bridges and agreed bands beat silent plugs.",
    ),
    qs(
      "Someone inserts a column into a VLOOKUP dimension sheet that used column index 3.",
      "What is the risk?",
      [
        "Excel refuses to calculate",
        "Silent wrong return field because the index is positional",
        "XLOOKUP will also break the same way",
        "No risk if the sheet is green",
      ],
      1,
      "Hard-coded VLOOKUP indexes shift when columns move.",
    ),
    q(
      "advanced",
      "Your reconciliation difference is −3.2% after all known adjustments and the deck is due in 20 minutes.",
      [
        "Publish without comment to hit the deadline",
        "Mark fail, escalate, and only send if the owner accepts an explicit caveat or you delay",
        "Round until it matches",
        "Hide the bridge sheet",
      ],
      1,
      "Trust outranks a quiet deadline on material gaps.",
      "Material fail on a revenue reconcile.",
    ),
  ],
  next: {
    id: "m03-overview",
    connection: "Module 3 covers lean stats for decisions: sense-checks, bias and reading simple experiments.",
  },
});
