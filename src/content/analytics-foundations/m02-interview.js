// Module 2 interview questions
import { makeAnalyticsPage, part, lead, ul, t, a, qa } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m02-interview",
  number: 0,
  module: 2,
  kind: "interview",
  eyebrow: "Module 2 · Interview questions",
  title: "Interview questions: Excel for analyst work",
  subtitle: "Questions asked about Excel for analyst work, with answers",
  introduction:
    "These questions cover Tables, formulas, lookups, cleaning, pivots, reporting and reconciliation. Say your answer out loud first, then compare.",
  minutes: 18,
  objectives: [
    "Explain Excel Tables, types and core formulas clearly",
    "Describe XLOOKUP vs VLOOKUP and pivot traps",
    "Talk through a one-page report and a reconciliation bridge",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "How to use this page",
      [
        lead(
          "Interviewers often ask you to narrate how you’d build something in Excel — process and checks matter as much as function names.",
        ),
        ul([
          t("Say it first", "Then open the answer."),
          t("Name the check", "Mention types, Grand Total reconcile, or sentinels for misses."),
          t("Sheets vs Excel", "Say what you’d do if Power Query isn’t available."),
        ]),
      ],
    ),
    part(
      "basic",
      "Basic",
      "Basic questions",
      [
        qa(
          a("Why use an Excel Table instead of a plain range?", "basic", [
            "Tables auto-expand, support structured references, and make stable PivotTable sources as rows grow.",
            "They also keep headers and filters with the data.",
          ]),
          a("What does left-aligned revenue often mean?", "basic", [
            "Numbers stored as text. SUM can skip them, so totals look too low until you coerce types.",
          ]),
          a("When do you use IF or IFS as an analyst?", "basic", [
            "To create helper flags or buckets — for example revenue bands — instead of burying nested logic in a chart.",
            "I prefer helper columns I can audit.",
          ]),
          a("Name three text functions you’d use when cleaning keys.", "basic", [
            "TRIM to strip spaces, LOWER or UPPER for consistent case, and SUBSTITUTE or TEXTBEFORE/TEXTAFTER to reshape IDs or emails.",
            "I keep the raw column and write cleaned values beside it.",
          ]),
          a("What is XLOOKUP used for?", "basic", [
            "To return a value from a dimension table by key — for example region code to region name — with exact match and an if_not_found sentinel.",
          ]),
        ),
      ],
      5,
    ),
    part(
      "intermediate",
      "Intermediate",
      "Intermediate questions",
      [
        qa(
          a("Why is VLOOKUP fragile compared with XLOOKUP?", "intermediate", [
            "VLOOKUP needs the return column to the right of the key and uses a positional column index, so inserting a column can silently return the wrong field.",
            "XLOOKUP points at a return array explicitly and can look either direction.",
          ]),
          a("How do you avoid counting instead of summing in a PivotTable?", "intermediate", [
            "I read the value field label — Count of vs Sum of — and set Value Field Settings to Sum.",
            "If it keeps counting, I fix blanks/text types on the source measure.",
          ]),
          a("When do you reach for Power Query vs helper formulas?", "intermediate", [
            "Helpers for small one-offs where I want raw beside clean. Power Query when the same export refreshes weekly and needs many repeatable steps.",
            "On Sheets-only setups I stick to formulas or import tools and document the steps.",
          ]),
          a("What goes on a one-page weekly report?", "intermediate", [
            "Headline KPI vs comparison, a driver view, a segment view, an owned action, and a footer with definitions, validation status and as-of time.",
            "Detail pivots stay on appendix sheets.",
          ]),
          a("What is a reconciliation bridge?", "intermediate", [
            "A short layout from trusted total → extract total → documented adjustments → analysis total → difference and status.",
            "It makes gaps visible before a report goes out.",
          ]),
        ),
      ],
      6,
    ),
    part(
      "advanced",
      "Advanced",
      "Advanced questions",
      [
        qa(
          a("How would you design a pivot for “should we cut paid spend?”", "advanced", [
            "Filter to the decision window, put channel on rows, sum net revenue and units or orders, and keep the first pass narrow.",
            "I’d reconcile the Grand Total to SUM on the Table with the same filter before charting.",
          ]),
          a("Your reconcile is off by 3% after known filters and the deck is due. What do you do?", "advanced", [
            "I mark fail, escalate to the owner, and either delay or send only with an explicit accepted caveat — I don’t silently ship.",
            "Speed doesn’t outrank trust on material revenue gaps.",
          ]),
          a("How do you handle duplicate keys in a lookup dimension?", "advanced", [
            "XLOOKUP returns the first match, which can be wrong. I dedupe or aggregate the dimension to the right grain first and log the rule.",
          ]),
          a("Explain week-start logic for a metric card that says weeks start Monday.", "advanced", [
            "I compute week_start from the date so Monday maps to itself — for example date − WEEKDAY(date,2) + 1 with return_type 2 — and I test on a known Wednesday.",
            "The formula must match the timezone and week rule on the card.",
          ]),
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Tables, types and structured references are fundamentals.",
    "XLOOKUP, pivot Sum vs Count and reconcile bridges show practice.",
    "Report structure and fail-closed reconcilations show judgement.",
  ],
  references: [
    { title: "Module 2 lessons", author: "Analytics Foundations", note: "Tables through reconciliation." },
  ],
  next: {
    id: "m03-interview",
    connection: "Next: interview questions on reasoning with numbers.",
  },
});

