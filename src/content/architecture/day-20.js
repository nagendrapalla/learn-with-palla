// Day 20 · Your code should remember what happened.
// Based on the "Domain events" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const events = scene({
  label: "An event instead of a status",
  concern: "Orders records what happened. Others react without Orders knowing about them.",
  cols: 3,
  rows: 2,
  nodes: [
    N("orders", "Orders", "service", 0, 0, "Changes the order, then records the event. It no longer calls anyone.", ["Saves the change and the event together"]),
    N("events", "OrderShipped", "event", 1, 0, "A fact: order ID and time. Already true, so it is never edited.", ["Named in the past tense"]),
    N("email", "Email", "service", 2, 0, "Reacts to the event and tells the customer.", ["Listens for OrderShipped"]),
    N("support", "Support", "ui", 2, 1, "Reads the full history, instead of asking Orders.", ["Sees what happened and when"]),
  ],
  edges: [E("orders", "events", "records"), E("events", "email", "reacts"), E("events", "support", "history")],
});

const steps = [
  step("orders", "events", "Orders records a fact", "Instead of overwriting a status field and calling Email directly, Orders records OrderShipped, with the order ID and the time. The aggregate changes, then records the event, and both are saved together."),
  step("events", "email", "Email reacts on its own", "Others react without being called. The order does not know who is listening: the kitchen, billing and notifications can all react to the same event."),
  step("events", "support", "Support sees the full history", "Support asks when the order shipped and what happened before. The history is there, because facts are kept instead of overwritten."),
];

