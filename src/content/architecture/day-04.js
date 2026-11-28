// Day 4 · Estimate in ranges, and say what the range depends on.
// Based on the "Project estimation" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const loop = scene({
  label: "Estimate, measure, refine",
  concern: "A method used consistently, checked against reality, gets better with every cycle.",
  cols: 2,
  rows: 2,
  nodes: [
    N("estimate", "Estimate", "doc", 0, 0, "Pick a method and use it consistently. Give a range, and list what could push it to the high end.", ["Break the work into small pieces", "Give best case and worst case"]),
    N("measure", "Measure", "chart", 1, 0, "Record what the work actually took.", ["Compare with the estimate", "Note what was missed"]),
    N("refine", "Refine", "gear", 1, 1, "Analyse the gap and adjust the method.", ["Find patterns in the gaps", "Update the method"]),
    N("better", "Better estimate", "step", 0, 1, "The next estimate starts from what the last one taught.", ["Fewer surprises", "Trust that grows"]),
  ],
  edges: [E("estimate", "measure", "after the work"), E("measure", "refine", "the gap"), E("refine", "better", "lessons"), E("better", "estimate", "next time")],
});

const steps = [
  step("estimate", "measure", "Estimate with a method", "Break the work into pieces and estimate each one as a range, consistently, the same way each time."),
  step("measure", "refine", "Measure what happened", "Compare the estimate with what the work took. Analyse the gap rather than just noting it."),
  step("refine", "better", "Refine the method", "Adjust how you estimate: what was left out, which unknowns kept hurting."),
  step("better", "estimate", "Better results with every cycle", "The next estimate starts from what the last one taught, and the business learns to trust the range."),
];

