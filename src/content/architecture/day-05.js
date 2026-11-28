// Day 5 · A late project needs less scope, not more people.
// Based on the "Getting a late project back on track" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const levers = scene({
  label: "Four ways to recover",
  concern: "A late project has four levers. Each one has a cost.",
  cols: 3,
  rows: 3,
  nodes: [
    N("scope", "Reduce scope", "doc", 1, 0, "Cut what the project does not really need. Lower-priority features can wait for a later release.", ["Remove superfluous schedule items", "Cut gold plating", "Change requirements with stakeholders"]),
    N("overtime", "Overtime", "clock", 0, 1, "More gets done in the same time, in the short term. Morale and productivity drop as hours rise.", ["Needs management approval", "Overtime pay adds up fast"]),
    N("late", "Late project", "step", 1, 1, "The plan and the reality have drifted apart.", ["Find out why it is late"]),
    N("people", "Add people", "team", 2, 1, "Brooks's law: adding people to a late software project makes it later.", ["Communication paths multiply", "New members need mentoring"]),
    N("realloc", "Reallocate", "gear", 1, 2, "Right people on the right tasks, and critical-path work first.", ["Match people to work they know", "Run tasks in parallel"]),
  ],
  edges: [E("late", "scope", "cut"), E("late", "overtime", "stretch"), E("late", "people", "add"), E("late", "realloc", "move")],
});

const steps = [
  step("late", "scope", "Option 1: reduce scope", "Look for what the project does not really need. Work with stakeholders: domain experts, analysts, end users and product owners agree what can wait."),
  step("late", "overtime", "Option 2: overtime, carefully", "It helps short term, but morale and productivity drop as hours rise. If extra pay is involved, the budget has to allow for it.", { fail: ["overtime"] }),
  step("late", "people", "Option 3: more people, usually worse", "New people need time to learn, and the existing team stops to help them. Communication paths multiply.", { fail: ["people"] }),
  step("late", "realloc", "Option 4: reallocate", "Sometimes it is about the right people, not more people. Move people off non-critical work and run tasks in parallel."),
];

