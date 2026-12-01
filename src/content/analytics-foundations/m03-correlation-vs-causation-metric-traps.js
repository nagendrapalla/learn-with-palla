// Module 3 · Lesson 18: Correlation vs causation and metric/chart traps
import { makeAnalyticsPage, part, p, lead, h3, ul, t, note, pair, ex } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-correlation-vs-causation-metric-traps",
  number: 18,
  module: 3,
  eyebrow: "Lesson 18 · Module 3",
  title: "Correlation vs causation and metric/chart traps",
  subtitle: "Reason with numbers",
  introduction:
    "Two lines moving together is not a reason to spend money. This lesson separates association from cause, and catalogues metric and chart traps that show up in weekly reviews.",
  minutes: 15,
  objectives: [
    "State correlation vs causation in one clear contrast",
    "List confounders and alternative explanations",
    "Spot vanity metrics, ratio traps and mix shifts",
    "Reject chart tricks that exaggerate a story",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "Association is a clue, not a verdict",
      [
        lead(
          "Ice cream sales and drowning rise together in summer. The confounder is heat — not a mandate to ban cones. Analyst language should keep that humility when someone wants to “drive” a KPI by pushing a correlated lever.",
        ),
      ],
    ),
    part(
      "cause",
      "Cause",
      "From correlation to a causal claim",
      [
        ul([
          t("Correlation", "A and B move together (or inversely)."),
          t("Causation", "Changing A, holding the right things fixed, changes B."),
          t("Confounder", "C influences both A and B (season, segment mix, marketing calendar)."),
          t("Reverse causality", "B actually drives A (happy customers buy more tools, not only tools → happy)."),
        ]),
        h3("What strengthens a causal story"),
        p("Time order, a plausible mechanism, controls/segments, and ideally an experiment or quasi-experiment. Module lesson 19 focuses on reading experiment results."),
        pair(
          "Say this",
          ["“Associated with”", "“After adjusting for channel mix…”", "“We should test…”"],
          "Avoid this (unless earned)",
          ["“Drove”", "“Proves”", "“Guarantees lift”"],
        ),
      ],
      5,
    ),
    part(
      "traps",
      "Traps",
      "Metric and chart traps",
      [
        ul([
          t("Vanity metrics", "Page views up while signups and revenue flat."),
          t("Ratio traps", "Average of ratios; percentages of percentages without bases."),
          t("Mix shift", "Overall conversion falls because traffic shifts to a harder channel — not because each channel worsened."),
          t("Simpson’s pattern", "Each segment up, total down (or the reverse) when weights change."),
          t("Chart junk", "Truncated axes, dual axes with unrelated scales, 3D pies."),
        ]),
        note(
          "AI habit",
          "Specify the causal claim someone wants. Ask AI for alternative explanations if useful. Check mix and segments yourself. Own the wording you allow on the slide.",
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
          "rewrite-claim",
          "build",
          "Rewrite the claim",
          "Slide title: “New chatbot drove NPS +12.” Evidence: NPS rose the month chatbot launched; no holdout. Rewrite the title and list two alternative explanations.",
          ["Drop ‘drove’.", "Think seasonality, parallel initiatives, who answered."],
          `Rewrite: “NPS +12 in the month the chatbot launched (no causal test yet).”
Alternatives: (1) seasonal or campaign effects the same month; (2) survey mix shifted toward happier completers; (3) other product fixes shipped together; (4) chatbot users differ from non-users (selection).`,
          "Humble titles keep trust when the next month reverses.",
        ),
        ex(
          "mix-shift",
          "predict",
          "What happened?",
          "Channel A conversion 10%→11%, Channel B 4%→5%, but overall conversion fell. How is that possible in one sentence?",
          ["Weights changed.", "More traffic to the weaker channel."],
          "Traffic mix shifted toward Channel B (or another weaker segment), so the lower-converting channel’s larger weight pulled the overall rate down even though each channel improved.",
          "Always check mix before blaming every segment.",
          {
            expected: "Mix shifted toward a weaker channel; overall fell despite segment gains.",
          },
        ),
        ex(
          "causal-verb-fix",
          "fix",
          "Fix the causal verb",
          "Email: “Increasing support tickets caused NPS to drop.” Evidence: correlation over 12 months. Rewrite to non-causal language and list one confounder.",
          ["Associated / coincided with.", "Product quality, seasonality, sample mix."],
          `Rewrite: “NPS fell over the same period support tickets rose — association only; no causal test.”
Confounder: product release increased bugs (or unhappy users both complain and score low).`,
          "Dropping causal verbs is free credibility insurance.",
        ),
        ex(
          "simpson-complete",
          "complete",
          "Complete the mix explanation",
          "Every region’s conversion rose WoW but company conversion fell. Complete: “Overall fell because share of traffic to ___ grew.”",
          ["Simpson’s / mix shift.", "Name weaker segment."],
          `Overall fell because share of traffic to lower-converting regions (or channels) grew while each segment improved locally.`,
          "When segments and overall disagree, draw the mix table before storytelling.",
        ),
        ex(
          "trap-challenge-metric",
          "challenge",
          "Metric trap audit",
          "Dashboard shows: (1) login count up after UI change, (2) revenue flat, (3) promo banner clicks up. Leadership wants to declare success. Write a three-bullet audit: association vs causal, vanity vs decision metric, one cut you demand before the meeting.",
          ["Activity ≠ outcome.", "Demand experiment or strong diff."],
          `Logins/clicks are activity — associated with UI, not causal proof of value without holdout.
Success needs revenue/conversion per decision owner, not banner clicks alone.
Demand cut: new vs returning users on conversion and revenue; check mix shift across channels.`,
          "Metric traps cluster where incentives meet dashboards.",
        ),
      ],
      5,
    ),
  ],
  takeaways: [
    "Correlation ≠ causation; name confounders and alternatives.",
    "Prefer “associated” until an experiment or strong design earns “drove.”",
    "Watch vanity metrics, ratio traps and mix shifts.",
    "Reject chart tricks that exaggerate.",
  ],
  next: {
    id: "m03-reading-an-experiment-or-ab-result",
    connection: "Next: read an A/B or experiment readout the way an analyst should.",
  },
});