export default makeArticle({
  day: 4,
  week: 1,
  title: "Estimate in ranges, and say what the range depends on",
  subtitle: "Week 1: Project estimation",
  introduction:
    "Architects help plan the project, and one of the main ways is by estimating technical work. This lesson covers four habits that turn a guess into a forecast people can trust.",
  whyItMatters:
    "Inaccurate estimates and poor planning are among the main reasons software projects fail.",
  objectives: [
    "Explain why a single date is a weak estimate.",
    "Use a proof of concept for unknown work.",
    "Account for the setting and the whole team in an estimate.",
    "Use the estimate, measure, refine loop to improve over time.",
  ],
  outcomes: ["Give an estimate that says how sure you are, and what could move it."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A manager asks how long the new search feature will take. A developer gives one date. Halfway through, the team finds the search needs a new index on the product data that nobody counted. The date slips and trust drops." },
      { type: "callout", tone: "idea", title: "The idea", text: "One date sounded precise but held no room for unknowns. An estimate is a forecast, not a promise: give a range, and say what could push it to the high end." },
    ],
    keyTakeaways: ["A single date hides every unknown. A range with its reasons does not."],
    context: {
      terms: [{ term: "Estimate", definition: "A forecast of the effort or time a piece of work will take." }],
      insights: ["Estimates drive how work is organised and when releases ship, so errors spread."],
      related: ["Day 5: Late projects", "Day 7: Risk management"],
    },
  },

  core: {
    title: "Four habits of good estimates",
    description: "What to do before giving a number, and how to handle unknowns.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "A good estimate",
        text: "A range, from best case to worst case, plus the unknowns that would push it to the high end, produced after real analysis instead of on the spot.",
        note: "Project management relies on estimates to organise the work (who does what, in what order) and to plan releases (what ships, and when).",
      },
      {
        type: "rows", title: "The habits", items: [
          { title: "1. Do not guess on the spot", text: "A hallway answer is little more than a guess. Ask “Can I get back to you?”, analyse the work, then answer." },
          { title: "2. Use a proof of concept for unknowns", text: "Prototype a solution to learn the real effort, or whether the solution is feasible at all." },
          { title: "3. Be a realist, or even a pessimist", text: "Optimists leave things out. Think about what could become hard." },
          { title: "4. Estimate, measure, refine", text: "Use a method consistently, analyse the results and improve." },
        ],
      },
      {
        type: "decisionTree", title: "Do you need a proof of concept?",
        intro: "Answer for the piece of work in front of you.",
        start: "a",
        nodes: {
          a: { question: "Is the work well understood?", yes: "r1", no: "b" },
          b: { question: "Can you afford time to analyse first, or build a small prototype?", yes: "r2", no: "r3" },
          r1: { result: { title: "Estimate it as a range", text: "Known work is easier to estimate. Still give best case and worst case, and name what could move it." } },
          r2: { result: { title: "Analyse first, or build a proof of concept", text: "A prototype teaches you the real effort, or whether the solution is even feasible, before you commit to a number.", tone: "tip" } },
          r3: { result: { title: "Give a wide range and list the unknowns", text: "Say plainly what you do not know yet, and promise to update the estimate when you learn it.", tone: "warning" } },
        },
      },
      {
        type: "comparison", title: "Three kinds of estimator",
        columns: [{ id: "o", label: "Optimist" }, { id: "r", label: "Realist" }, { id: "p", label: "Pessimist" }],
        rows: [
          { label: "Sees", values: { o: "The best case, and leaves things out", r: "What can go right and wrong", p: "What could go wrong" } },
        ],
        guidance: [{ when: "If you lean optimistic:", choose: "think about what could become hard, and make sure nothing is left out." }],
      },
    ],
    keyTakeaways: ["Do not give a number on the spot: analyse first.", "Unknown work needs a proof of concept or a wide range."],
    context: {
      terms: [{ term: "Proof of concept (POC)", definition: "A small prototype built to learn the real effort or the feasibility of a solution." }],
      insights: ["Value effort in estimates: a quick answer is easy to get wrong, and easy to regret."],
      related: ["Day 7: Risk management"],
    },
  },

  how: {
    title: "The estimate, measure, refine loop",
    description: "The loop that improves estimates, and what to take into account.",
    blocks: [
      { type: "flow", spec: { alt: "A loop from estimate to measure to refine to a better estimate", ...loop }, steps, title: "Learn from every estimate", explanation: "Estimating is a skill that improves only when you compare the estimate with what happened." },
      {
        type: "columns", title: "Factors to consider", columns: [
          { title: "Situational factors", tone: "hot", style: "squares", items: ["Infrastructure: facilities and equipment in place", "Culture: how the organisation actually works", "Process maturity: how established the processes are", "Tools: what is made available to the project"] },
          { title: "Team factors", style: "squares", items: ["Developers", "Business analysts", "QA testers"] },
        ],
      },
      { type: "callout", tone: "tip", title: "Allow for variance", text: "You may not know who gets a task yet. Think about the whole team's strengths and weaknesses, not only the developers." },
    ],
    keyTakeaways: ["Estimate, measure and refine, every cycle.", "Consider the setting and the skills of the whole team."],
    context: {
      terms: [{ term: "Process maturity", definition: "How well established and repeatable an organisation's processes are." }],
      insights: ["Pick a method and use it consistently. A consistent method makes the gaps comparable."],
      related: ["Day 3: Methodologies"],
    },
  },

  why: {
    title: "Why it matters, and the common mistakes",
    description: "What a wrong estimate costs, and how to avoid the usual traps.",
    blocks: [
      { type: "callout", tone: "warning", title: "The risk", text: "Inaccurate estimates and poor planning are among the main reasons software projects fail. The team should work together to reach accurate estimates." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "One date is clearer than a range.", reality: "A date with open questions behind it is false precision. A range with reasons tells the business how sure you are." },
          { myth: "The architect can estimate alone.", reality: "Estimating without the people who will do the work leaves out what they know." },
          { myth: "Once given, an estimate should stay fixed.", reality: "Update it when an unknown gets answered, and tell people the same day." },
        ],
      },
      {
        type: "deeper", title: "The estimation checklist", minutes: 2,
        blocks: [
          {
            type: "list", style: "numbered", items: [
              "Do not guess on the spot. Take time to analyse.",
              "Use a proof of concept for the unknowns.",
              "Be a realist, or even a pessimist.",
              "Consider the situation and the whole team.",
              "Use a method consistently, then refine it.",
            ],
          },
        ],
      },
    ],
    keyTakeaways: ["An estimate is a range plus the reasons it could move."],
    context: {
      terms: [{ term: "False precision", definition: "A figure that sounds exact but hides large uncertainty." }],
      insights: ["Telling the business early what the range depends on keeps trust when the high end happens."],
      related: ["Day 5: Late projects", "Day 7: Risk management"],
    },
  },

  recap: [
    "An estimate is a forecast, not a promise: give a range and say what could move it.",
    "Do not guess on the spot. Ask for time to analyse the work.",
    "Use a proof of concept for unknown work, and lean towards realism.",
    "Consider the setting (infrastructure, culture, process, tools) and the whole team.",
    "Estimate, measure, refine, consistently.",
  ],

  quiz: [
    q("concept", "What should you say when someone asks for an estimate in the hallway?", ["Give your best guess immediately", "Ask for time to analyse the work, then answer", "Say it cannot be estimated", "Give the earliest possible date"], 1, "An off-the-cuff answer is little more than a guess, and it is easy to regret."),
    q("concept", "What is a proof of concept for?", ["To impress stakeholders", "To learn the real effort, or whether a solution is feasible, before you commit to a number", "To replace testing", "To document the design"], 1, "Prototyping the unknown turns a guess into knowledge."),
    q("concept", "Which type of estimator leaves things out and sees the best case?", ["Realist", "Pessimist", "Optimist", "Analyst"], 2, "Optimists see the best case. The advice is to think about what could become hard."),
    q("concept", "Which is a team factor to consider?", ["The skill and experience of developers, business analysts and QA testers", "The colour of the office", "The brand of laptop", "The number of meetings last year"], 0, "Consider everyone on the team, not only developers."),
    q("concept", "What does the estimate, measure, refine loop give you?", ["Faster typing", "Better results with every cycle", "Fewer testers", "A fixed date"], 1, "Comparing estimates with reality is how the method improves."),
    q("scenario", "What most likely went wrong?", ["The developer was careless", "One date left no room for unknowns, and nobody said what could push it out", "Search is always hard", "The manager asked too early"], 1, "A single date sounds precise but holds no room for unknowns.", "A developer gives one date for search. Halfway through, the team discovers an uncounted index is needed and the date slips."),
    q("scenario", "What should you do before giving a number?", ["Give a wide range and say nothing about it", "Analyse first or build a proof of concept", "Refuse to estimate", "Ask the manager to guess"], 1, "Unknown work is challenging to estimate. A short analysis or prototype reduces the unknown.", "You are asked to estimate a task using a technology nobody on the team has used."),
    q("scenario", "What is the best response?", ["Hide it until launch", "Update the estimate the same day, and note the unknown that was answered", "Blame the developer", "Ignore it"], 1, "When an unknown gets answered, the range moves. Telling people early keeps their trust.", "An unknown that you listed as a risk turns out to add two weeks."),
    q("advanced", "Why give the unknowns along with the range?", ["It makes the document longer", "It tells the business what to watch, so a surprise is a known risk and not a broken promise", "It lets you avoid estimating", "It replaces testing"], 1, "The range says how sure you are. The unknowns say why."),
    q("advanced", "Why does using a method consistently help?", ["It slows teams down", "It makes estimates comparable, so the gaps show a pattern you can fix", "It removes the need for analysis", "It makes estimates exact"], 1, "A consistent method means differences between estimates and results can be analysed and refined."),
  ],

  reflection: "How accurate are your team's estimates, and how do you check?",

  next: {
    day: 5,
    title: "A late project needs less scope, not more people",
    connection: "Today was about forecasting well. Tomorrow covers what to do when the forecast fails and the project is behind.",
  },
});
