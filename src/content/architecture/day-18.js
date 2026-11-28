// Day 18 · Map your whole business on one wall.
// Based on the "Event storming" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const wall = scene({
  label: "A wall of events",
  concern: "Events along a timeline, with the commands, rules and open questions around them. A food-delivery example.",
  cols: 3,
  rows: 2,
  nodes: [
    N("e1", "Order placed", "event", 0, 0, "A fact that already happened, in past tense.", ["One event per sticky note"]),
    N("e2", "Payment taken", "event", 1, 0, "The next thing that happened, further right in time.", ["Ordered left to right"]),
    N("e3", "Rider assigned", "event", 2, 0, "Another event. Nobody on the wall can say who decides this.", ["Unclear ownership"]),
    N("c1", "Customer places order", "command", 0, 1, "The command that triggers the event, issued by an actor.", ["Command: the action", "Actor: who issues it"]),
    N("policy", "If payment fails, cancel", "rule", 1, 1, "A policy: whenever this event happens, do that. An aggregate owns the rule.", ["Policy", "Aggregate"]),
    N("hot", "Hot spot", "step", 2, 1, "Where people disagree, or nobody knows. That is where your boundaries are hiding.", ["Two teams use one word differently", "Nobody can say who decides"]),
  ],
  edges: [E("e1", "e2", "then"), E("e2", "e3", "then"), E("c1", "e1", "triggers"), E("e2", "policy", "on failure"), E("e3", "hot", "who decides?")],
});

const steps = [
  step("e1", "e2", "start with events", "Things that already happened, written in past tense, one per sticky note, ordered left to right in time. Order placed. Payment taken. Rider assigned."),
  step("c1", "e1", "add what causes each event", "Every event has a trigger. The command is the action that triggers it, and the actor is who or what issues it. The customer places an order, so Order placed."),
  step("e2", "policy", "find the rules", "Policies say what happens next: whenever this event happens, do that. The aggregate is the thing that owns the rule. Whenever payment fails, cancel the order."),
  step("e3", "hot", "mark the hot spots", "Spots where people disagree, or nobody knows. Two teams use one word differently, or nobody can say who decides.", { fail: ["hot"] }),
];

