// Day 36 · Save the order and its message in one step.
// Based on the "Queues, streams and the outbox pattern" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const outbox = scene({
  label: "The outbox pattern",
  concern: "The order and its message are saved together. A relay sends the message afterwards.",
  cols: 3,
  rows: 2,
  nodes: [
    N("checkout", "Checkout", "service", 0, 0, "Saves Order A and its OrderPlaced message in one transaction.", ["All-or-nothing"]),
    N("db", "Outbox", "db", 1, 0, "Order A in the orders table, and OrderPlaced in the outbox table.", ["Both stored, or neither"], { sublabel: "with the order" }),
    N("relay", "Relay", "gear", 2, 0, "A small separate process that sends stored messages.", ["Reads unsent rows", "Marks them sent"]),
    N("queue", "Queue", "queue", 2, 1, "Holds the OrderPlaced message until Shipping takes it.", ["One worker handles each message"]),
    N("shipping", "Shipping", "service", 1, 1, "Packs the order. Checks whether it already handled Order A.", ["Handles duplicates safely"]),
  ],
  edges: [E("checkout", "db", "one save"), E("db", "relay", "unsent rows"), E("relay", "queue", "sends"), E("queue", "shipping", "delivers")],
});

const steps = [
  step("checkout", "db", "One transaction, two writes", "Checkout writes Order A into the orders table and OrderPlaced into an outbox table. Either both are stored or neither is."),
  step("checkout", "db", "A crash no longer loses the message", "If Checkout crashes right after saving, the unsent row is still in the outbox.", { fail: ["checkout"] }),
  step("db", "relay", "The relay finds the unsent row", "It reads unsent rows, sends each message to the queue and marks the row as sent. If the relay crashes, the row is still unsent, so the message goes out later."),
  step("queue", "shipping", "Shipping receives and checks", "A message can be sent twice, for example if the relay crashes before marking the row. So Shipping checks whether it already handled Order A."),
];

