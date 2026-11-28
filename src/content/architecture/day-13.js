// Day 13 · Draw the system at the zoom level your reader needs.
// Based on the "C4 model" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const cell = { w: 186, h: 100, nodeW: 120, nodeH: 56 };

// A credit decision platform, drawn at two zoom levels (an illustrative example).
const contextView = {
  id: "context",
  label: "Level 1: Context",
  concern: "Everyone: what is the system, who uses it, and what does it talk to?",
  cols: 3,
  rows: 2,
  cell,
  nodes: [
    N("applicant", "Applicant", "actor", 0, 0, "The person who applies for credit and waits for a decision.", ["Applies", "Waits for the outcome"]),
    N("platform", "Credit platform", "service", 1, 0, "Our system, drawn as one single box.", ["Decides on applications"], { sublabel: "our system" }),
    N("bureau", "Credit bureau", "external", 2, 0, "An outside system that supplies the credit score.", ["Provides the score"]),
    N("ledger", "Core ledger", "external", 2, 1, "An outside system that holds the account.", ["Holds the account"]),
  ],
  edges: [E("applicant", "platform", "applies"), E("platform", "bureau", "score"), E("platform", "ledger", "account")],
};

const containerView = {
  id: "containers",
  label: "Level 2: Containers",
  concern: "Developers, operations and architects: what are the pieces we deploy?",
  cols: 4,
  rows: 2,
  cell,
  nodes: [
    N("web", "Web app", "ui", 0, 0, "Where applicants fill in the form.", ["Collects the application"]),
    N("api", "Decision API", "service", 1, 0, "Receives applications and returns decisions.", ["Validates input", "Calls the engine"]),
    N("engine", "Decision engine", "service", 2, 0, "Applies the credit rules.", ["Scores the application"]),
    N("db", "Decisions DB", "db", 3, 0, "Stores every decision.", ["Keeps the history"]),
    N("bureau", "Credit bureau", "external", 2, 1, "Outside system, unchanged from level 1.", ["Provides the score"]),
  ],
  edges: [E("web", "api", "JSON/HTTPS"), E("api", "engine", "evaluate"), E("engine", "db", "SQL"), E("engine", "bureau", "score")],
};

const zoom = scene({
  label: "Four zoom levels",
  concern: "Each level is a separate picture for a separate question.",
  cols: 4,
  rows: 1,
  nodes: [
    N("context", "1. Context", "actor", 0, 0, "The country. Who uses the system, and what it connects to.", ["The system as one box", "People and other systems"]),
    N("containers", "2. Containers", "infra", 1, 0, "The city. The apps and data stores you deploy.", ["Web and mobile apps", "APIs, databases, queues"]),
    N("components", "3. Components", "gear", 2, 0, "The street. The parts inside one container.", ["Only where it needs explaining"]),
    N("code", "4. Code", "doc", 3, 0, "The house. Classes and functions. Usually skip.", ["Your editor can generate it"]),
  ],
  edges: [E("context", "containers", "zoom in"), E("containers", "components", "zoom in"), E("components", "code", "zoom in")],
});

const steps = [
  step("context", "containers", "From the country to the city", "Open the single box of level 1. What are the pieces you actually deploy? A container here means anything that runs. It is not only Docker."),
  step("containers", "components", "From the city to the street", "Zoom into one container and show its main parts, but only when it helps, such as a complex service the team keeps getting wrong."),
  step("components", "code", "From the street to the house", "Classes and functions change every week. The code itself is the best source, and a hand-drawn version goes stale fast. Most teams skip this level."),
];

