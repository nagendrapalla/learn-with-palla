// Module 2 · Lesson 8: Tables, types and formatting
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, warn, table, code, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-tables-types-and-formatting",
  number: 8,
  module: 2,
  eyebrow: "Lesson 8 · Module 2",
  title: "Tables, types and formatting",
  subtitle: "Excel for analyst work",
  introduction:
    "Analysts live in tables, not loose ranges. This lesson shows how to create an Excel Table, set types that do not lie, and format for scanning — so later formulas and pivots stay trustworthy as rows grow.",
  minutes: 15,
  objectives: [
    "Convert a range into an Excel Table (or Sheets equivalent habit)",
    "Set and spot number, date and text types",
    "Name columns clearly and keep one header row",
    "Apply light formatting that helps reading without decoration",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Why Tables beat naked ranges",
      [
        lead(
          "A bare block of cells looks fine until you add rows, sort a column or point a PivotTable at it. Excel Tables (Insert → Table, or Ctrl+T / Cmd+T) give you structured references, auto-expanding ranges and filters that travel with the data.",
        ),
        p(
          "Google Sheets has no identical Table object. Use a frozen header row, consistent columns and named ranges for key blocks — the discipline is the same even if the menu differs.",
        ),
      ],
    ),
    part(
      "create",
      "Create",
      "Make a Table the analyst way",
      [
        ol([
          "Put headers in row 1: short, unique, no merged cells.",
          "Select the data including headers → Ctrl+T (Windows) or Cmd+T (Mac) → confirm “My table has headers”.",
          "Rename the Table (Table Design → Table Name), for example `Orders`.",
          "Turn on Filter buttons if they are off; leave banded rows optional.",
        ]),
        h3("Column names that survive"),
        ul([
          t("Prefer snake or clear words", "`order_id`, `ship_date`, `net_revenue` — not `Order #` or blank headers."),
          t("One fact per column", "Do not hide region inside a notes field you will later regex."),
          t("No totals row in the raw table", "Keep source grain clean; summarise in pivots or a separate sheet."),
        ]),
        code(
          `order_id | order_date | channel | units | net_revenue
1001     | 2026-03-01 | paid    | 2     | 48.00
1002     | 2026-03-01 | organic | 1     | 19.50`,
          "text",
          { filename: "sample-headers.txt" },
        ),
      ],
      4,
    ),
    part(
      "types",
      "Types",
      "Types and formatting",
      [
        table(
          ["Fix"],
          ["Numbers left-aligned", "Likely text — Value / Paste Special / clean spaces"],
          ["Dates sorting like text", "Format as Date; re-enter or DATEVALUE after clean"],
          ["IDs with leading zeros", "Keep as Text; do not force Number"],
          ["Percents entered as 15 vs 0.15", "Agree a convention; document on the metric card"],
        ),
        warn(
          "Pretty is not validated",
          "Currency format and bold headers help reading. They do not prove the sum matches finance. Formatting comes after types are correct.",
        ),
        note(
          "AI habit",
          "Specify the grain and column list first. Draft a rename map with AI if the export is messy. Check types on ten sample rows. Own the Table name and headers you keep.",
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
          "build-table",
          "build",
          "Build a tiny Orders table",
          "In your practice workbook, create a sheet `m02_orders` with five rows of made-up orders (order_id, order_date, channel, units, net_revenue). Convert it to an Excel Table named `Orders` (or freeze the header in Sheets). Write the steps you took and the Table name.",
          [
            "Headers in row 1 only — no title row above inside the Table.",
            "Confirm order_date is a real date type, not text.",
          ],
          `Steps (Excel): enter headers + 5 data rows → select range → Ctrl/Cmd+T → My table has headers → Table Name = Orders.
Types: order_id Text or number consistently; order_date Date; units Number; net_revenue Number (2 decimals).
Sheets: freeze row 1; same headers; note “no Excel Table object”.`,
          "Any five clean rows with a named Table (or frozen header) and correct date/number types pass.",
        ),
        ex(
          "type-spot",
          "predict",
          "What is wrong with this column?",
          "A `net_revenue` column is left-aligned; `=SUM(Orders[net_revenue])` returns less than adding the visible figures by hand. What is the likely cause and the first fix?",
          ["Left align often means text.", "SUM skips text numbers."],
          "Some (or all) amounts are stored as text. Convert to numbers (Text to Columns, VALUE, or multiply by 1 after cleaning non-breaking spaces), then re-SUM and log the check.",
          "Type bugs are silent until you reconcile.",
          {
            expected: "Text-formatted amounts; coerce to number and re-sum.",
          },
        ),
        ex(
          "table-fix-header",
          "fix",
          "Fix a broken Table range",
          "Someone inserted a title row above headers and included a Grand Total row inside the Table. List two steps to restore a valid Table for analysis.",
          ["One header row only inside the Table.", "Totals live outside or in a pivot."],
          `1) Remove title row from Table range (or move title above Table); headers start row 1 of the Table.
2) Delete or move Grand Total row outside the Table body — keep only fact rows; use Table Total Row toggle only if you understand what it aggregates.`,
          "Title and total rows inside Tables poison structured references and filters.",
        ),
        ex(
          "format-complete-types",
          "complete",
          "Match type to column",
          "Complete: `order_id` → ___ type; `order_date` → ___; `net_revenue` → ___; `channel` → ___. Add one visual sign you check in Excel for revenue.",
          ["IDs can be text for leading zeros.", "Left align on numbers is a red flag."],
          `order_id → Text (or Number if no leading zeros — pick one and document).
order_date → Date.
net_revenue → Number (2 decimals).
channel → Text.
Check: revenue column right-aligned; spot one amount with comma thousands that still SUMs correctly.`,
          "Format follows type; type follows how you aggregate.",
        ),
        ex(
          "table-challenge-handoff",
          "challenge",
          "Hand off a clean Table",
          "You inherit `RAW_ORDERS` with merged header cells and currency symbols stored in cells. Write a five-line handoff note: Table name you will create, three type fixes, and one validation total you will run before Module 2 pivots.",
          ["Unmerge and strip symbols before SUM.", "Name the Table for structured refs."],
          `Handoff: create Table Orders_v1 from row 5 headers after unmerge; strip $ from net_revenue via multiply-by-1 column; parse order_date with DATEVALUE helper; channel TRIM+LOWER helper; validate sum(net_revenue) for week W09 = finance trusted 1.25M ± band before sharing pivots.`,
          "Analyst handoffs are validation logs plus a named Table, not “here’s the file.”",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Use Excel Tables (or a frozen-header discipline in Sheets) as the default data container.",
    "Unique, clear headers and one header row — no merged title inside the Table.",
    "Fix types before formatting; left-aligned numbers are a warning light.",
    "Name the Table; keep totals out of the raw fact table.",
  ],
  next: {
    id: "m02-formulas-maths-and-logic",
    connection: "Next: maths and logic formulas you will reuse on every analyst sheet.",
  },
});
