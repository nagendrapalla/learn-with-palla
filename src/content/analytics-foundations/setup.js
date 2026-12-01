// Analytics Foundations: Start here — spreadsheet, workbooks and how the course works.
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, warn, analogy, table, ex, pack } from "./_kit.js";

export default makeAnalyticsPage({
  id: "setup",
  number: 0,
  module: 0,
  kind: "setup",
  eyebrow: "Start here",
  packSlug: "setup",
  packTitle: "Analytics Foundations — setup",
  title: "Before you start: Excel, workbooks and how the course works",
  subtitle: "What you install, the practice workbooks and the weekly rhythm",
  introduction:
    "Every lesson in this course ends with practice you do in a spreadsheet on your own computer. This page gets you ready: pick Excel or Google Sheets, set up a practice folder, download the starter pack, and learn how lessons, exercises and the AI habit work here.",
  minutes: 12,
  objectives: [
    "Choose Excel or Google Sheets for this course and confirm it opens workbooks",
    "Create a practice folder and a blank workbook you will reuse",
    "Describe how lessons, exercises, hints and takeaways work on this site",
    "Use the AI habit: specify → draft → check → own",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Why you practise in a real spreadsheet",
      [
        lead(
          "Reading about metrics teaches you very little. Writing a definition, cleaning a column and drafting an insight teaches you a lot. That is why each lesson here is short and each one finishes with practice you do yourself.",
        ),
        p(
          "Nothing runs inside this website. You work in Excel or Google Sheets — the same tools you will use on the job before SQL or Python enter the picture. The course is written so both tools cover the ideas; where a feature is Excel-only, the lesson says so.",
        ),
        ul([
          t("What you need", "A computer, a free or paid spreadsheet app, and about twelve minutes for this page."),
          t("What it costs", "Nothing for the course. Excel for Microsoft 365 or a recent desktop Excel works. Google Sheets in a browser is free."),
          t("What you will not need yet", "SQL, Python, Power BI or a company dataset. Module 1 is thinking and definitions; Module 2 brings Excel skills."),
        ]),
      ],
      2,
    ),
    part(
      "tools",
      "Your tools",
      "1. Pick Excel or Google Sheets",
      [
        p(
          "Use whichever you already have. If you have both, prefer Excel for Microsoft 365 (or Excel 2021+) when a lesson uses XLOOKUP, dynamic arrays or Power Query. Google Sheets is fine for tables, formulas, pivots and most Module 1 written practice.",
        ),
        table(
          ["Prefer"],
          ["Closest match to many analyst jobs", "Excel for Microsoft 365"],
          ["Browser only, with a Google account", "Google Sheets"],
          ["Lesson says Excel-only (for example Power Query)", "Excel — or skip that step and note the idea"],
        ),
        h3("Quick check"),
        ol([
          "Open Excel or Google Sheets.",
          "Create a blank workbook and save it as `af-practice.xlsx` (or a Sheets file named AF practice).",
          "Type `=1+1` in a cell and confirm you see `2`.",
        ]),
        note(
          "Desktop Excel vs Excel on the web",
          "Either works for most of this course. Power Query and some chart options are stronger on the desktop app. If you only have Excel on the web, follow along and mark those steps for later.",
        ),
      ],
      3,
    ),
    part(
      "folder",
      "Folder",
      "2. Make a practice home",
      [
        p(
          "Keep course files in one place so later modules can point at the same workbooks. Create a folder named something like `learn-with-palla-af` on your computer (or a Drive folder for Sheets).",
        ),
        ul([
          t("af-practice", "Your scratch workbook for formulas, pivots and scratch tables."),
          t("metric-cards", "One sheet or tab per metric definition you write in Module 1."),
          t("validation-log", "A simple log of data-quality checks (you will build this in Lesson 6)."),
        ]),
        pack(
          "setup",
          "Setup practice pack",
          "Tiny sample orders CSV plus a regions table so you can prove Excel or Sheets opens course files. Later modules add dirty extracts, finance totals and A/B sheets.",
        ),
        note(
          "More packs later",
          "Each module overview also links its practice pack (metric templates in Module 1, dirty orders in Module 2, A/B sheets in Module 3, project bundle in Module 4).",
        ),
      ],
      2,
    ),
    part(
      "how",
      "How it works",
      "3. How lessons and exercises work",
      [
        p(
          "Each lesson is one page: a short explanation, worked examples, then exercises. Exercises are for you to do offline in your workbook or on paper. Hints unlock one at a time. Solutions stay collapsed until you choose to look.",
        ),
        ul([
          t("Predict / decide", "You choose or write an answer before peeking. Judging yourself is the point."),
          t("Build / complete", "You produce a metric card, table or short memo. Compare it to the sample solution."),
          t("I solved it", "A checkbox saved in this browser so you can see what is left when you return."),
        ]),
        p(
          "Reviews end with a quiz. Interview pages come later in their own module. Overview pages map a module; they do not replace the lessons.",
        ),
      ],
      2,
    ),
    part(
      "ai-habit",
      "AI habit",
      "4. The AI habit: specify → draft → check → own",
      [
        p(
          "You may use a general AI assistant for wording help. You may not let it own the answer. Every module repeats the same four steps so AI stays a tool, not a substitute for analyst judgement.",
        ),
        ol([
          t("Specify", "Write the business question, the metric definition or the check you need in your own words first."),
          t("Draft", "Optionally ask AI for a draft formula, definition or outline."),
          t("Check", "Reconcile against a trusted total, a hand example or the lesson’s criteria. Fix what is wrong."),
          t("Own", "Edit until you can explain every number and every claim out loud without the chat open."),
        ]),
        analogy(
          "Think of AI as a junior analyst who types fast and invents confidently. You are still the reviewer who signs the insight. The analogy breaks if you skip the check: speed without a reconciliation is how wrong dashboards ship.",
        ),
        ex(
          "habit-order",
          "predict",
          "Put the habit in order",
          "A teammate pastes a vague prompt into a chat (“make me KPIs for retail”) and copies the reply into a slide. Which step did they skip first, and what should they have done instead?",
          [
            "Name the four steps in order.",
            "Ask: did they write a business question before asking for KPIs?",
          ],
          "They skipped Specify (and Check). First write the decision and one candidate metric in their own words, then optionally ask AI to draft, then check definitions against data grain and a trusted total, then own the slide wording.",
          "Starting from a vague prompt trains you to accept generic metrics. Specifying first forces a decision and a definition you can defend.",
          { expected: "Skipped Specify (and Check). Write the decision + one metric first, then draft → check → own." },
        ),
      ],
      3,
    ),
  ],
  takeaways: [
    "Practise in Excel or Google Sheets on your machine — nothing runs on this site.",
    "Keep one practice folder and a scratch workbook for the whole course.",
    "Exercises are offline: try, use hints, then compare to the solution.",
    "AI habit: specify → draft → check → own. You still sign the insight.",
  ],
  next: {
    id: "m01-overview",
    connection: "Module 1 starts with how analysts think: questions, KPIs and data quality — before heavy Excel.",
  },
});
