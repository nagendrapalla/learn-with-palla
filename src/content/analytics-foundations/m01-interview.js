// Module 1 interview questions
import { makeAnalyticsPage, part, lead, ul, t, a, qa } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-interview",
  number: 0,
  module: 1,
  kind: "interview",
  eyebrow: "Module 1 · Interview questions",
  title: "Interview questions: Think like an analyst",
  subtitle: "Questions asked about metrics, KPIs and analytical thinking, with answers",
  introduction:
    "These are questions people are asked about Module 1 ideas in analyst interviews and stakeholder conversations. Cover each answer, say yours out loud, then open it to compare.",
  minutes: 15,
  objectives: [
    "Explain lifecycle, framing and metric vocabulary out loud",
    "Describe KPI trees and metric cards with a short example",
    "Talk about data quality and validation without jargon fog",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "How to use this page",
      [
        lead(
          "A good answer is short, correct and then stops. Aim for two or three sentences, add a tiny example if it helps, and be ready for the follow-up.",
        ),
        ul([
          t("Say it first", "Speaking exposes gaps that reading hides."),
          t("Mind the level", "Basic warm-ups; intermediate and advanced check why."),
          t("Admit limits", "“I’d confirm the grain with the data owner” is a strong honest answer."),
        ]),
      ],
    ),
    part(
      "basic",
      "Basic",
      "Basic questions",
      [
        qa(
          a("What is the analytics lifecycle you use?", "basic", [
            "A simple loop: Question → Metrics → Data → Analysis → Insight → Action.",
            "Each stage has a hand-off — for example a written decision before metrics, and an owner before you call the work done.",
          ]),
          a("What is the difference between a metric and a KPI?", "basic", [
            "A metric is any quantified measurement you track. A KPI is a metric chosen as a key indicator for a goal.",
            "If everything is a KPI, nothing is prioritised.",
          ]),
          a("What is grain?", "basic", [
            "Grain is what one row of a table represents — one order, one daily store-channel, one click.",
            "Wrong grain causes double-counting, especially with fees or attributes repeated on line items.",
          ]),
          a("What belongs on a metric definition card?", "basic", [
            "Name, purpose, grain, numerator, denominator (for rates), window, filters, source, owner and caveats.",
            "Without that, two analysts can both be “right” and disagree on the number.",
          ]),
        ),
      ],
      4,
    ),
    part(
      "intermediate",
      "Intermediate",
      "Intermediate questions",
      [
        qa(
          a("How do you turn a vague stakeholder ask into something analysable?", "intermediate", [
            "I rewrite it into decision, owner, deadline, constraints, success criteria and assumptions.",
            "I ask: if I can only answer one thing by the deadline, which decision does it change?",
          ]),
          a("What is a KPI tree and why use one?", "intermediate", [
            "It links a North Star outcome to drivers and levers the team can move, often with identities like Revenue ≈ Orders × AOV.",
            "It shows what to analyse when a KPI moves and stops vanity metrics with no path to the outcome.",
          ]),
          a("Why is averaging daily conversion rates a bad way to get a monthly rate?", "intermediate", [
            "It weights quiet and busy days equally. Monthly conversion should use monthly conversions divided by monthly visits (or a traffic-weighted approach).",
          ]),
          a("Give an example of a validation check you’d run before analysis.", "intermediate", [
            "Reconcile sum of revenue in my extract to finance’s trusted total for the same window and filters, and log expected vs observed with a status.",
            "I’d also check duplicate IDs at the claimed grain.",
          ]),
        ),
      ],
      5,
    ),
    part(
      "advanced",
      "Advanced",
      "Advanced questions",
      [
        qa(
          a("How do you handle two teams that disagree on “active users”?", "advanced", [
            "I facilitate a metric card: key action, window, filters and owner of definition changes.",
            "Until that’s agreed, I report both definitions labeled clearly rather than forcing one number.",
          ]),
          a("When would you push back on building a dashboard?", "advanced", [
            "When there’s no decision, no metric definitions, or no trusted data — a dashboard would become wallpaper.",
            "I offer a sharper question and a one-pager first, then automate once the definitions hold.",
          ]),
          a("How does the specify → draft → check → own habit change your use of AI?", "advanced", [
            "I write the question or definition first, optionally draft with AI, then reconcile against data or a hand example, and only then put my name on the insight.",
            "AI is a fast junior analyst — I’m still the reviewer.",
          ]),
          a("Walk through a short retail example from question to action.", "advanced", [
            "Question: add weekend staff if fulfilment is slow? Metrics: median hours to ship and SLA %. Data: orders at order grain excluding cancellations. Analysis: vs last month and by warehouse. Insight: Warehouse B weekend misses. Action: temporary cover with a follow-up SLA metric.",
          ]),
        ),
      ],
      4,
    ),
  ],
  takeaways: [
    "Lifecycle and framing beat jumping to charts.",
    "KPI vs metric, grain and metric cards are interview staples.",
    "Validation and AI-check habits show maturity.",
  ],
  references: [
    { title: "Module 1 lessons", author: "Analytics Foundations", note: "Lifecycle through case studies." },
  ],
  next: {
    id: "m02-interview",
    connection: "Next: interview questions on Excel for analyst work.",
  },
});