export default makeArticle({
  day: 36,
  week: 6,
  title: "Save the order and its message in one step",
  subtitle: "Week 6: Queues, streams and the outbox pattern",
  introduction:
    "Saving data and sending a message are two separate steps, so a crash between them leaves two systems disagreeing. The outbox pattern closes that gap. This lesson also compares queues and streams.",
  whyItMatters:
    "Checkout saves the order, then sends a message. If it crashes in between, the order exists and nothing ships.",
  objectives: [
    "Explain why a database save and a queue send cannot be one step.",
    "Describe the outbox pattern and the role of the relay.",
    "Tell a queue from a stream, and say why receivers must check for duplicates.",
  ],
  outcomes: ["Check whether your own service can lose a message between a save and a send."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Checkout saves Order A, then sends an OrderPlaced message to a queue so Shipping can pack it. Checkout crashes after the save and before the send. The order exists, but Shipping never hears about it, so nobody packs the parcel." },
      { type: "callout", tone: "idea", title: "The idea", text: "The database and the queue are two systems, and no single save can cover both. Save the message in the same transaction as the data, then send it from there." },
    ],
    keyTakeaways: ["Sending first fails the other way: Shipping packs an order that was never saved."],
    context: {
      terms: [{ term: "Transaction", definition: "An all-or-nothing save: either everything is stored or nothing is." }],
      insights: ["Checkout assumed both steps would happen together."],
      related: ["Day 30: Event-driven architecture", "Day 37: Sagas"],
    },
  },

  core: {
    title: "The outbox pattern",
    description: "One transaction, and a relay that sends later.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Outbox pattern",
        text: "Checkout writes Order A into the orders table and OrderPlaced into an outbox table, in one transaction. Either both are stored or neither is. A relay then sends the message from there.",
        note: "Save the message with the data, then send it from there.",
      },
      {
        type: "comparison", title: "Queue, stream and outbox keep messages differently",
        columns: [{ id: "q", label: "Queue" }, { id: "s", label: "Stream" }, { id: "o", label: "Outbox" }],
        rows: [
          { label: "What it is", values: { q: "Holds work waiting to be done", s: "An ordered log that stays in place", o: "The stored message waiting for the relay" } },
          { label: "Reading", values: { q: "One worker handles each message, then it is removed", s: "Each reader keeps its own position and can read it again", o: "Read by the relay, then marked as sent" } },
        ],
      },
      {
        type: "decisionTree", title: "Do you need an outbox?",
        start: "a",
        nodes: {
          a: { question: "Must a saved change always lead to a message, such as a saved order leading to shipping?", yes: "b", no: "r1" },
          b: { question: "Does losing that message cost more than the extra table?", yes: "r2", no: "r1" },
          r1: { result: { title: "A plain send may do", text: "If an occasional lost message is acceptable, save and send is simpler.", tone: "tip" } },
          r2: { result: { title: "Use an outbox", text: "Any service that saves data and then tells another service. Plan the receiver to handle duplicates." } },
        },
      },
    ],
    keyTakeaways: ["The outbox stores the message with the data in one transaction.", "Queues and streams carry messages differently."],
    context: {
      terms: [
        { term: "Outbox", definition: "A table where outgoing messages are saved in the same transaction as the data." },
        { term: "Relay", definition: "A small process whose only job is to send stored messages." },
      ],
      insights: ["The message survives the crash because it was stored with the order."],
      related: ["Day 30: Brokers"],
    },
  },

  how: {
    title: "Now a crash no longer loses the message",
    description: "From save to Shipping, step by step.",
    blocks: [
      { type: "flow", spec: { alt: "Checkout saving an order and outbox row, a relay sending to a queue and Shipping receiving", ...outbox }, steps, title: "Order A, with the outbox in place", explanation: "The message survives the crash because it was stored with the order." },
      { type: "callout", tone: "warning", title: "The cost", text: "A message can be sent twice, for example if the relay crashes before it marks the row. The outbox gives at least once, not exactly once, so the receiver must check for duplicates." },
    ],
    keyTakeaways: ["The relay makes sure an unsent message goes out later.", "Receivers must handle the same message twice."],
    context: {
      terms: [{ term: "At least once", definition: "A delivery promise: every message arrives, possibly more than once." }],
      insights: ["Shipping checks whether it already handled Order A."],
      related: ["Day 20: Domain events"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Three common mistakes.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Save, then send right after.", reality: "Nothing covers a crash in between." },
          { myth: "A message arrives exactly once.", reality: "The outbox gives at least once." },
          { myth: "The receiver does not need a duplicate check.", reality: "Shipping could pack Order A twice." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When it is worth the extra table",
        items: ["A saved order must always lead to shipping.", "A saved payment must always lead to an email.", "Losing the message costs more than the extra table."],
      },
      {
        type: "deeper", title: "How does your service send a message after it saves data?", minutes: 1,
        blocks: [{ type: "list", items: ["Save first, then send right after.", "Save the message in the same transaction.", "Not sure."] }],
      },
    ],
    keyTakeaways: ["Save the message in the same transaction as the data, then send it from there."],
    context: {
      terms: [{ term: "Duplicate check", definition: "A test in the receiver for whether it has already handled a message." }],
      insights: ["Best fit: any service that saves data and then tells another service."],
      related: ["Day 37: Sagas"],
    },
  },

  recap: [
    "A database save and a queue send are two systems, so a crash can stop after one.",
    "The outbox pattern stores the message in the same transaction as the data.",
    "A relay sends stored messages later, and unsent rows survive crashes.",
    "A message can be sent twice, so receivers must check for duplicates.",
    "A queue gives each message to one worker; a stream is an ordered log many readers can read.",
  ],

  quiz: [
    q("concept", "What does the outbox pattern store in one transaction?", ["Two orders", "The data and the outgoing message", "Two messages", "A log"], 1, "Either both are stored or neither is."),
    q("concept", "What does the relay do?", ["Saves orders", "Reads unsent rows and sends them to the queue, marking them sent", "Deletes messages", "Checks duplicates"], 1, "A small process whose only job is to send stored messages."),
    q("concept", "What does the outbox guarantee about delivery?", ["Exactly once", "At least once", "At most once", "Never"], 1, "A message can arrive twice."),
    q("concept", "How does a queue differ from a stream?", ["There is no difference", "A queue gives each message to one worker; a stream is an ordered log each reader reads from its own position", "A stream is faster", "A queue keeps messages forever"], 1, "A stream can be read again."),
    q("concept", "What is a transaction?", ["A payment", "An all-or-nothing save", "A message", "A table"], 1, "Everything is stored or nothing is."),
    q("scenario", "What went wrong?", ["The queue was slow", "The save and the send were separate, and Checkout crashed between them", "Shipping was down", "Order A was invalid"], 1, "Saving the message in the same transaction avoids it.", "Checkout saves Order A, crashes before sending OrderPlaced, and nothing ships."),
    q("scenario", "What must Shipping do?", ["Nothing", "Check whether it already handled Order A, because a message can arrive twice", "Reject all messages", "Delete the queue"], 1, "At least once means duplicates are possible.", "The relay crashes before marking a row as sent, so it sends the message again."),
    q("scenario", "Is an outbox worth it?", ["Yes: a saved payment must always lead to an email, and losing it costs more than a table", "No, never", "Only for reads", "Only for tests"], 0, "That is the best fit.", "A saved payment must always lead to a confirmation email."),
    q("advanced", "Why does sending first and saving second fail too?", ["It is slower", "Shipping may pack an order that was never saved", "Queues reject it", "It uses more memory"], 1, "Either order leaves two systems that can disagree."),
    q("advanced", "Why does the unsent row matter after a crash?", ["It does not", "It is the record of what still has to be sent, so the relay can send it after a restart", "It saves space", "It speeds the queue"], 1, "The message survives because it was stored with the order."),
  ],

  reflection: "How does your service send a message after it saves data: save first then send, the same transaction, or not sure?",

  next: {
    day: 37,
    title: "Undo each step when a later one fails",
    connection: "Today kept a save and a message together. Tomorrow covers an action that spans several services, each with its own database: sagas.",
  },
});
