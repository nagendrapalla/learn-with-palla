// Day 31 · Saving and reading orders need different models.
// Based on the "CQRS and event sourcing" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const cqrs = scene({
  label: "Saving and reading get their own side",
  concern: "Commands go to the write side, which records events. The read side builds views from those events.",
  cols: 3,
  rows: 2,
  nodes: [
    N("checkout", "Checkout", "ui", 0, 0, "Sends PlaceOrder, a command.", ["Never waits for reports"]),
    N("write", "Write side", "service", 1, 0, "Checks the rules and saves OrderPlaced.", ["Strict rules, fast writes"]),
    N("events", "Events", "event", 2, 0, "OrderPlaced, ItemAdded, OrderPaid: saved one after another and never edited.", ["Replay them to rebuild state"]),
    N("read", "SalesTotals", "db", 2, 1, "A read model: a copy shaped for one screen. It can lag a moment.", ["Built from the events"], { sublabel: "read model" }),
    N("report", "Sales report", "chart", 1, 1, "Reads SalesTotals and never touches the write side.", ["Quick to show"]),
  ],
  edges: [E("checkout", "write", "PlaceOrder"), E("write", "events", "saves"), E("events", "read", "builds"), E("report", "read", "reads")],
});

const steps = [
  step("checkout", "write", "A command goes to the write side", "PlaceOrder goes to the write side, which checks the rules and saves."),
  step("write", "events", "The write side saves events", "OrderPlaced, ItemAdded and OrderPaid are saved one after another and never edited. This is event sourcing."),
  step("events", "read", "The read side builds its views", "The read side listens to the same events and builds its views from them. If a view is wrong, rebuild it by replaying the events."),
  step("report", "read", "The report reads its own view", "The sales report reads SalesTotals and never touches the write side, so sale day does not slow Checkout."),
];