export default makeArticle({
  day: 13,
  week: 2,
  title: "Draw the system at the zoom level your reader needs",
  subtitle: "Week 2: Diagrams people understand, the C4 model",
  introduction:
    "Most diagrams confuse more than they explain. The C4 model draws a system at four zoom levels, like a map. This lesson shows each level, who it is for, and five rules for readable diagrams.",
  whyItMatters:
    "One giant diagram with every box and arrow helps nobody: a diagram is for the reader, not the author.",
  objectives: [
    "Name the four C4 levels and the question each answers.",
    "Pick the level that fits your reader.",
    "Apply five rules that make a diagram readable.",
  ],
  outcomes: ["Draw a context diagram and a container diagram that a new joiner can explain back in a minute."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Picture a diagram with every service, queue, table and arrow on one page. The business cannot read it, and a new developer gets lost in it. Each reader had a different question, and one diagram tried to answer all of them at once." },
      { type: "callout", tone: "idea", title: "The idea", text: "Think of a map. You zoom in only as far as you need. Draw one picture per level, and one question per picture." },
    ],
    keyTakeaways: ["One diagram per question, at the right zoom level."],
    context: {
      terms: [{ term: "C4 model", definition: "A way of drawing software at four zoom levels: Context, Containers, Components and Code." }],
      insights: ["Boxes and arrows mean different things to everyone unless they are labelled."],
      related: ["Day 1: Views", "Day 9: Stakeholders"],
    },
  },

  core: {
    title: "Four zoom levels, one map",
    description: "Context, containers, components and code, and who each is for.",
    blocks: [
      {
        type: "analogy", title: "A map", text: "A map lets you zoom in only as far as you need.",
        fromLabel: "On the map", toLabel: "In C4",
        pairs: [["The country", "Context: who uses it, what it connects to"], ["The city", "Containers: the apps and data stores"], ["The street", "Components: the parts inside one app"], ["The house", "Code: classes and functions"]],
        limit: "Most teams need only the first two levels, and add the third when it is needed.",
      },
      {
        type: "decisionTree", title: "Which level does your reader need?",
        start: "a",
        nodes: {
          a: { question: "Is your reader outside engineering, such as business or product?", yes: "r1", no: "b" },
          b: { question: "Do they need to know what is deployed and how the pieces talk?", yes: "r2", no: "c" },
          c: { question: "Is one container complex, and often misunderstood by the team?", yes: "r3", no: "r4" },
          r1: { result: { title: "Level 1: Context", text: "One box in the middle, the people who use it and the systems it touches. Everyone can read it." } },
          r2: { result: { title: "Level 2: Containers", text: "The apps, APIs, databases and queues. Developers, operations and architects." } },
          r3: { result: { title: "Level 3: Components", text: "Zoom into that one container only, and show its main parts.", tone: "tip" } },
          r4: { result: { title: "Level 4: probably skip", text: "The code is the best source, and your editor can generate this view. A hand-drawn one goes stale fast.", tone: "warning" } },
        },
      },
    ],
    keyTakeaways: ["Four levels, one picture per level.", "Most teams need levels 1 and 2, and add level 3 only when needed."],
    context: {
      terms: [
        { term: "Context diagram", definition: "The system as one box, with its users and neighbouring systems." },
        { term: "Container", definition: "Anything that runs: an app, API, database or queue. Not only Docker." },
        { term: "Component", definition: "A main part inside one container." },
      ],
      insights: ["Draw level 3 only for the container that needs explaining."],
      related: ["Day 1: Elements and relationships"],
    },
  },

  how: {
    title: "An example at two zoom levels",
    description: "A credit decision platform, from context to containers.",
    blocks: [
      { type: "diagram", spec: { alt: "A credit decision platform at context and container level", views: [contextView, containerView], explanation: "An illustrative example. Select an element to see what it is for, then switch levels: level 2 opens the middle box of level 1." } },
      { type: "flow", spec: { alt: "The four C4 levels as a chain of zoom steps", ...zoom }, steps, title: "Zooming in", explanation: "Each step opens one box of the previous picture." },
    ],
    keyTakeaways: ["Level 2 opens the middle box of level 1.", "Skip level 4 unless there is a clear need."],
    context: {
      terms: [{ term: "External system", definition: "A system outside your control that yours talks to." }],
      insights: ["Level 1 audience: everyone. Level 2: developers, operations and architects."],
      related: ["Day 14: Conway's law"],
    },
  },

  why: {
    title: "Why it matters: five rules for readable diagrams",
    description: "How to make any diagram easy to understand.",
    blocks: [
      {
        type: "list", style: "numbered", title: "Five rules for any diagram",
        items: ["Give it a title, and say which level it is.", "Name every box, with its type and purpose.", "Label every arrow with what flows.", "Add a small legend.", "One level per diagram."],
      },
      { type: "callout", tone: "tip", title: "The test", text: "Can a new joiner explain it back in a minute?" },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "One diagram can answer every question.", reality: "Each question needs its own diagram at its own zoom level." },
          { myth: "Arrows are self-explanatory.", reality: "An unlabelled arrow could mean calls, data or ownership. Say what flows." },
          { myth: "A diagram is finished at launch.", reality: "Diagrams that stop being updated after launch mislead." },
        ],
      },
      {
        type: "deeper", title: "The C4 checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["Start with the context picture.", "Open it into containers.", "Add components only where needed.", "Label boxes and arrows.", "Review with someone new to the system."] }],
      },
    ],
    keyTakeaways: ["Zoom in only as far as the reader needs."],
    context: {
      terms: [{ term: "Legend", definition: "A small key that explains the shapes and arrows in a diagram." }],
      insights: ["A diagram is for the reader, not the author."],
      related: ["Day 12: ADRs"],
    },
  },

  recap: [
    "C4 draws a system at four zoom levels: Context, Containers, Components and Code.",
    "Context is for everyone; containers are for developers, operations and architects.",
    "Add components only where a container needs explaining, and usually skip code.",
    "Name every box, label every arrow, add a legend and keep to one level per diagram.",
    "A diagram is for the reader, not the author.",
  ],

  quiz: [
    q("concept", "What does the Context level show?", ["The classes in one app", "The system as one box, with its users and the systems it touches", "Only databases", "The deployment pipeline"], 1, "It is the big picture, for everyone."),
    q("concept", "What is a “container” in C4?", ["Only a Docker container", "Anything that runs: an app, API, database or queue", "A folder", "A server rack"], 1, "A container is anything you deploy or that holds data."),
    q("concept", "Which level do most teams usually skip?", ["Context", "Containers", "Components", "Code"], 3, "Classes and functions change weekly, and the code itself is the best source."),
    q("concept", "Which is NOT one of the five rules for readable diagrams?", ["Label every arrow", "One level per diagram", "Use as many colours as possible", "Add a small legend"], 2, "The rules are title and level, named boxes, labelled arrows, a legend and one level."),
    q("concept", "When is a Components diagram worth drawing?", ["Always", "For a complex container the team keeps getting wrong", "Never", "Only for databases"], 1, "Draw it only for the container that needs explaining."),
    q("scenario", "Which level should you show them?", ["Code", "Context", "Components", "None"], 1, "Business readers need the big picture: who uses the system and what it connects to.", "A product manager wants to know what the platform connects to."),
    q("scenario", "Which level fits best?", ["Context", "Containers", "Code", "None"], 1, "Containers show the apps, services and data stores to start from.", "A new developer needs to know what runs where, and how the pieces talk."),
    q("scenario", "What is wrong?", ["It is too small", "It mixes levels: it needs one level per diagram", "It has too few arrows", "Nothing"], 1, "Big and small ideas on one page confuse readers.", "A diagram shows the whole company, individual classes and a database table on one page."),
    q("advanced", "Why does a new joiner explaining the diagram back in a minute make a good test?", ["It tests the joiner", "If they cannot, the diagram is probably unclear: it is for the reader", "It measures typing speed", "It reduces onboarding"], 1, "A diagram that needs its author to translate has failed."),
    q("advanced", "Why does a hand-drawn Code-level diagram go stale quickly?", ["Pens run out", "Classes and functions change every week, while the code remains the true source", "Nobody likes drawing", "Code is secret"], 1, "Duplicating the code in a picture creates something that must be kept in sync."),
  ],

  reflection: "Which diagram does your team actually use, and which C4 level is it?",

  next: {
    day: 14,
    title: "Your system ends up shaped like your teams",
    connection: "Week 2 gave you ways to understand and describe the problem. Tomorrow starts looking at how the teams that build a system shape it.",
  },
});
