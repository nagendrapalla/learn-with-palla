// Module 1 · Lesson 5: Metric definitions
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, table, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-metric-definitions-numerator-denominator",
  number: 5,
  module: 1,
  eyebrow: "Lesson 5 · Module 1",
  title: "Metric definitions: numerator, denominator, window and filters",
  subtitle: "Think like an analyst",
  introduction:
    "A metric without a definition is a rumour. This lesson gives you a metric card: numerator, denominator, time window, filters and grain — so two people can reproduce the same number.",
  minutes: 15,
  objectives: [
    "List the fields of a metric definition card",
    "Write numerator, denominator, window and filters for a rate metric",
    "Spot ambiguous definitions in stakeholder language",
    "Record owner and caveats on the card",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Same name, different number",
      [
        lead(
          "“Active users” can mean anyone who logged in, anyone who completed a key action, or anyone who was not churned on paper. Until you write the definition, every meeting is a negotiation about ghosts.",
        ),
        p("Metric cards are boring on purpose. Boring is how finance, product and ops stop arguing."),
      ],
    ),
    part(
      "card",
      "The card",
      "Fields of a metric card",
      [
        table(
          ["What to write"],
          ["Name", "Stable name the org will use"],
          ["Purpose", "Decision or KPI tree node it serves"],
          ["Grain", "What one unit in the metric counts"],
          ["Numerator", "Who/what is counted on top"],
          ["Denominator", "Who/what is counted on the bottom (for rates)"],
          ["Window", "Calendar day, rolling 7/28 days, cohort week…"],
          ["Filters", "Includes/excludes (tests, internal, cancelled…)"],
          ["Source", "System or table of truth"],
          ["Owner", "Who approves definition changes"],
          ["Caveats", "Known biases, delays, partial coverage"],
        ),
        h3("Example: checkout conversion"),
        ul([
          t("Numerator", "Orders with status paid in the window"),
          t("Denominator", "Sessions that reached checkout start in the window"),
          t("Window", "Calendar week Monday–Sunday, shop timezone"),
          t("Filters", "Exclude staff accounts and sandbox traffic"),
          t("Grain note", "Session-based; one person can appear in many sessions"),
        ]),
        note(
          "Counts vs rates",
          "A count may only need numerator + window + filters. Still write grain and source. Rates always need a denominator that matches the same population logic.",
        ),
      ],
      5,
    ),
    part(
      "ambiguity",
      "Ambiguity",
      "Phrases that need a card",
      [
        ul([
          t("“Retention”", "Day-1? Week-4? Revenue retention? User retention?"),
          t("“Engagement”", "Almost never a metric until you name the action."),
          t("“Revenue”", "Gross, net, refunds, tax, shipping, recognised when?"),
          t("“On-time”", "Promise date vs customer expectation vs carrier scan?"),
        ]),
        note(
          "AI habit",
          "Specify the decision and draft the card fields yourself first. Ask AI to pressure-test missing filters. Check with a hand-counted toy example. Own the card you publish.",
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
          "write-card",
          "build",
          "Write a metric card",
          "Stakeholder wants “weekly active users” for a mobile app. Fill a metric card (all fields). State at least two assumptions.",
          [
            "Pick one activity that means “active” for this product.",
            "Window and timezone matter for “weekly.”",
          ],
          `Name: Weekly Active Users (WAU)
Purpose: North Star input for growth reviews; decide whether activation experiments continue.
Grain: unique user_id
Numerator: count distinct user_id with ≥1 “key action” (app: completed lesson start) in the window
Denominator: n/a (count metric)
Window: rolling 7 days ending yesterday 00:00 UTC
Filters: exclude internal/@company emails; exclude deleted accounts; include only production builds
Source: events.lesson_started in warehouse
Owner: Head of Product Analytics
Caveats: users on web-only are out of scope; timezone is UTC not local; shared devices under-count people
Assumptions: lesson_started is logged reliably; one account ≈ one person for this stage.`,
          "Any complete card with a concrete key action, window and filters beats a vague “users who opened the app.”",
        ),
        ex(
          "fix-definition",
          "predict",
          "What is missing?",
          "Definition draft: “Conversion = orders / visits.” Name three missing pieces that will make two analysts disagree.",
          ["Think window, filters, and what a visit or order means.", "Grain and timezone often hide here too."],
          "Examples: time window and timezone; whether visits are sessions or users; which orders count (paid vs created, refunds); bot/staff filters; which pages count as a visit.",
          "Short formulas hide the fights. The card makes them explicit.",
          {
            expected:
              "Missing window/timezone, visit vs user definition, order status/filters (and similar).",
          },
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Every important metric gets a card: numerator, denominator, window, filters, grain, source, owner.",
    "Ambiguous words (retention, engagement, revenue) are invitations to write definitions.",
    "Counts still need grain, window and filters.",
    "Publish the card before you automate the dashboard.",
  ],
  next: {
    id: "m01-data-types-quality-and-a-validation-log",
    connection: "Next: check the data behind the definition — types, quality and a validation log.",
  },
});