export default makeArticle({
  day: 18,
  week: 3,
  title: "Map your whole business on one wall",
  subtitle: "Week 3: Domain-driven design, event storming",
  introduction:
    "Event storming is a workshop where business and technical people map a process on a long wall of sticky notes. This lesson covers the four steps, the usual mistakes, and what you walk out with.",
  whyItMatters:
    "Designing from database tables first misses the steps the business actually takes. The bugs live in the space between what developers know and what the business knows.",
  objectives: [
    "Describe event storming and who should be in the room.",
    "Run its four steps: events, commands and actors, policies and aggregates, hot spots.",
    "Turn clusters of events into candidate bounded contexts.",
  ],
  outcomes: ["Plan a short event storming session and know what you want to come out of it."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A team designs an order system starting from the database tables. Weeks later the warehouse explains that one order can be split into several parcels. The tables never allowed that, and the warehouse was never in the room." },
      { type: "callout", tone: "idea", title: "The idea", text: "Most system diagrams are drawn by one person. Developers know the code and the business knows the rules. Get both in front of the same wall, and start from what happens, not from the data." },
    ],
    keyTakeaways: ["Map what happens in the business before you design the data."],
    context: {
      terms: [{ term: "Event storming", definition: "A workshop where business and technical people map a process as events on a long wall." }],
      insights: ["The gap between what developers know and what the business knows is where bugs live."],
      related: ["Day 15: Ubiquitous language", "Day 16: Bounded contexts"],
    },
  },

  core: {
    title: "The four steps",
    description: "Events first, then what causes them, the rules, and the open questions.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Domain event",
        text: "Something that already happened in the business, written in past tense, such as Order placed or Payment taken.",
        note: "One event per sticky note, ordered left to right in time.",
      },
      {
        type: "rows", title: "Step by step", items: [
          { title: "1. Start with events", text: "Things that already happened, in past tense, in order." },
          { title: "2. Add what causes each event", text: "The command that triggers it, and the actor who issues it." },
          { title: "3. Find the rules", text: "Policies (“whenever this happens, do that”) and the aggregate that owns the rule." },
          { title: "4. Mark the hot spots", text: "Places where people disagree, or nobody knows." },
        ],
      },
      {
        type: "decisionSimulator", title: "What kind of sticky note is it?",
        questions: [
          { key: "happened", label: "Has it already happened?" },
          { key: "rule", label: "Is it a rule that reacts automatically to something?" },
        ],
        verdicts: { event: { label: "An event", text: "A fact in past tense." }, command: { label: "A command", text: "An action someone asks for." }, policy: { label: "A policy", text: "Whenever this happens, do that." } },
        table: { TF: "event", TT: "event", FF: "command", FT: "policy" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Rider assigned.", answers: { happened: true, rule: false }, verdict: "event", explanation: "It already happened, and it is in past tense." },
          { id: "s2", text: "Customer places order.", answers: { happened: false, rule: false }, verdict: "command", explanation: "An action someone takes. It triggers the event Order placed." },
          { id: "s3", text: "Whenever payment fails, cancel the order.", answers: { happened: false, rule: true }, verdict: "policy", explanation: "A rule that says what happens next." },
          { id: "s4", text: "Payment taken.", answers: { happened: true, rule: false }, verdict: "event", explanation: "A fact about the past." },
        ],
      },
    ],
    keyTakeaways: ["Events first, in past tense and in time order.", "Then commands and actors, policies and aggregates, and hot spots."],
    context: {
      terms: [
        { term: "Command", definition: "The action that triggers an event." },
        { term: "Policy", definition: "A rule: whenever this event happens, do that." },
        { term: "Aggregate", definition: "The thing that owns a rule and its data." },
      ],
      insights: ["Do not start from database tables."],
      related: ["Day 19: Aggregates", "Day 20: Domain events"],
    },
  },

  how: {
    title: "A wall, step by step",
    description: "Watch a food-delivery wall grow.",
    blocks: [
      { type: "flow", spec: { alt: "Events, a command, a policy and a hot spot on an event storming wall", ...wall }, steps, title: "Building the wall", explanation: "The hot spot is not a failure of the workshop: it is the most valuable thing on the wall." },
      {
        type: "cards", title: "What you walk out with", items: [
          { title: "A shared language", tone: "hot", text: "The words the business and developers agreed on." },
          { title: "A list of open questions", text: "Every hot spot is something to resolve." },
          { title: "Candidate bounded contexts", text: "Cluster the events. Each cluster is a candidate bounded context." },
        ],
      },
      { type: "callout", tone: "tip", title: "Next step", text: "Photograph the wall and redraw it as a boundary map." },
    ],
    keyTakeaways: ["Cluster the events: each cluster is a candidate bounded context.", "Photograph the wall and redraw it."],
    context: {
      terms: [{ term: "Hot spot", definition: "A place on the wall where people disagree or nobody knows." }],
      insights: ["Hot spots are where your boundaries are hiding."],
      related: ["Day 16: Bounded contexts"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Who should be in the room, and what to avoid.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Engineers alone can run it.", reality: "Running it with engineers only means the business rules never reach the wall." },
          { myth: "Start from the database tables.", reality: "Tables describe how data is stored, not what happens. Start from events." },
          { myth: "Hot spots are an embarrassment.", reality: "Not recording the hot spots and open questions throws away the most useful output." },
        ],
      },
      {
        type: "columns", title: "Who is in your design discussions?", columns: [
          { title: "Engineers only", style: "cross", items: ["Business rules stay in the business's heads"] },
          { title: "Plus product, plus the business", tone: "hot", style: "check", items: ["Rules reach the wall", "Surprises appear in the first hour"] },
        ],
      },
      {
        type: "deeper", title: "The story, revisited: Order Split", minutes: 1,
        blocks: [{ type: "p", text: "In the story that opened this lesson, Order Split would have shown up on the wall in the first hour, before any table was designed, because the warehouse would have been in the room to write it." }],
      },
    ],
    keyTakeaways: ["Bring the business into the room, and start from events."],
    context: {
      terms: [{ term: "Timeline", definition: "The left-to-right order of events on the wall." }],
      insights: ["Business and technical people in one room is the point."],
      related: ["Day 9: Stakeholders"],
    },
  },

  recap: [
    "Event storming maps a business process as past-tense events on a long wall.",
    "Four steps: events, commands and actors, policies and aggregates, hot spots.",
    "Hot spots, where people disagree or nobody knows, show where boundaries hide.",
    "Cluster the events: each cluster is a candidate bounded context.",
    "Bring the business into the room, and do not start from tables.",
  ],

  quiz: [
    q("concept", "What is event storming?", ["A load test", "A workshop where business and technical people map a process as events on a wall", "A coding contest", "A database design tool"], 1, "Developers know the code; the business knows the rules."),
    q("concept", "How should an event be written?", ["As a command", "In past tense, one per sticky note", "As a question", "As a table name"], 1, "Order placed, Payment taken, Rider assigned."),
    q("concept", "What is a command?", ["The action that triggers an event", "A database query", "A hot spot", "A policy"], 0, "The customer places an order, so Order placed."),
    q("concept", "What is a hot spot?", ["A server under load", "A place where people disagree or nobody knows", "A finished event", "A bug"], 1, "Hot spots show where your boundaries are hiding."),
    q("concept", "What do you do with clusters of events?", ["Delete them", "Treat each cluster as a candidate bounded context", "Merge them all", "Rank them by size"], 1, "Then redraw the wall as a boundary map."),
    q("scenario", "What went wrong?", ["Tables are bad", "The team designed from data instead of what happens, and the warehouse was not in the room", "The warehouse was wrong", "The order was too large"], 1, "An event storming session would have surfaced Order Split on the wall in the first hour.", "A team designed an order system from tables. Later the warehouse explains that one order can be split into several parcels."),
    q("scenario", "What kind of sticky note is this?", ["An event", "A command", "A policy", "A hot spot"], 2, "It says what happens next whenever a certain event occurs.", "“Whenever payment fails, cancel the order.”"),
    q("scenario", "How should you treat it?", ["Ignore it", "Mark it as a hot spot and record it as an open question", "Erase it", "Pick a winner"], 1, "These disagreements are where boundaries hide.", "Two teams use the word “account” differently on the wall."),
    q("advanced", "Why is running the session with engineers only a mistake?", ["Engineers are slow", "The business rules never reach the wall, so the model misses what the business really does", "Engineers do not like sticky notes", "It costs more"], 1, "The gap between code and rules is where bugs live."),
    q("advanced", "Why start from events rather than tables?", ["Events are shorter", "Events describe what happens in the business; tables describe how data is stored", "Tables are illegal", "Events are easier to type"], 1, "Designing from data misses steps the business actually takes."),
  ],

  reflection: "Who is in your design discussions: engineers only, plus product, or plus the business?",

  next: {
    day: 19,
    title: "Not every object deserves an ID",
    connection: "Today mapped what happens in the business. Tomorrow starts turning that into a model, with entities, value objects and aggregates.",
  },
});
