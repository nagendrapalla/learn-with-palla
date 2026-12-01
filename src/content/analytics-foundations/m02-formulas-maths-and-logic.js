// Module 2 · Lesson 9: Formulas — maths and logic
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, code, table, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-formulas-maths-and-logic",
  number: 9,
  module: 2,
  eyebrow: "Lesson 9 · Module 2",
  title: "Formulas: maths and logic",
  subtitle: "Excel for analyst work",
  introduction:
    "Most analyst formulas are simple maths plus clear logic. This lesson covers SUM, COUNT, averages, IF/IFS and boolean filters — written so a teammate can read them in six months.",
  minutes: 15,
  objectives: [
    "Write SUM, COUNT, COUNTA, AVERAGE and basic arithmetic on Tables",
    "Use IF and IFS for status flags without nested spaghetti",
    "Combine conditions with AND / OR",
    "Prefer structured references on Excel Tables",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Readable beats clever",
      [
        lead(
          "A formula you cannot explain out loud is a liability. Prefer short steps, helper columns and names that match your metric card over one giant nested IF.",
        ),
        p("Work in your `Orders` table from the previous lesson, or recreate a five-row version now."),
      ],
    ),
    part(
      "maths",
      "Maths",
      "Core maths on a Table",
      [
        code(
          `=SUM(Orders[net_revenue])
=SUMIF(Orders[channel],"paid",Orders[net_revenue])
=COUNT(Orders[order_id])
=COUNTA(Orders[channel])
=AVERAGE(Orders[units])
=[@units]*[@net_revenue]   // careful: only if that product is meaningful`,
          "text",
          { filename: "maths.txt" },
        ),
        table(
          ["Use when"],
          ["SUM / SUMIF / SUMIFS", "Additive totals with optional filters"],
          ["COUNT", "Numeric cells only"],
          ["COUNTA", "Non-blank cells (text IDs too)"],
          ["AVERAGE", "Means of measures — not of rates across uneven groups"],
        ),
        note(
          "Rates again",
          "Do not AVERAGE a column of daily conversion rates to get a period rate. Sum numerators and denominators, then divide — same lesson as Module 1 grain.",
        ),
      ],
      4,
    ),
    part(
      "logic",
      "Logic",
      "IF, IFS, AND, OR",
      [
        h3("Flags and buckets"),
        code(
          `=IF([@units]>=3,"bulk","standard")
=IFS([@net_revenue]>=100,"high",[@net_revenue]>=40,"mid",TRUE,"low")
=IF(AND([@channel]="paid",[@units]>=2),"promo-candidate","")
=IF(OR([@channel]="paid",[@channel]="affiliate"),"paid-ish","other")`,
          "text",
          { filename: "logic.txt" },
        ),
        ul([
          t("Helper columns", "Add `order_band` or `is_bulk` on the Table instead of burying logic inside a pivot calculated field on day one."),
          t("TRUE catch-all", "In IFS, end with TRUE for the default bucket so nothing falls through as an error."),
          t("Sheets", "IF / IFS / AND / OR work the same; structured `[@col]` refs are Excel Table syntax — use plain ranges in Sheets."),
        ]),
        note(
          "AI habit",
          "Specify the rule in words (“bulk if units ≥ 3”). Draft the IF. Check on two rows you can compute by hand. Own the helper column name.",
        ),
      ],
      4,
    ),
    part(
      "practice",
      "Practice",
      "Your turn",
      [
        ex(
          "helper-band",
          "build",
          "Add a revenue band",
          "Add a column `revenue_band` to your Orders table using IFS (or nested IF): high ≥ 100, mid ≥ 40, else low. Paste the formula you used and the band for each of your five rows.",
          ["Use structured references if you are on an Excel Table.", "Test a row that sits exactly on 40."],
          `Excel Table: =IFS([@net_revenue]>=100,"high",[@net_revenue]>=40,"mid",TRUE,"low")
Sheets-style: =IFS(E2>=100,"high",E2>=40,"mid",TRUE,"low")
Boundary: 40 → mid; 39.99 → low; 100 → high.`,
          "Correct boundaries matter more than whether you used IFS or IF.",
        ),
        ex(
          "sumif-read",
          "predict",
          "What does this return?",
          "Table channels are paid, organic, paid, paid, organic with net_revenue 48, 19.5, 60, 25, 30. What is `=SUMIF(Orders[channel],\"paid\",Orders[net_revenue])`?",
          ["Add only paid rows.", "48+60+25."],
          "133 (48 + 60 + 25). Organic rows are excluded.",
          "SUMIF filters the sum by a condition on another column.",
          { expected: "133" },
        ),
        ex(
          "ifs-fix-boundary",
          "fix",
          "Fix the band formula",
          "Broken: `=IF([@net_revenue]>100,\"high\",\"low\")` — every order under $100 is low, including mid band 40–99. Repair using IFS or nested IF for high ≥100, mid ≥40, else low.",
          ["Mid band must sit between thresholds.", "Test a row at exactly 40."],
          `=IFS([@net_revenue]>=100,"high",[@net_revenue]>=40,"mid",TRUE,"low")
40 → mid; 39.99 → low; 100 → high.`,
          "Off-by-one boundary bugs change segment charts silently.",
        ),
        ex(
          "sumifs-complete",
          "complete",
          "Complete the SUMIFS",
          "Fill in: `=SUMIFS(Orders[net_revenue], Orders[channel], \"paid\", Orders[order_date], \">=\"&start, Orders[order_date], \"<\"&end)` — state in words what each criteria pair does.",
          ["SUMIFS is AND across criteria.", "Date range needs two bounds."],
          `Sum net_revenue where channel equals paid AND order_date is on/after start AND order_date is before end (half-open window if end is exclusive).`,
          "Reading SUMIFS aloud catches swapped criteria ranges.",
        ),
        ex(
          "rate-avg-challenge",
          "challenge",
          "Average trap in Excel",
          "Daily conversion rates are in column D; traffic varies 10× by day. Stakeholder wants “monthly conversion” as `=AVERAGE(D2:D31)`. Explain why that is wrong, then write the correct formula pattern using two cells for monthly conversions and monthly visits (words or cell refs).",
          ["Period rate = total conversions / total visits.", "Never AVERAGE of daily rates without weights."],
          `AVERAGE(D2:D31) weights quiet days equal to busy days.
Correct pattern: =SUM(conversions_range)/SUM(visits_range) for the same month filters — or daily rates weighted by visits if you must average.`,
          "Excel makes the wrong average easy; labels should say Sum/Sum not Average of rate.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "SUM/SUMIF, COUNT/COUNTA and AVERAGE cover most additive maths — watch averages of rates.",
    "IF/IFS with helper columns beat giant nested logic in one cell.",
    "AND/OR combine conditions; end IFS with a TRUE default.",
    "Structured references keep formulas readable as Tables grow.",
  ],
  next: {
    id: "m02-text-and-date-functions",
    connection: "Next: text and date functions for cleaning strings and building time windows.",
  },
});