export default makeArticle({
  day: 20,
  week: 3,
  title: "Your code should remember what happened",
  subtitle: "Week 3: Domain events",
  introduction:
    "Many systems store only the latest state. A domain event records something that happened in the business, in the past tense, so the code keeps history and others can react. This lesson covers events, how they differ from commands, and where they come from.",
  whyItMatters:
    "Overwriting a status field throws away the history the business later asks for, and forces other parts of the system to poll the database to learn what already happened.",
  objectives: [
    "Define a domain event and name it correctly.",
    "Tell a command from an event.",
    "Explain how events come from aggregates and let others react.",
  ],
  outcomes: ["Name three events in your own system, and say whether anything currently records them."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Orders marks an order as shipped by overwriting a status field, and then calls Email directly to tell the customer. Support asks when the order shipped and what happened before that. Nobody knows, because the old status is gone." },
      { type: "callout", tone: "idea", title: "The idea", text: "The system stored only the current state, not the fact that something happened, and Orders had to know about every service that cares. Record what happened in the business as an event, in the past tense." },
    ],
    keyTakeaways: ["Store what happened, not only the latest state."],
    context: {
      terms: [{ term: "Domain event", definition: "A record of something that happened in the business, named in the past tense." }],
      insights: ["Teams add polling and workarounds to learn what has already happened."],
      related: ["Day 18: Event storming", "Day 19: Aggregates"],
    },
  },

  core: {
    title: "Events and commands",
    description: "A fact about the past, against a request that can be refused.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Domain event",
        text: "A fact about the past, named in the past tense: OrderPlaced, PaymentTaken, OrderDelivered. It already happened, so it is never edited.",
        note: "Example: OrderPlaced for order 4812, with two items.",
      },
      {
        type: "comparison", title: "Command or event?",
        columns: [{ id: "c", label: "Command" }, { id: "e", label: "Event" }],
        rows: [
          { label: "What it is", values: { c: "A request for something", e: "A report that it happened" } },
          { label: "Name", values: { c: "PlaceOrder", e: "OrderPlaced" } },
          { label: "Can it be refused?", values: { c: "Yes", e: "No: it is already true" } },
        ],
        guidance: [{ when: "In food delivery:", choose: "the customer taps Pay (a command), and PaymentTaken follows (an event)." }],
      },
      {
        type: "decisionSimulator", title: "Is it a good event?",
        intro: "A quick test for each event.",
        questions: [
          { key: "say", label: "Would a business person say it out loud?" },
          { key: "past", label: "Is it in the past tense and already true?" },
        ],
        verdicts: { keep: { label: "Keep it as an event", text: "A business fact, in the past tense." }, no: { label: "Probably a command or a database change", text: "Rename it, or drop it." } },
        table: { TT: "keep", TF: "no", FT: "no", FF: "no" },
        legend: true,
        scenarios: [
          { id: "s1", text: "OrderShipped", answers: { say: true, past: true }, verdict: "keep", explanation: "The business would say it, and it is a fact." },
          { id: "s2", text: "ShipOrder", answers: { say: true, past: false }, verdict: "no", explanation: "A command: it asks for something and can be refused." },
          { id: "s3", text: "OrderRowUpdated", answers: { say: false, past: true }, verdict: "no", explanation: "A database change that nobody in the business would say." },
          { id: "s4", text: "PaymentReceived", answers: { say: true, past: true }, verdict: "keep", explanation: "A business fact in the past tense." },
        ],
      },
    ],
    keyTakeaways: ["A command asks. An event reports.", "Name events after business facts, in the past tense."],
    context: {
      terms: [{ term: "Command", definition: "A request for something to happen. It can be refused." }],
      insights: ["Yes to both questions: keep the event. Otherwise it is probably a command or a database change."],
      related: ["Day 18: Event storming"],
    },
  },

  how: {
    title: "Where events come from, and who reacts",
    description: "Events come from aggregates, and others react without being called.",
    blocks: [
      { type: "flow", spec: { alt: "Orders records an OrderShipped event that Email and Support use", ...events }, steps, title: "From an overwritten status to a recorded fact", explanation: "Adding another reaction needs no change in Orders." },
      {
        type: "rows", title: "Where events come from", items: [
          { title: "The aggregate changes, then records the event", text: "This connects to Day 19: aggregates are the source." },
          { title: "Save the change and the event together", text: "So the record and the state never disagree." },
        ],
      },
      { type: "callout", tone: "tip", title: "Rule of thumb", text: "Name events after business facts, in the past tense." },
    ],
    keyTakeaways: ["Aggregates record events when they change.", "Others react without the sender knowing about them."],
    context: {
      terms: [{ term: "Polling", definition: "Repeatedly checking a data source to find out whether something changed." }],
      insights: ["One OrderPlaced can reach the kitchen, billing and the customer's phone."],
      related: ["Day 30: Event-driven architecture"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Keeping history, reducing coupling, and what to avoid.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Name events like commands, such as ShipOrder.", reality: "An event is a fact that already happened: OrderShipped." },
          { myth: "Put the whole database row into every event.", reality: "Every listener then depends on its shape. Include what the fact needs." },
          { myth: "Turn technical noise into events.", reality: "Events like OrderRowUpdated mean nothing to the business." },
        ],
      },
      {
        type: "columns", title: "Which event does your system not record?", columns: [
          { title: "Often missing", tone: "hot", style: "squares", items: ["A cancellation or refund", "A price or address change", "Something nobody wrote down"] },
        ],
      },
      {
        type: "deeper", title: "Looking ahead", minutes: 1,
        blocks: [{ type: "p", text: "Tomorrow, Day 21, shows how to test business logic without a database: hexagonal and clean architecture. Domain events fit neatly into that picture." }],
      },
    ],
    keyTakeaways: ["Record what happened in the business as an event, in the past tense."],
    context: {
      terms: [{ term: "Coupling", definition: "How much one part of a system depends on the details of another." }],
      insights: ["A listener that depends on the shape of a whole row breaks whenever the row changes."],
      related: ["Day 21: Hexagonal architecture"],
    },
  },

  recap: [
    "A domain event is a fact about the past, named in the past tense, and never edited.",
    "A command asks for something and can be refused; an event reports it.",
    "Events come from aggregates: change, then record, and save them together.",
    "Others react without the sender knowing who is listening.",
    "Name events after business facts, not after code.",
  ],

  quiz: [
    q("concept", "How should a domain event be named?", ["As a command, such as ShipOrder", "In the past tense, such as OrderShipped", "After the table, such as OrderRowUpdated", "In the future tense"], 1, "It is a fact that already happened."),
    q("concept", "Which is a command?", ["OrderPlaced", "PlaceOrder", "PaymentTaken", "OrderDelivered"], 1, "A command asks for something and can be refused."),
    q("concept", "What does it mean that an event is “never edited”?", ["It is hidden", "It already happened, so it is true forever", "It is archived", "It is deleted"], 1, "You can record a later event, such as a correction."),
    q("concept", "Where do events come from?", ["Aggregates: they change, then record the event", "The user interface", "Logs only", "Network devices"], 0, "Save the change and the event together."),
    q("concept", "What is the problem with putting the whole order in every event?", ["It is slow", "Every listener depends on its shape", "It is illegal", "It reduces history"], 1, "Keep each event to the facts it needs."),
    q("scenario", "What caused the problem?", ["Bad luck", "The system stored only the current state, not the fact that something happened", "Support was slow", "The status field was too small"], 1, "An OrderShipped event, recorded with the time, would have kept the history.", "Support asks when an order shipped, but nobody knows because the old status was overwritten."),
    q("scenario", "What is the benefit?", ["More code", "Adding another reaction needs no change in Orders", "Faster hardware", "No testing"], 1, "Orders does not know who is listening.", "A new service wants to react when an order ships."),
    q("scenario", "Should this stay an event?", ["Yes", "No: a business person would not say it, so it is a database change", "Yes, but in future tense", "Only on Fridays"], 1, "Events should be business facts.", "A team proposes an event called OrderRowUpdated."),
    q("advanced", "Why does recording events reduce the need for polling?", ["Polling is faster", "Other parts can react when the event happens, instead of repeatedly checking the database", "Events replace the database", "Polling is not used"], 1, "Reactions are triggered by facts rather than by checks."),
    q("advanced", "Why save the state change and the event together?", ["To save disk space", "So the stored state and the record of what happened can never disagree", "Because databases require it", "To avoid testing"], 1, "Otherwise a change could exist without its event, or the reverse."),
  ],

  reflection: "Which event does your system not record, and who would benefit if it did?",

  next: {
    day: 21,
    title: "Test your business logic without a database",
    connection: "Week 3 gave you the language and building blocks of the domain. Next, Week 3 closes with how to structure code so the business logic is easy to test.",
  },
});
