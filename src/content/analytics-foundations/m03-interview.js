// Module 3 interview questions
import { makeAnalyticsPage, part, lead, ul, t, a, qa } from "./_kit.js";

export default makeAnalyticsPage({
  id: "m03-interview",
  number: 0,
  module: 3,
  kind: "interview",
  eyebrow: "Module 3 · Interview questions",
  title: "Interview questions: Reason with numbers",
  subtitle: "Questions asked about reasoning with numbers, with answers",
  introduction:
    "These questions cover descriptive choices, bias, causation humility, experiment readouts and rebuilding comparisons. Answer out loud first.",
  minutes: 15,
  objectives: [
    "Explain mean vs median vs tails for decisions",
    "Discuss bias, correlation vs causation and mix shifts",
    "Read A/B discipline and Excel comparison checks aloud",
  ],
  sections: [
    part(
      "introduction",
      "Introduction",
      "How to use this page",
      [
        lead(
          "Interviewers listen for whether you chase stars or defend decisions. Keep answers tied to actions and caveats.",
        ),
        ul([
          t("Say it first", "Then compare."),
          t("Name the population", "Who is in the data — and who isn’t."),
          t("Prefer humble verbs", "Associated with until design earns drove."),
        ]),
      ],
    ),
    part(
      "basic",
      "Basic",
      "Basic questions",
      [
        qa(
          a("When would you prefer median over mean?", "basic", [
            "When telling a “typical” story on a skewed measure — for example AOV with a few huge orders pulling the mean up.",
            "I’d still mention the mean if planning total revenue, often with segments.",
          ]),
          a("What is selection bias in an analytics setting?", "basic", [
            "When who appears in the data isn’t the population you claim — for example ratings only from people who completed onboarding.",
            "The glowing average may not represent starters who abandoned.",
          ]),
          a("Correlation vs causation in one contrast?", "basic", [
            "Correlation means two things move together. Causation means changing one, with the right controls, changes the other.",
            "Confounders can drive both — season is a classic example.",
          ]),
          a("What is a mix shift?", "basic", [
            "Overall rates change because the weight of segments changed, even if each segment’s rate is stable or improved.",
            "Always check channel or device mix before blaming every segment.",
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
          a("How do you read a confidence interval as an analyst?", "intermediate", [
            "It’s a range reflecting sampling uncertainty under assumptions — wider with less data.",
            "It doesn’t automatically mean ship; I still compare to a business threshold and check bias.",
          ]),
          a("What do you look for first in an A/B readout?", "intermediate", [
            "The pre-declared primary metric, unit of randomisation, runtime vs plan, and whether anyone peeked.",
            "Guardrails and effect size come before celebrating a secondary star.",
          ]),
          a("How do you rebuild a conversion comparison in Excel?", "intermediate", [
            "Filter to the window, sum conversions and visits per group, divide for rates, then check n and mix.",
            "I don’t average daily rates across uneven traffic days.",
          ]),
          a("Give an example of a vanity metric.", "intermediate", [
            "Page views rising while signups and revenue are flat — activity without the outcome the business cares about.",
            "I’d redirect to a metric on the KPI tree path to the North Star.",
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
          a("Each channel’s conversion rose but overall conversion fell. How do you explain that?", "advanced", [
            "Traffic likely shifted toward a weaker channel, so weights pulled the overall rate down — a Simpson-style mix pattern.",
            "I’d show segment rates and the mix table side by side.",
          ]),
          a("An experiment peeked daily and stopped when a secondary metric hit p<0.05. Primary is flat. Your call?", "advanced", [
            "I wouldn’t ship on that evidence. Peeking and metric fishing inflate false wins; I’d recommend iterate or a proper re-run with a fixed primary and runtime.",
          ]),
          a("CI is 4.8%–5.4% and the ship bar is 6%. Stakeholder says we’re “basically there.” Response?", "advanced", [
            "We’re precisely estimated but still below the bar. Precision isn’t the same as hitting the target — we need lift or a revised threshold, not blur.",
          ]),
          a("How do you use specify → draft → check → own on a shaky causal claim?", "advanced", [
            "I specify the claim and metric card, optionally draft alternative explanations, check the rebuilt numbers and mix, then own a humble wording — associated until we have design that earns caused.",
          ]),
        ),
      ],
      4,
    ),
  ],
  takeaways: [
    "Match summaries to decisions; question who is missing.",
    "Causal humility and mix checks separate seniors from slide-makers.",
    "Experiment process quality matters as much as the point estimate.",
  ],
  references: [
    { title: "Module 3 lessons", author: "Analytics Foundations", note: "Descriptives through Excel comparisons." },
  ],
  next: {
    id: "m04-overview",
    connection: "Return to projects anytime — interviews and projects reinforce each other.",
  },
});

