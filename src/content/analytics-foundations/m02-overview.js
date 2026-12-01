// Analytics Foundations, Module 2 overview.
import { makeAnalyticsPage, part, p, lead, ul, t, note, pages, pack } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-overview",
  number: 0,
  module: 2,
  kind: "overview",
  eyebrow: "Module 2 · Overview",
  packSlug: "m02",
  packTitle: "Module 2 — Excel for analyst work",
  title: "Module 2: Excel for analyst work",
  subtitle: "Tables, formulas, cleaning, pivots and a clear one-page report",
  introduction:
    "Module 2 turns Module 1 thinking into spreadsheet craft: clean tables, reliable formulas, lookups, pivots and a one-page report you would send to a manager. By the end you will reconcile a total against a trusted source before you ship the story.",
  minutes: 5,
  objectives: [
    "Build and format Excel Tables with correct types",
    "Use maths, logic, text, date and lookup formulas safely",
    "Clean messy columns with functions and (where available) Power Query",
    "Summarise with PivotTables and present a clear one-page weekly report",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Where this module fits",
      [
        lead(
          "Module 1 gave you questions, metric cards and a validation habit. Module 2 is where those ideas meet cells, formulas and pivots — still about 80% practice on your own machine.",
        ),
        pages(["setup", "m01-review"], ["Confirm Excel or Sheets and your practice folder.", "Skim the Module 1 recap if definitions feel rusty."]),
        pack(
          "m02",
          "Module 2 practice pack",
          "Dirty orders CSV (trim/dupe practice), regions for XLOOKUP, and finance weekly totals for reconciliation.",
        ),
      ],
    ),
    part(
      "lessons",
      "The lessons",
      "What is in the module",
      [
        p("Work in order. Each lesson is about fifteen minutes of reading plus practice in `af-practice.xlsx` (or your Sheets file)."),
        pages(
          [
            "m02-tables-types-and-formatting",
            "m02-formulas-maths-and-logic",
            "m02-text-and-date-functions",
            "m02-lookups-xlookup-index-match-fallback",
            "m02-cleaning-with-functions-and-power-query",
            "m02-pivottables-and-pivot-charts",
            "m02-clear-charts-and-a-one-page-weekly-repor",
            "m02-reconciliation-against-a-trusted-total",
            "m02-review",
          ],
          [
            "Excel Tables, types and formatting that survive growth.",
            "Maths and logic formulas analysts use every week.",
            "Text and date functions for cleaning and windows.",
            "XLOOKUP first; INDEX/MATCH when you must.",
            "Cleaning with formulas and Power Query (Excel).",
            "PivotTables and honest pivot charts.",
            "Clear charts and a one-page weekly report.",
            "Reconcile before you send — trusted totals.",
            "Recap and a quiz on Module 2.",
          ],
        ),
      ],
      2,
    ),
    part(
      "how",
      "How to work",
      "How to work through it",
      [
        ul([
          t("Type the examples", "Copying from the page into your workbook beats only reading."),
          t("Prefer Tables", "Ctrl+T (Cmd+T) ranges become Tables early; formulas and pivots stay stable."),
          t("Sheets vs Excel", "Core formulas and pivots work in both. Power Query and some chart polish are Excel-first — the lesson says so."),
          t("AI habit", "Specify the formula or clean rule first. Draft with AI if stuck. Check on a toy row. Own the result."),
        ]),
        note(
          "What comes after",
          "Module 3 is lean stats for decisions: sense-checks, bias and reading simple experiments. Keep your validation log open — you will use it again.",
        ),
      ],
      2,
    ),
  ],
  takeaways: [
    "Module 2 has eight lessons and a review with a quiz.",
    "Practise in one workbook; use Excel Tables as the default container.",
    "Reconcile important totals before any report leaves your desk.",
  ],
  next: {
    id: "m02-tables-types-and-formatting",
    connection: "Start by turning a range into a proper Table with types that behave.",
  },
});
