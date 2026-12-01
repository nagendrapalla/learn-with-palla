// Module 2 · Lesson 11: Lookups
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, warn, code, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-lookups-xlookup-index-match-fallback",
  number: 11,
  module: 2,
  eyebrow: "Lesson 11 · Module 2",
  title: "Lookups: XLOOKUP and INDEX/MATCH fallback",
  subtitle: "Excel for analyst work",
  introduction:
    "Analysts constantly attach dimensions: channel → manager, SKU → category, store → region. This lesson standardises on XLOOKUP, with INDEX/MATCH (and Sheets VLOOKUP/XLOOKUP) as fallbacks when you must.",
  minutes: 15,
  objectives: [
    "Write an XLOOKUP with if_not_found and exact match",
    "Explain when VLOOKUP breaks (left lookup, insert columns)",
    "Fall back to INDEX/MATCH for older Excel",
    "Guard lookups with clean keys and duplicate checks",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Lookup is a join in a cell",
      [
        lead(
          "Treat a lookup like a join: clean keys on both sides, know the grain of the lookup table, and decide what happens when a key is missing. Guessing with approximate match is how silent wrong regions appear.",
        ),
      ],
    ),
    part(
      "xlookup",
      "XLOOKUP",
      "XLOOKUP as the default",
      [
        code(
          `=XLOOKUP([@region_code], Regions[code], Regions[name], "UNKNOWN")
=XLOOKUP(A2, SKUs[sku], SKUs[category], "missing", 0)
// signature (common): XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])
// match_mode 0 = exact (prefer this for IDs)`,
          "text",
          { filename: "xlookup.txt" },
        ),
        ul([
          t("Why not VLOOKUP", "VLOOKUP needs the return column to the right of the key and breaks when someone inserts a column."),
          t("Sheets", "XLOOKUP exists in modern Sheets; otherwise INDEX/MATCH or VLOOKUP with care."),
          t("if_not_found", "Always set a visible sentinel (`missing`, `UNKNOWN`) so gaps show up in pivots."),
        ]),
        warn(
          "Duplicate keys",
          "If the lookup table has two rows for one code, XLOOKUP returns the first match. Dedupe or aggregate the dimension table first — and log it.",
        ),
      ],
      5,
    ),
    part(
      "fallback",
      "Fallback",
      "INDEX/MATCH when XLOOKUP is missing",
      [
        h3("Classic pattern"),
        code(
          `=IFERROR(INDEX(Regions[name], MATCH([@region_code], Regions[code], 0)), "UNKNOWN")
// MATCH … 0 means exact
// Works on older Excel; direction-independent unlike VLOOKUP`,
          "text",
          { filename: "index-match.txt" },
        ),
        note(
          "AI habit",
          "Specify the key, return field and missing behaviour. Draft XLOOKUP. Check two known keys and one missing key. Own the sentinel value you choose.",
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
          "write-xlookup",
          "build",
          "Attach a region name",
          "Create a small `Regions` table with codes N, S, E, W and names. On Orders (or a new sheet), add `region_code` values and a `region_name` column via XLOOKUP (or INDEX/MATCH). Include one bad code that should show your sentinel.",
          ["Exact match only.", "Show the formula and the sentinel you chose."],
          `Regions: N→North, S→South, E→East, W→West
=XLOOKUP([@region_code], Regions[code], Regions[name], "UNKNOWN")
Bad code XX → UNKNOWN`,
          "A visible missing sentinel is part of the answer, not optional polish.",
        ),
        ex(
          "vlookup-trap",
          "predict",
          "Why did VLOOKUP break?",
          "A sheet uses `=VLOOKUP(A2, Dim!A:C, 3, FALSE)`. Someone inserts a new column at Dim!B. What happens to the results, and what would XLOOKUP have done differently?",
          ["VLOOKUP’s column index is positional.", "XLOOKUP binds to a return array, not a column number."],
          "VLOOKUP still returns “column 3”, which is now a different field — silent wrong data. XLOOKUP returns the named/selected return array, so inserting a column beside it does not shift the mapping the same way.",
          "Prefer XLOOKUP (or INDEX/MATCH) over hard-coded VLOOKUP column indexes.",
          {
            expected:
              "VLOOKUP column index now points at the wrong field; XLOOKUP targets the return range explicitly.",
          },
        ),
        ex(
          "xlookup-fix-match",
          "fix",
          "Fix approximate match",
          "Formula: `=XLOOKUP([@sku], Products[sku], Products[price], , 1)` returns wild prices. What is wrong and what argument should change?",
          ["Last argument 1 = approximate sorted.", "Exact match is default 0/FALSE."],
          `Wrong: match_mode 1 (approximate) on unsorted SKU list.
Fix: use match_mode 0 (exact) or omit for exact; ensure Products[sku] unique at lookup grain.`,
          "Approximate match belongs on sorted numeric tiers, not SKU keys.",
        ),
        ex(
          "index-match-complete",
          "complete",
          "Complete INDEX/MATCH",
          "Fill: `=INDEX(Regions[name], MATCH([@region_code], Regions[code], 0))` — state what the `0` means and where you put an if-not-found sentinel if MATCH fails.",
          ["MATCH 0 = exact.", "Wrap IFERROR or IFNA for sentinel."],
          `MATCH(..., 0) = exact match on region_code.
Sentinel pattern: =IFNA(INDEX(..., MATCH(...,0)), "UNKNOWN") or IFERROR wrapping the whole expression.`,
          "INDEX/MATCH error handling is as important as the match mode.",
        ),
        ex(
          "lookup-challenge-grain",
          "challenge",
          "Duplicate keys in dimension",
          "Regions table has duplicate `code` “E” with two names. Orders get random names from XLOOKUP. Describe detection (one formula idea) and resolution before analysis.",
          ["COUNTIF on dimension keys.", "Dedupe rule in Power Query or validation fail."],
          `Detection: COUNTIF(Regions[code], [@code])>1 flag on dimension, or pivot count of code >1.
Resolution: fail validation log until deduped (keep latest effective date); rebuild lookup; log pass with rule documented.`,
          "Lookups hide dimension grain problems until revenue is sliced wrong.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Default to XLOOKUP with exact match and a clear if_not_found value.",
    "Clean keys and unique dimension grains before looking up.",
    "INDEX/MATCH is the fallback on older Excel; avoid fragile VLOOKUP indexes.",
    "Duplicate dimension keys make “first match” bugs — dedupe first.",
  ],
  next: {
    id: "m02-cleaning-with-functions-and-power-query",
    connection: "Next: clean messy extracts with formulas and Power Query.",
  },
});
