// Day 3 · Agile changes when you design, not whether you design.
// Based on the "Software development methodologies" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const cycle = scene({
  label: "One Agile iteration",
  concern: "Each iteration plans a little, builds a little, tests in the same iteration and learns from feedback.",
  cols: 2,
  rows: 2,
  nodes: [
    N("plan", "Plan", "step", 0, 0, "Pick the next small piece of the requirements, and make the design decisions that piece needs.", ["Choose the next increment", "Decide just ahead of the work"]),
    N("build", "Build", "gear", 1, 0, "Write the code for that piece.", ["Deliver part of the requirements", "Keep the design visible in the code"]),
    N("test", "Test", "shield", 1, 1, "Testing happens in the same iteration as coding, so a needed change shows up sooner.", ["Check the new work", "Find surprises early"]),
    N("feedback", "Feedback", "chat", 0, 1, "Users and testers react to working software, and what they say feeds the next plan.", ["Show working software", "Capture what changes"]),
  ],
  edges: [E("plan", "build", "next piece"), E("build", "test", "working code"), E("test", "feedback", "demo"), E("feedback", "plan", "what we learned")],
});

const steps = [
  step("plan", "build", "Plan a small piece", "The team picks only the next piece of the requirements, and makes the design decisions that piece needs, no further ahead."),
  step("build", "test", "Build and test together", "Testing happens in the same iteration as coding, so a missed requirement shows up in days instead of months."),
  step("test", "feedback", "Show working software", "Users and testers see something real. Documents are a poor substitute for seeing the real thing."),
  step("feedback", "plan", "Feed it into the next plan", "What was learned goes straight into the next iteration. Agile plans for the next step, then learns.", { fail: [] }),
];