export default makeArticle({
  day: 5,
  week: 1,
  title: "A late project needs less scope, not more people",
  subtitle: "Week 1: Getting a late project back on track",
  introduction:
    "Schedules slip and deadlines move. This lesson covers the four options for getting a late project back on track, what each one costs, and the one thing you should not cut.",
  whyItMatters:
    "Adding people near the end usually makes a late project later. Knowing the other levers keeps you from reaching for it.",
  objectives: [
    "Name the four options for a late project and the cost of each.",
    "Explain Brooks's law.",
    "Say why you find the cause first, and protect testing.",
  ],
  outcomes: ["Advise project management on a recovery plan that keeps the most value and trust."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A project is going to miss its launch date, so the company adds new developers near the end. The new people need time to learn the code, and the existing team stops to help them. The project slips further." },
      { type: "callout", tone: "idea", title: "The idea", text: "The levers are scope, date, people and quality. Late in a project, people and quality are the worst ones to pull. Cutting scope and telling the business early keeps the most value and the most trust." },
    ],
    keyTakeaways: ["Late projects are usually recovered by changing scope, not headcount."],
    context: {
      terms: [{ term: "Scope", definition: "The set of features and requirements a project has promised to deliver." }],
      insights: ["Even Agile teams have deadlines. Deadlines can move up because of management, a new client, or a trade-show demo."],
      related: ["Day 3: Methodologies", "Day 4: Estimation", "Day 7: Risk management"],
    },
  },

  core: {
    title: "Find the cause, then choose the fix",
    description: "Understand why it is late before reaching for a remedy.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Recovery",
        text: "Getting a late project back on track means finding out why it is late, then choosing among scope, people, hours and resources, knowing every option has a cost.",
        note: "Your role: work with project management on getting back on track, or on whether the timeline can change.",
      },
      {
        type: "list", style: "numbered", title: "Before you fix it, find out why it is late",
        items: [
          "Ask the team for ideas, without blame.",
          "Look for processes that cause delay, such as a regular meeting that adds little value.",
          "Check for delays caused by outside forces.",
        ],
      },
      {
        type: "matrix", title: "The four options compared",
        intro: "Set what matters in your situation and see how the options score. These ratings follow the lesson, and your project may differ.",
        options: [{ id: "scope", label: "Reduce scope" }, { id: "over", label: "Overtime" }, { id: "people", label: "Add people" }, { id: "real", label: "Reallocate" }],
        qualities: [
          { id: "speed", label: "Speeds delivery now", meaning: "Does it help in the short term?", scores: {
            scope: { score: "better", note: "Less to build means a shorter path to launch." },
            over: { score: "better", note: "More gets done in the same time, in the short term." },
            people: { score: "worse", note: "New members slow the team while they learn." },
            real: { score: "mixed", note: "Helps when people are moved to the critical path." },
          } },
          { id: "morale", label: "Protects morale", meaning: "Does it keep the team healthy?", scores: {
            scope: { score: "better", note: "It lowers pressure instead of adding to it." },
            over: { score: "worse", note: "Morale and productivity drop as hours rise." },
            people: { score: "mixed", note: "Support and mentoring are needed or frustration grows." },
            real: { score: "better", note: "People work on what they know best." },
          } },
          { id: "quality", label: "Protects quality", meaning: "Does it keep defects down?", scores: {
            scope: { score: "better", note: "Testing time stays intact." },
            over: { score: "mixed", note: "Tired people make more mistakes." },
            people: { score: "worse", note: "More defects in requirements, design and code as projects get larger." },
            real: { score: "better", note: "Right people on the right tasks." },
          } },
          { id: "cost", label: "Keeps cost in check", meaning: "Does it fit the budget?", scores: {
            scope: { score: "better", note: "Cheaper by construction." },
            over: { score: "worse", note: "Overtime pay adds up fast, especially for contractors." },
            people: { score: "worse", note: "More salaries, plus onboarding time." },
            real: { score: "better", note: "No new spending." },
          } },
        ],
      },
    ],
    keyTakeaways: ["Find out why it is late before choosing a fix.", "Every option has a cost, and scope usually has the lowest."],
    context: {
      terms: [
        { term: "Gold plating", definition: "Extra features that are not necessary." },
        { term: "Critical path", definition: "The chain of tasks that determines the earliest possible finish." },
      ],
      insights: ["Work with domain experts, business analysts, end users and product owners to decide what can wait."],
      related: ["Day 4: Estimation"],
    },
  },

  how: {
    title: "The four levers, one by one",
    description: "What each option does, and why adding people is usually the worst.",
    blocks: [
      { type: "flow", spec: { alt: "A late project in the centre with four options around it", ...levers }, steps, title: "Pull each lever", explanation: "A red node marks an option that tends to make things worse. Reducing scope and reallocating help without adding new costs." },
      {
        type: "callout", tone: "warning", title: "Brooks's law",
        text: "Adding people to a late software project makes it later. Communication paths multiply as the team grows, so there are more chances for miscommunication, and more defects as projects get larger. (From The Mythical Man-Month.)",
      },
      { type: "callout", tone: "tip", title: "If you do add people", text: "Be ready to support them. New members need guidance and mentoring early." },
    ],
    keyTakeaways: ["Reducing scope and reallocating are cheap levers.", "Adding people late slows the team before it speeds it."],
    context: {
      terms: [{ term: "Brooks's law", definition: "Adding people to a late software project makes it later." }],
      insights: ["Where the architect helps: working closely with the team, you can advise management on who should do what."],
      related: ["Day 14: Conway's law and team topologies"],
    },
    references: [{ title: "The Mythical Man-Month", author: "Frederick P. Brooks Jr.", year: "1975", note: "Source of Brooks's law." }],
  },

  why: {
    title: "Why it matters: protect testing, and act early",
    description: "The one thing not to cut, the best move, and common mistakes.",
    blocks: [
      { type: "callout", tone: "warning", title: "Do not cut testing time", text: "Software that misses requirements or has defects puts the whole project at risk. The cost of inadequate testing can be far greater than the time it saves." },
      { type: "callout", tone: "tip", title: "The best move: act as early as possible", text: "Tell project management the real state of the project, use your experience to spot warning signs, and do not put off acting on potential problems. The earlier you see an issue, the more options you have." },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Add developers and the date will hold.", reality: "New people help later, not now. Teaching them costs the team time exactly when it has none." },
          { myth: "Tell the business at the last minute.", reality: "Hiding the delay until the last week removes every option except the worst ones." },
          { myth: "Cut testing, not features.", reality: "A launch that works with fewer features beats an on-time launch that fails." },
        ],
      },
      {
        type: "deeper", title: "The recovery checklist", minutes: 2,
        blocks: [
          { type: "list", style: "numbered", items: ["Find out why the project is late.", "Look at scope before anything else.", "Be careful with overtime and with adding people.", "Put people on the critical path.", "Protect testing, and act early."] },
        ],
      },
    ],
    keyTakeaways: ["When a project is late, cut scope first and say so early.", "Protect testing."],
    context: {
      terms: [{ term: "Escalation", definition: "Raising a problem to people with the authority to decide what to do about it." }],
      insights: ["A smaller launch with a date everyone believes builds more trust than a big launch that slips again."],
      related: ["Day 6: Office politics", "Day 7: Risk management"],
    },
  },

  recap: [
    "Find out why the project is late before choosing a fix.",
    "Look at scope first: lower-priority features can wait for a later release.",
    "Be careful with overtime, and with adding people (Brooks's law).",
    "Reallocate people to the critical path and run tasks in parallel.",
    "Protect testing, and act as early as possible.",
  ],

  quiz: [
    q("concept", "What does Brooks's law say?", ["Adding people to a late software project makes it later", "More testing always helps", "Estimates are always too high", "Meetings expand to fill time"], 0, "Training new people costs the team time exactly when it has none."),
    q("concept", "Why does adding people to a late project backfire?", ["People do not like new colleagues", "Communication paths multiply and the team stops to help the new people", "New people write worse code by nature", "It raises the budget only"], 1, "More people means more communication and onboarding, which slows the existing team."),
    q("concept", "What is “gold plating”?", ["Using expensive tools", "Extra features that are not necessary", "A bonus for finishing early", "A type of overtime"], 1, "Cutting gold plating is a way to reduce scope."),
    q("concept", "What happens to morale and productivity as overtime hours rise?", ["They rise", "They stay the same", "They drop", "They double"], 2, "Overtime helps in the short term but drops as hours rise."),
    q("concept", "What is the best first step?", ["Add developers", "Find out why the project is late", "Cut testing", "Wait and see"], 1, "The first step to a solution is understanding the problem, asking the team without blame."),
    q("scenario", "What is the better recovery plan?", ["Add ten developers", "Cut scope to what launch really needs and agree a new date with the business", "Skip testing", "Say nothing"], 1, "Scope is the lever that lowers the amount of work, and an agreed date restores trust.", "A project will miss its launch date by six weeks. The team is already stretched."),
    q("scenario", "Why was this a poor decision?", ["Testing is optional", "Skipping tests can cost far more than the time it saves", "Tests make projects late", "Users prefer fewer tests"], 1, "Defects and missed requirements put the whole project at risk.", "To save two weeks, a manager suggests skipping most testing."),
    q("scenario", "What should the architect do?", ["Keep quiet to avoid worrying anyone", "Tell project management the real state early, while there are still options", "Wait for the next sprint review", "Quietly work weekends"], 1, "The earlier you see an issue, the more options you have to fix it.", "You notice warning signs that the project will be late."),
    q("advanced", "Why is reallocating people different from adding people?", ["There is no difference", "It uses the existing team's knowledge, with no onboarding cost", "It always costs more", "It only works for contractors"], 1, "Moving people to the critical path or to the work they know best avoids the learning cost of new people."),
    q("advanced", "Why is a smaller launch with a believable date often better?", ["Customers like waiting", "It keeps the most value and trust, and the rest follows in the next release", "It avoids all testing", "It avoids stakeholders"], 1, "Trust is a resource. A date everyone believes protects it."),
  ],

  reflection: "When a project runs late, what does your team do first, and does it find the cause before choosing a fix?",

  next: {
    day: 6,
    title: "A good design still needs people to agree to it",
    connection: "Today was about decisions under time pressure. Tomorrow is about the people side of every decision: building agreement.",
  },
});
