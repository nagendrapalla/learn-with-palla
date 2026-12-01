// Module 2 · Lesson 10: Text and date functions
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, code, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-text-and-date-functions",
  number: 10,
  module: 2,
  eyebrow: "Lesson 10 · Module 2",
  title: "Text and date functions",
  subtitle: "Excel for analyst work",
  introduction:
    "Exports arrive with messy strings and awkward dates. This lesson covers the text and date functions analysts use to normalise keys, parse fields and align metrics to the right window.",
  minutes: 15,
  objectives: [
    "Trim, clean and change case for join keys",
    "Split and extract pieces with LEFT/RIGHT/MID or TEXTSPLIT/TEXTBEFORE where available",
    "Build and compare dates with DATE, YEAR, MONTH, WEEKDAY and EOMONTH",
    "Align a metric window to a timezone/calendar note on the metric card",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Strings and calendars are data too",
      [
        lead(
          "A VLOOKUP that “randomly” fails is often a trailing space. A weekly metric that disagrees with finance is often a week-start or timezone mismatch. Fix text and dates before you blame the model.",
        ),
      ],
    ),
    part(
      "text",
      "Text",
      "Text functions you will reuse",
      [
        code(
          `=TRIM(A2)                // strip outer spaces
=CLEAN(A2)               // remove non-printables (Excel)
=UPPER(TRIM(A2))         // stable join key
=LOWER([@channel])
=LEFT([@order_id],2)
=RIGHT([@sku],4)
=TEXTBEFORE([@email],"@")   // Microsoft 365
=TEXTAFTER([@email],"@")
=SUBSTITUTE([@sku],"-","")`,
          "text",
          { filename: "text.txt" },
        ),
        ul([
          t("Keys", "Normalise with TRIM + consistent case before lookups."),
          t("Sheets", "TRIM, LOWER/UPPER, LEFT/RIGHT/MID, SUBSTITUTE, SPLIT are the workhorses."),
          t("Do not destroy meaning", "Keep original columns; write cleaned values to helper columns."),
        ]),
      ],
      4,
    ),
    part(
      "dates",
      "Dates",
      "Date functions and windows",
      [
        h3("Build, extract, window"),
        code(
          `=DATE(2026,3,1)
=YEAR([@order_date])
=MONTH([@order_date])
=WEEKDAY([@order_date],2)    // 1=Mon … 7=Sun with return_type 2
=EOMONTH([@order_date],0)  // month end
=[@order_date]-WEEKDAY([@order_date],2)+1  // week starting Monday`,
          "text",
          { filename: "dates.txt" },
        ),
        ul([
          t("Store as dates", "Display format is separate from the underlying serial value."),
          t("Week definition", "Write “week starts Monday, shop TZ” on the metric card — then match formulas to it."),
          t("TEXT for labels only", "`=TEXT([@order_date],\"YYYY-WN\")` is for display; aggregate on real dates."),
        ]),
        note(
          "AI habit",
          "Specify the clean rule and week definition first. Draft a formula. Check on a known calendar date (for example a Monday). Own the helper column.",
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
          "clean-key",
          "build",
          "Normalise a channel key",
          "Suppose channel values arrive as ` Paid `, `paid`, `PAID`. Write a helper formula that yields `paid` for all three, and say why you keep the original column.",
          ["TRIM then LOWER (or UPPER) is enough here.", "Never overwrite the raw export column."],
          `=LOWER(TRIM([@channel]))
Keep the original column for audit; lookups and pivots use the helper (for example channel_norm).`,
          "Stable keys beat clever one-off fixes in the pivot.",
        ),
        ex(
          "week-start",
          "predict",
          "Which week bucket?",
          "Your metric card says weeks start Monday. `order_date` is Wednesday 2026-03-04. Which date should `week_start` show if you use `order_date - WEEKDAY(order_date,2) + 1`?",
          ["WEEKDAY with return_type 2 gives Mon=1…Sun=7.", "Wednesday is 3, so subtract 2 days."],
          "2026-03-02 (Monday). Wednesday (3) → subtract 2 → Monday 2 March 2026.",
          "Always test week logic on a known weekday.",
          { expected: "2026-03-02 (Monday)" },
        ),
        ex(
          "trim-fix-lookup",
          "fix",
          "Fix the failed match",
          "XLOOKUP on `store_id` returns #N/A for \"042\" (text) when the dimension table has 42 (number). One sentence cause and one helper-column fix.",
          ["Keys must match type and padding.", "TEXT or VALUE to align."],
          `Cause: text "042" ≠ numeric 42 in an exact match.
Fix: helper column store_key = TEXT([@store_id],"000") on both sides (or VALUE both to number) then lookup on store_key; keep raw store_id for audit.`,
          "Most lookup fires are key hygiene, not XLOOKUP bugs.",
        ),
        ex(
          "eomonth-complete",
          "complete",
          "Complete the month filter",
          "Metric window = calendar month of March 2026. Complete start and end formulas (Excel style): start = ___ ; end exclusive = ___ using EOMONTH or equivalent.",
          ["Month start is first day.", "Exclusive end is first day next month or EOMONTH+1."],
          `start = DATE(2026,3,1)
end exclusive = EOMONTH(DATE(2026,3,1),0)+1  (i.e. 2026-04-01) OR DATE(2026,4,1) for < end filter.`,
          "Half-open date windows prevent off-by-one day drops at month end.",
        ),
        ex(
          "parse-challenge-messy",
          "challenge",
          "Parse three date texts",
          "Column shows `03/04/2026`, `2026-03-04`, `4 Mar 26`. Describe a helper-column strategy (functions named) to get one true Date type without overwriting raw, and one row you would spot-check.",
          ["Split strategies by pattern.", "Log ambiguous US/EU dates."],
          `Add column date_parsed: IF pattern is ISO use DATEVALUE; for 03/04/2026 document assumption (US = Mar 4) and parse with DATE or Text to Columns once; for "4 Mar 26" use DATEVALUE after substituting century if needed; spot-check 2026-03-04 (known Wednesday) → week_start Monday 2026-03-02 per lesson formula.`,
          "Mixed date text is a validation-log row, not a single magic formula.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "TRIM/CLEAN/case functions protect join keys — keep raw columns.",
    "Parse with LEFT/RIGHT/MID or TEXTBEFORE/AFTER; prefer helper columns.",
    "Dates are values; formats are display. Align week/month logic to the metric card.",
    "Test week-start formulas on a day of week you know.",
  ],
  next: {
    id: "m02-lookups-xlookup-index-match-fallback",
    connection: "Next: bring dimensions in with XLOOKUP, and INDEX/MATCH when you need a fallback.",
  },
});
