// Module 3 · Lesson 19: Reading an experiment or A/B result
import { makeAnalyticsPage, part, p, lead, h3, ul, ol, t, note, warn, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-reading-an-experiment-or-ab-result",
  number: 19,
  module: 3,
  eyebrow: "Lesson 19 · Module 3",
  title: "Reading an experiment or A/B result",
  subtitle: "Reason with numbers",
  introduction:
    "You do not need to design every test to read one well. This lesson is a checklist for A/B readouts: what was randomised, what metric was primary, whether the result is decision-ready, and what to distrust.",
  minutes: 15,
  objectives: [
    "List the fields of a trustworthy experiment readout",
    "Separate primary metric from mining secondary metrics",
    "Spot peeking, imbalance and novelty effects at a glance",
    "Recommend ship / iterate / stop with caveats",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Read the design before the p-value",
      [
        lead(
          "A green “significant” badge on a dashboard is not a decision. First ask: who was randomised, what was the pre-registered primary metric, how long did it run, and what else moved?",
        ),
      ],
    ),
    part(
      "checklist",
      "Checklist",
      "Readout checklist",
      [
        ol([
          "Hypothesis and primary metric (pre-declared).",
          "Unit of randomisation (user, session, store) and assignment method.",
          "Sample size / runtime vs plan; any early stopping?",
          "Guardrails: latency, refunds, complaints — did they break?",
          "Effect size + uncertainty (not only a yes/no star).",
          "Segments: pre-declared only, or clearly labeled exploratory.",
          "Decision: ship, iterate, or stop — with owner.",
        ]),
        warn(
          "Peeking",
          "Checking every day and stopping at the first blip inflates false wins. If the platform peeked, treat borderline results as weaker evidence.",
        ),
        h3("Primary vs secondary"),
        p(
          "Secondary metrics inform risk and mechanism. They do not get a free “also significant so ship” unless the design said so. Fishing across twenty metrics will find stars by chance.",
        ),
      ],
      5,
    ),
    part(
      "call",
      "Call",
      "Making the call",
      [
        ul([
          t("Ship", "Primary clears the decision threshold; guardrails OK; effect size worth the cost."),
          t("Iterate", "Directionally interesting but underpowered, or UX issues in qualitative feedback."),
          t("Stop", "Flat/negative primary, or guardrail breach."),
        ]),
        note(
          "AI habit",
          "Specify the primary metric and threshold first. Draft a readout summary. Check n, runtime and guardrails on the actual report. Own ship/iterate/stop — do not outsource the call.",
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
          "readout-grade",
          "build",
          "Grade this readout",
          "Report: “Button colour test — 14 secondary metrics, 2 are significant (p<0.05), we peeked daily and stopped on day 4 when one lit up. Primary signup rate +0.1 pp (n small). Ship?” Write a grade (trust low/med/high) and a recommended call with reasons.",
          ["Primary is weak.", "Peeking + many secondaries are red flags."],
          `Trust: low.
Call: do not ship on this evidence — iterate or re-run.
Reasons: early stop after peeking; multiple unadjusted secondaries; primary effect tiny and underpowered; colour change unlikely to be worth engineering/brand cost without a solid primary win.`,
          "Process quality matters as much as the point estimate.",
        ),
        ex(
          "primary-first",
          "predict",
          "What do you ask first?",
          "A stakeholder says “the experiment won on revenue.” What single clarifying question should you ask before celebrating?",
          ["Was revenue the primary metric?", "Pre-declared vs found in exploration."],
          "Was revenue the pre-declared primary metric (and at what grain/window), or did we find it among many secondaries after looking?",
          "Primary metric discipline prevents story shopping.",
          {
            expected: "Was revenue the pre-declared primary (definition/window), or exploratory?",
          },
        ),
        ex(
          "peek-fix",
          "fix",
          "Fix the stopping rule",
          "Plan: “Stop when p<0.05 any day.” Test ran 20 days with daily looks. Explain why reported winner trust is low and state a better stopping rule in one line.",
          ["Optional stopping inflates false positives.", "Pre-declared fixed horizon or sequential methods."],
          `Daily peeking lets noise cross 0.05 by chance — low trust in “winner.”
Better: pre-declared sample size / calendar stop + primary metric analysed once (or proper sequential plan).`,
          "Methodology beats the green arrow on the dashboard.",
        ),
        ex(
          "ab-complete-readout",
          "complete",
          "Complete the readout header",
          "Fill: Primary: ___ | Analysis window: ___ | Sample: ___ per arm | Guardrails checked: ___ | Decision: ___ against threshold ___.",
          ["Copy from metric card.", "Threshold is business, not p-value alone."],
          `Primary: signup conversion (card v3) | Window: fixed 14-day post-assign | Sample: 50k per arm | Guardrails: page load error rate, revenue per user | Decision: ship if ≥+0.5 pp primary and guardrails green vs threshold card.`,
          "A complete header prevents slide-ready p-hacking.",
        ),
        ex(
          "experiment-challenge-ship",
          "challenge",
          "Ship with weak primary",
          "Primary +0.05 pp CI barely above 0; two of five secondaries “significant”; brand team loves the visual. Write ship / iterate / stop recommendation with two evidence reasons and one process reason.",
          ["Primary drives decision.", "Multiplicity and peeking."],
          `Recommend iterate/re-run — primary lift trivial vs MDE; secondaries unadjusted (multiplicity); if any peeking occurred, even “significant” secondaries are exploratory only.
Process: no ship without powered primary and pre-declared analysis.`,
          "Experiments serve decisions, not designers’ pride.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Read design and primary metric before celebrating significance.",
    "Peeking and metric fishing weaken evidence.",
    "Use effect size, guardrails and cost — not stars alone.",
    "Ship / iterate / stop needs an owner and written caveats.",
  ],
  next: {
    id: "m03-checking-a-simple-comparison-in-excel",
    connection: "Next: check a simple comparison yourself in Excel with the habits from this module.",
  },
});