export default makeArticle({
  day: 3,
  week: 1,
  title: "Agile changes when you design, not whether you design",
  subtitle: "Week 1: Software development methodologies, Waterfall and Agile",
  introduction:
    "The method a team works in shapes when architecture decisions get made. This lesson compares Waterfall and Agile, and clears up the idea that working in sprints means skipping design.",
  whyItMatters:
    "A project that moves ahead with a method that does not fit it pays for that mismatch later, usually in rework.",
  objectives: [
    "Describe Waterfall and Agile, and what each one assumes about requirements.",
    "Say when Waterfall can still work, and where it breaks.",
    "Explain why Agile spreads design out instead of removing it.",
  ],
  outcomes: ["Pick, or push for, a method that fits the project in front of you."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A team works in short sprints and skips design because they are agile. Payment code gets written wherever it is needed. A few sprints later the business adds a second payment provider, and the change takes weeks because the payment logic is spread across the app." },
      { type: "callout", tone: "idea", title: "The idea", text: "Agile never meant no design. It means deciding in small steps, with feedback. Waterfall designs everything first. This team did neither." },
    ],
    keyTakeaways: ["Both methods include design. They differ in when the decisions are made."],
    context: {
      terms: [{ term: "Methodology", definition: "A set of practices that organises how a team plans, builds and delivers software." }],
      insights: ["An architect meets the method in one of three ways: following it, helping choose it, or suggesting improvements."],
      related: ["Day 2: Architect roles", "Day 4: Project estimation"],
    },
  },

  core: {
    title: "Predictive and adaptive methods",
    description: "What Waterfall and Agile assume, and a quick test for when Waterfall still fits.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Waterfall versus Agile",
        text: "Waterfall plans and designs the whole system before building it, and finishes each stage before the next one starts. Agile builds in short cycles and learns from feedback.",
        note: "Names of the stages vary by company. Some add analysis before design, or deployment after verification.",
      },
      {
        type: "comparison", title: "Waterfall and Agile side by side",
        columns: [{ id: "w", label: "Waterfall (predictive)" }, { id: "a", label: "Agile (adaptive)" }],
        rows: [
          { label: "Planning", values: { w: "Heavily up front", a: "Plans the next step, then learns" } },
          { label: "The future", values: { w: "Tries to predict the outcome", a: "Accepts the future is hard to know" } },
          { label: "Change", values: { w: "Treated as a deviation", a: "Feedback goes into the next iteration" } },
          { label: "Working software", values: { w: "Only late in the project", a: "Every iteration" } },
          { label: "Documents", values: { w: "Every phase leaves artifacts", a: "What is needed, and no more" } },
        ],
        guidance: [
          { when: "Requirements are clear and unlikely to change:", choose: "Waterfall can work." },
          { when: "Requirements will move as you learn:", choose: "Agile fits better." },
        ],
      },
      {
        type: "checklist", id: "waterfall-fit", title: "Does Waterfall still fit? Tick what is true of your project",
        intro: "Waterfall works only if most of these hold at once. That is rarely the case.",
        items: [
          "The team knows the business domain well",
          "Requirements are clear and unlikely to change",
          "The scope is set and stable",
          "The technology and architecture are familiar",
          "The project is small and not complex",
          "Nobody needs working software until late",
          "The deadline is already fixed",
        ],
      },
    ],
    keyTakeaways: ["Waterfall is predictive, Agile is adaptive.", "Waterfall suits fixed, well-known requirements, which is rarer than it sounds."],
    context: {
      terms: [
        { term: "Waterfall", definition: "A sequential model: requirements, design, implementation, verification, maintenance." },
        { term: "Predictive", definition: "Planning heavily up front and trying to predict the outcome." },
        { term: "Adaptive", definition: "Adapting as changes occur." },
      ],
      insights: ["Documentation lowers the impact of employee turnover, which is a real strength of Waterfall."],
      related: ["Day 4: Project estimation", "Day 12: ADRs"],
    },
  },

  how: {
    title: "How Agile iterates, and where Waterfall breaks",
    description: "One loop of an Agile iteration, and the five places a sequential project struggles.",
    blocks: [
      { type: "p", lead: true, text: "Agile builds software in increments. Each iteration delivers part of the requirements, tests it in the same iteration, and feeds what it learned into the next one." },
      { type: "flow", spec: { alt: "An Agile iteration: plan, build, test, feedback", ...cycle }, steps, title: "One iteration", explanation: "Design happens inside this loop: each pass makes just the decisions the next piece of work needs." },
      {
        type: "rows", title: "Where Waterfall breaks", items: [
          { title: "Late testing", text: "Feedback arrives only after all the coding is done." },
          { title: "Late user feedback", text: "Users see working software only at the end." },
          { title: "Costly change", text: "A requirement missed early and found late means overruns." },
          { title: "Squeezed testing", text: "When time runs out, testing gets cut and quality drops." },
          { title: "Rigid", text: "Change is almost inevitable in software, and the model resists it." },
        ],
      },
    ],
    keyTakeaways: ["Agile iterates: plan, build, test and learn in each cycle.", "Waterfall's weaknesses all come from learning too late."],
    context: {
      terms: [
        { term: "Iteration", definition: "A short cycle that delivers part of the requirements as working software." },
        { term: "Increment", definition: "A usable piece of the system added in one iteration." },
      ],
      insights: ["The further out the plan, the fuzzier it is. Agile commits to the next step and learns before the one after."],
      related: ["Day 11: Constraints and trade-offs"],
    },
  },

  why: {
    title: "Why it matters: fit the method to the project",
    description: "Common mistakes, and the values behind Agile.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "We are agile, so we do not need to design.", reality: "Agile spreads design out so each decision is made just before it is needed. Skipping it means paying for it a few sprints later." },
          { myth: "Each sprint needs a waterfall-sized design document.", reality: "Document what is needed, and no more. Large documents every sprint recreate Waterfall's slowness." },
          { myth: "A decision, once made, stays made.", reality: "When the facts change, go back to the decision. That is the point of feedback." },
        ],
      },
      { type: "callout", tone: "tip", title: "Pick the method that fits", text: "Waterfall wants the design settled early. Agile lets it evolve. Know both, and know why you chose one." },
      {
        type: "deeper", title: "The Agile values and the daily stand-up", minutes: 3,
        blocks: [
          {
            type: "rows", title: "The four values of the Agile Manifesto", items: [
              { title: "Individuals and interactions", text: "over processes and tools." },
              { title: "Working software", text: "over comprehensive documentation." },
              { title: "Customer collaboration", text: "over contract negotiation." },
              { title: "Responding to change", text: "over following a plan." },
            ],
          },
          { type: "callout", tone: "tip", title: "Not “no process” and not “no documents”", text: "The aim is a balance: not too little process, and not too much." },
          {
            type: "list", style: "numbered", title: "The daily stand-up asks three questions",
            items: ["What did I work on yesterday?", "What will I work on today?", "What is blocking me?"],
          },
          { type: "p", text: "Rotate the facilitator so people talk to each other, not to one person, and take long discussions offline to keep it brief. Everyone stays informed, blockers become visible, and people feel like one team." },
        ],
      },
    ],
    keyTakeaways: ["Design a little every sprint, just ahead of the work.", "Pick the method that fits the project, then revisit decisions when the facts change."],
    context: {
      terms: [{ term: "Agile Manifesto", definition: "Four values written by practitioners to fix what traditional methods got wrong." }],
      insights: ["Scrum, Kanban, XP and Crystal differ in details but all focus on adapting to change."],
      related: ["Day 5: Late projects", "Day 6: Office politics"],
    },
  },

  recap: [
    "Waterfall plans and designs first; Agile builds in short cycles and adapts.",
    "Waterfall can work, but only when requirements, scope, technology and deadline are all stable.",
    "Agile does not skip design. It spreads design out so each decision is made just before it is needed.",
    "Testing and feedback in every iteration surface needed changes sooner.",
    "Pick the method that fits, and go back to decisions when the facts change.",
  ],

  quiz: [
    q("concept", "Which statement describes Waterfall best?", ["Short cycles with constant feedback", "Each stage is finished completely before the next one begins", "No design at all", "Only the testers plan the work"], 1, "Waterfall is sequential: requirements, design, implementation, verification, maintenance."),
    q("concept", "What does “predictive” mean for Waterfall?", ["It uses AI to predict bugs", "It plans heavily up front and tries to predict the outcome", "It predicts the team's mood", "It avoids planning"], 1, "A predictive method bets that the plan made early will hold. An adaptive method assumes it will not."),
    q("concept", "Which is a real strength of Waterfall?", ["It welcomes late changes", "Every phase leaves documents that help maintainers and new hires", "Users see software early", "Testing happens in every cycle"], 1, "Documentation lowers the impact of employee turnover. The other three describe Agile."),
    q("concept", "What does an Agile iteration deliver?", ["A full design document", "Part of the requirements as working software", "Only a plan", "A bug report"], 1, "Each iteration delivers an increment, and testing happens in the same iteration."),
    q("concept", "Which is NOT one of the three daily stand-up questions?", ["What did I work on yesterday?", "What will I work on today?", "What is blocking me?", "Who is to blame for the delay?"], 3, "Stand-ups surface blockers so others can help. Blame is not part of them."),
    q("scenario", "What went wrong?", ["Agile does not work", "They skipped the design decisions Agile still expects, and paid for it later", "The business changed its mind", "They used too many sprints"], 1, "Agile spreads design out. Putting payment code behind one interface before the second provider arrives would have kept the change small.", "A team in short sprints skips design. A few sprints later a second payment provider takes weeks to add."),
    q("scenario", "Which method fits better?", ["Waterfall: requirements are fixed and well known", "Agile: requirements will keep changing as users react", "Neither can work", "Waterfall, because documents beat working software"], 1, "When requirements are likely to change, short cycles with feedback beat a plan made up front.", "A startup is building a product whose requirements will change as customers react."),
    q("scenario", "What is the likely problem?", ["The testers are slow", "Late testing: feedback arrives only after all the coding is done, so squeezing testing hurts quality", "The deadline is too long", "The users are wrong"], 1, "That is the classic Waterfall squeeze: when time runs out, testing gets cut.", "A Waterfall project reaches its last month with testing still ahead, and the deadline cannot move."),
    q("advanced", "Why is the further-out plan in Agile deliberately fuzzy?", ["Planners are lazy", "The future is hard to know, so it plans the next step and learns before planning further", "Fuzzy plans are cheaper to print", "Because Agile forbids planning"], 1, "Accepting that the future is hard to know is the core of adaptive methods."),
    q("advanced", "How should an architect treat a design decision when the facts change?", ["Never revisit it", "Revisit it, and record why it changed", "Delete the documentation", "Ask for a bigger budget"], 1, "Feedback is only useful if decisions can change in response to it."),
  ],

  reflection: "Which method does your team really use: Waterfall, Agile, or a mix? Where does design happen in it?",

  next: {
    day: 4,
    title: "Estimate in ranges, and say what the range depends on",
    connection: "Today covered when design happens. Tomorrow covers another thing architects are asked for: numbers, and how to give good ones.",
  },
});