export default makeArticle({
  day: 31,
  week: 5,
  title: "Saving and reading orders need different models",
  subtitle: "Week 5: CQRS and event sourcing",
  introduction:
    "CQRS separates the model that changes data from the model that reads it. Event sourcing is a separate idea: store every change as an event. This lesson covers both, how they fit, and when the extra work is worth it.",
  whyItMatters:
    "One table that saves orders and feeds reports makes each job slow the other, and it ends up good at neither.",
  objectives: [
    "Explain CQRS: commands, queries and a read model.",
    "Explain event sourcing, and that it is a separate idea.",
    "Pick the smallest step that solves the problem.",
  ],
  outcomes: ["Say where your reports and screens read from, and whether that is a problem."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop keeps every order in one orders table. Checkout saves a new row each time a customer pays. The sales report reads the same table, with totals and joins. On sale day the report runs long, so Checkout waits for the table." },
      { type: "callout", tone: "idea", title: "The idea", text: "Saving needs strict rules and fast writes. Reading needs a shape that is quick to show. One table tuned for both is good at neither. Let writes protect the rules, and reads serve the screen." },
    ],
    keyTakeaways: ["Two jobs, two shapes."],
    context: {
      terms: [{ term: "CQRS", definition: "Command query responsibility segregation: separate models for changing data and reading it." }],
      insights: ["On sale day the report slows Checkout."],
      related: ["Day 20: Domain events", "Day 30: Event-driven architecture"],
    },
  },

  core: {
    title: "CQRS and event sourcing",
    description: "Two ideas that fit together, and can be used alone.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "CQRS",
        text: "A command changes data and a query only reads it. A command like PlaceOrder goes to the write side, which checks the rules and saves. A query like ShowMyOrders reads a read model: a copy shaped for one screen.",
        note: "The write side updates the read model after each change, so a read can lag a moment.",
      },
      {
        type: "definition", label: "A separate idea", term: "Event sourcing",
        text: "The write side stores events, not just the latest row. The current state of an order comes from replaying its events from the start.",
        note: "CQRS and event sourcing fit well together, but you can use either one alone.",
      },
      {
        type: "decisionTree", title: "Pick the smallest step that solves it",
        intro: "Each option adds more to build and run.",
        start: "a",
        nodes: {
          a: { question: "Do reads and writes clash today?", yes: "b", no: "r1" },
          b: { question: "Would a copy of the same tables (a read replica) be enough for the heavy reads?", yes: "r2", no: "c" },
          c: { question: "Must you keep every change as history, for example for audits?", yes: "r4", no: "r3" },
          r1: { result: { title: "One table", text: "Simplest, and enough while reads and writes do not clash." } },
          r2: { result: { title: "A read replica", text: "A copy of the same tables for heavy reads." } },
          r3: { result: { title: "CQRS", text: "A separate read model shaped for each screen.", tone: "tip" } },
          r4: { result: { title: "CQRS with events", text: "Also keeps every change as history. Systems where history matters as much as current state.", tone: "tip" } },
        },
      },
    ],
    keyTakeaways: ["CQRS separates changing data from reading it.", "Event sourcing stores every change as an event."],
    context: {
      terms: [
        { term: "Command", definition: "A request to change something, such as PlaceOrder." },
        { term: "Query", definition: "A request that only reads data." },
        { term: "Read model", definition: "A copy of data shaped for one screen." },
      ],
      insights: ["Pick the smallest step that solves the problem."],
      related: ["Day 18: Event storming"],
    },
  },

  how: {
    title: "Now sale day does not slow Checkout",
    description: "The two sides, split, and rebuilt from events.",
    blocks: [
      { type: "flow", spec: { alt: "A write side saving events and a read model built from them for a sales report", ...cqrs }, steps, title: "Write side, events and read side", explanation: "Reads scale on their own, and no change is ever lost." },
    ],
    keyTakeaways: ["The read model is built from events and can be rebuilt by replay.", "Reads scale on their own."],
    context: {
      terms: [{ term: "Replay", definition: "Rebuilding state by applying events in order from the start." }],
      insights: ["Fix a mistake with a new event, never by changing an old one."],
      related: ["Day 35: Caching"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Three common mistakes, and when the extra work pays off.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Use it on a simple app.", reality: "You now keep two models in sync for no gain." },
          { myth: "The read model is always up to date.", reality: "Reads lag. A customer pays and the My Orders page may not show it yet." },
          { myth: "Fix an old event when it is wrong.", reality: "Fix a mistake with a new event, never by changing an old one." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When it is worth the effort",
        items: ["Reads and writes need different speed or shape.", "You must keep every change, for audits.", "Several screens need different views of the same data."],
      },
      {
        type: "deeper", title: "Where do your reports and screens read from?", minutes: 1,
        blocks: [{ type: "list", items: ["The same table as writes.", "A replica or cache.", "A separate read model."] }],
      },
    ],
    keyTakeaways: ["Let writes protect the rules. Let reads serve the screen."],
    context: {
      terms: [{ term: "Eventual consistency", definition: "The read model catches up shortly after a change, not instantly." }],
      insights: ["Best fit: systems where the history of changes matters as much as the current state."],
      related: ["Day 34: Consistency, CAP and PACELC"],
    },
  },

  recap: [
    "CQRS separates the model that changes data from the model that reads it.",
    "A command changes data; a query only reads, from a read model shaped for one screen.",
    "Event sourcing stores every change as an event and rebuilds state by replaying them.",
    "The two fit together but are separate ideas, and each adds work.",
    "Pick the smallest step: one table, a read replica, CQRS, or CQRS with events.",
  ],

  quiz: [
    q("concept", "What does CQRS separate?", ["Frontend from backend", "The model that changes data from the model that reads it", "Tests from code", "Teams"], 1, "Writes protect the rules; reads serve the screen."),
    q("concept", "What is a read model?", ["A copy shaped for one screen", "The main database", "A command", "A bug report"], 0, "It is updated after each change, so a read can lag a moment."),
    q("concept", "What is event sourcing?", ["Sending emails", "Storing every change as an event and rebuilding state by replaying them", "Caching", "Logging errors"], 1, "The current state comes from replay."),
    q("concept", "Are CQRS and event sourcing the same idea?", ["Yes", "No: they fit together but you can use either alone", "Only in Java", "They are opposites"], 1, "They are separate ideas."),
    q("concept", "How should a wrong event be fixed?", ["Edit the old event", "Add a new event", "Delete the table", "Ignore it"], 1, "Stored events are never edited."),
    q("scenario", "What is the problem?", ["The report is badly written", "One table is tuned for two jobs, and each slows the other", "Checkout is too slow", "Sale day is too busy"], 1, "Saving needs strict rules; reading needs a quick shape.", "On sale day the sales report runs long and Checkout waits."),
    q("scenario", "What should the team do?", ["Use CQRS", "Keep one table: reads and writes do not clash", "Add event sourcing", "Rewrite everything"], 1, "Using it on a simple app means keeping two models in sync for no gain.", "A small admin screen is served fine by one table."),
    q("scenario", "What is going on?", ["A bug", "The read model lags a moment: reads are not up to date at every instant", "The write failed", "The report is wrong"], 1, "Plan the screen for that lag.", "A customer pays, and the My Orders page does not show it yet."),
    q("advanced", "Why does event sourcing help when a view is wrong?", ["Views are never wrong", "You can rebuild it by replaying the events", "It deletes the view", "It needs no read model"], 1, "No change is ever lost."),
    q("advanced", "When is the extra work most justified?", ["For any CRUD screen", "When history matters as much as current state, or reads and writes pull apart", "When a team is bored", "When a database is small"], 1, "Each step adds more to build and run."),
  ],

  reflection: "Where do your reports and screens read from: the same table as writes, a replica or cache, or a separate read model?",

  next: {
    day: 32,
    title: "Serverless pays per run, not per idle hour",
    connection: "Today covered separating how data is saved and read. Tomorrow covers a different way of paying for the work: serverless.",
  },
});
