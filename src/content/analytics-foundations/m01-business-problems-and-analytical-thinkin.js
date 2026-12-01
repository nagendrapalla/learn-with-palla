// Module 1 · Lesson 2: Business problems and analytical thinking
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, pair, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m01-business-problems-and-analytical-thinkin",
  number: 2,
  module: 1,
  eyebrow: "Lesson 2 · Module 1",
  title: "Business problems and analytical thinking",
  subtitle: "Think like an analyst",
  introduction:
    "Good analysis starts with a problem worth solving. This lesson shows how to rewrite stakeholder requests into decisions, constraints and success criteria — before you open a spreadsheet.",
  minutes: 15,
  objectives: [
    "Tell a decision question from a curiosity question",
    "Rewrite a vague request into problem, owner, deadline and constraints",
    "List assumptions and risks before analysis",
    "Choose a “good enough” answer for the time available",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Analysis is a service to a decision",
      [
        lead(
          "Data does not create value by existing. It creates value when someone changes a plan because of what the data showed. Your first skill is hearing the decision hiding inside a messy ask.",
        ),
        p(
          "Curiosity questions are fine for exploration. Decision questions earn priority when time is short. Analysts who cannot tell them apart drown in ad-hoc pulls.",
        ),
      ],
    ),
    part(
      "framing",
      "Framing",
      "A framing sheet you can reuse",
      [
        ul([
          t("Decision", "What will someone do differently if we answer well?"),
          t("Owner", "Who decides, and who will do the work afterward?"),
          t("Deadline", "When is the answer useless if it arrives late?"),
          t("Constraints", "Budget, tools, privacy, sample size, politics."),
          t("Success", "What does a good answer look like — directionally right, or precise?"),
          t("Assumptions", "What are we taking as true until proven otherwise?"),
        ]),
        pair(
          "Sounds like curiosity",
          ["“Show me all engagement metrics.”", "“Can we explore churn?”", "“Interesting if we slice by city?”"],
          "Sounds like a decision",
          [
            "“Should we pause Campaign B on Friday?”",
            "“Do we hire two more support agents this month?”",
            "“Is Warehouse B missing SLA badly enough to add weekend shifts?”",
          ],
        ),
        note(
          "Push back kindly",
          "Try: “If I can only answer one thing by Thursday, which decision does it need to change?” Most stakeholders relax when you offer a sharp alternative instead of a no.",
        ),
      ],
      4,
    ),
    part(
      "thinking",
      "Thinking moves",
      "Analytical thinking moves",
      [
        h3("Compare, decompose, counterfactual"),
        ul([
          t("Compare", "Versus last period, target, peer group or holdout — never a naked number."),
          t("Decompose", "Break a metric into parts (volume × rate, or segment mix) to find the driver."),
          t("Counterfactual", "What would we expect if nothing had changed? What else could explain the move?"),
        ]),
        p(
          "You will practise these with Excel in later modules. Here, the point is to choose the move before you choose the chart.",
        ),
        note(
          "AI habit",
          "Specify the framing sheet first. Draft a rewrite with AI if you want. Check that the decision and owner are still real people. Own the question you commit to answer.",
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
          "frame-request",
          "build",
          "Rewrite the ask",
          "Stakeholder: “Our NPS dipped. Can you dig into the data and present something Monday?” Fill a framing sheet (Decision, Owner, Deadline, Constraints, Success, Assumptions). Invent plausible details and label them as assumptions.",
          [
            "NPS dipped is a symptom. Ask what decision Monday’s meeting needs.",
            "Success might be “top 2 drivers with evidence,” not “full root cause.”",
          ],
          `Decision: Whether to prioritise product fix A vs support staffing before the next release (assumption: Monday forum chooses between those levers).
Owner: Head of CX decides; product and support leads execute.
Deadline: Monday 10:00 stand-up — after that the sprint is locked.
Constraints: Only survey comments + ticket tags for 90 days; no call audio; analyst has 4 hours.
Success: Ranked drivers with example comments and a recommended lever; precision secondary to clear action.
Assumptions: Dip is real (not a survey outage); respondents represent active users; ticket tags are mostly correct.`,
          "A strong rewrite names a Monday decision, an owner, a time box and honest constraints. “Dig into NPS” alone is not framed.",
        ),
        ex(
          "decision-or-curiosity",
          "predict",
          "Decision or curiosity?",
          "Which of these should jump the queue when you have two hours left today? (A) “Build a slide with every region’s sales for interest.” (B) “Tell me if we should restock SKU-14 before Friday’s promotion.” Why?",
          ["Ask which answer changes a plan this week.", "Restocking has a deadline and an owner."],
          "B — it is a decision with a deadline. A is curiosity (or reporting) unless someone names a decision the slide changes.",
          "Queue by decision urgency, not by how easy the pull looks.",
          { expected: "B — restock decision with a Friday deadline beats an open-ended regional gallery." },
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Rewrite requests into decision, owner, deadline, constraints, success and assumptions.",
    "Prioritise decision questions over open curiosity when time is scarce.",
    "Pick a thinking move (compare, decompose, counterfactual) before a chart.",
    "Kind pushback offers a sharper question, not a blank refusal.",
  ],
  next: {
    id: "m01-kpis-metrics-dimensions-measures-grain",
    connection: "Next: the vocabulary of measurement — KPIs, metrics, dimensions, measures and grain.",
  },
});
