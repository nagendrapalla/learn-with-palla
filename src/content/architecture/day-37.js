// Day 37 · Undo each step when a later one fails.
// Based on the "Sagas: transactions across services" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const saga = scene({
  label: "Three services, three databases",
  concern: "A saga gives every step an undo step, run in reverse when a later step fails.",
  cols: 3,
  rows: 1,
  nodes: [
    N("orders", "Orders", "service", 0, 0, "Creates Order A as pending. Its undo: mark it cancelled.", ["Own database"], { sublabel: "undo: cancel" }),
    N("payment", "Payment", "money", 1, 0, "Charges the card. Its undo: refund it.", ["Own database"], { sublabel: "undo: refund" }),
    N("stock", "Stock", "infra", 2, 0, "Reserves the item. It finds the item is sold out.", ["Own database"], { sublabel: "sold out" }),
  ],
  edges: [E("orders", "payment", "charge"), E("payment", "stock", "reserve")],
});

const steps = [
  step("orders", "payment", "Orders creates Order A, Payment charges the card", "Each step is saved in its own database, one after another. Order A is pending."),
  step("payment", "stock", "Stock finds the item is sold out", "The customer has paid for something the shop cannot ship. A normal transaction cannot roll it back, because the charge sits in Payment's database.", { fail: ["stock"] }),
  step("orders", "payment", "Undo in reverse: Payment refunds the card", "The undo steps run in reverse for what already succeeded. Payment refunds the card.", { dir: "reverse" }),
  step("orders", "payment", "Then Orders cancels Order A", "The customer sees a clear result. But an undo is not a perfect rollback: the charge and the refund both show up, and Order A stays pending until the saga ends.", { dir: "reverse" }),
];

export default makeArticle({
  day: 37,
  week: 6,
  title: "Undo each step when a later one fails",
  subtitle: "Week 6: Sagas, transactions across services",
  introduction:
    "A normal transaction only works inside one database. When one business action spans several services that each own their data, a saga gives every step an undo step. This lesson covers how a saga works, who runs it, and when to skip it.",
  whyItMatters:
    "Payment succeeded, then stock ran out. Each service has its own database, so nothing can roll the charge back.",
  objectives: [
    "Explain why a normal transaction cannot span services.",
    "Describe a saga: local steps, each with an undo step called a compensation.",
    "Compare orchestration and choreography, and say when a saga is not worth it.",
  ],
  outcomes: ["Check whether every step of your own multi-service actions has an undo."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Orders creates Order A, then Payment charges the card. Stock finds the item is sold out, so the order cannot ship. The customer has paid for something the shop cannot send." },
      { type: "callout", tone: "idea", title: "The idea", text: "A normal transaction only covers one database. The charge sits in Payment's database, so nothing can roll it back. When one step fails, run an undo step for every step that already succeeded." },
    ],
    keyTakeaways: ["No rollback across databases, so every step carries its own undo."],
    context: {
      terms: [{ term: "Saga", definition: "A chain of local steps across services, where each step has an undo step." }],
      insights: ["Each service has its own database, so a normal transaction cannot cancel a charge made in another."],
      related: ["Day 29: Microservices", "Day 36: The outbox pattern"],
    },
  },

  core: {
    title: "A saga gives every step an undo step",
    description: "Compensations, and how a saga compares with related ideas.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Saga",
        text: "A chain of small steps, each saved in its own database. Every step has an undo step, called a compensation. The steps run in order, and if one fails, the undo steps run in reverse for what already succeeded.",
      },
      {
        type: "comparison", title: "How a saga compares with related ideas",
        columns: [{ id: "t", label: "Normal transaction" }, { id: "s", label: "Saga" }],
        rows: [
          { label: "Databases", values: { t: "One", s: "Several" } },
          { label: "On failure", values: { t: "A real rollback", s: "Every step has an undo step" } },
          { label: "Result", values: { t: "All-or-nothing", s: "Undo is not a perfect rollback: the charge and the refund both show" } },
        ],
      },
      {
        type: "decisionTree", title: "Do you need a saga?",
        start: "a",
        nodes: {
          a: { question: "Does one business action touch several services that each own their data?", yes: "b", no: "r1" },
          b: { question: "Can every step be undone or corrected?", yes: "r2", no: "r3" },
          r1: { result: { title: "Skip it", text: "One database can do the whole job in a single transaction.", tone: "tip" } },
          r2: { result: { title: "A saga fits", text: "Every step has an undo step, and the steps run in reverse on failure." } },
          r3: { result: { title: "Rethink the steps", text: "A step with no undo leaves money or stock stuck. Add an undo, or avoid splitting the data this way.", tone: "warning" } },
        },
      },
    ],
    keyTakeaways: ["Every step has an undo step.", "A saga is not a perfect rollback."],
    context: {
      terms: [{ term: "Compensation", definition: "An undo step, such as refunding a charge." }],
      insights: ["Worth it when one business action spans several services that each own their data."],
      related: ["Day 12: ADRs"],
    },
  },

  how: {
    title: "Now the failed order cleans itself up",
    description: "The same sold-out item, with a saga in place.",
    blocks: [
      { type: "flow", spec: { alt: "Orders, Payment and Stock services running a saga with undo steps", ...saga }, steps, title: "Forward, then undo in reverse", explanation: "The undo steps run in reverse order of the steps that succeeded." },
      {
        type: "columns", title: "Who runs it?", columns: [
          { title: "A coordinator (orchestration)", tone: "hot", style: "squares", items: ["One service tells each service what to do next and what to undo", "Keeps the whole flow in one place"] },
          { title: "Events (choreography)", style: "squares", items: ["Each service does its step and announces it", "The next one reacts", "Less central code, but the flow is spread over many services"] },
        ],
      },
    ],
    keyTakeaways: ["A coordinator keeps the flow in one place; events spread it out.", "The undo runs in reverse."],
    context: {
      terms: [
        { term: "Orchestration", definition: "A coordinator tells each service what to do." },
        { term: "Choreography", definition: "Each service reacts to events from the one before it." },
      ],
      insights: ["Order A stays pending until the saga ends."],
      related: ["Day 30: Event-driven architecture"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Three common mistakes, and when to skip a saga.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "A step does not need an undo.", reality: "A failure then leaves money or stock stuck." },
          { myth: "An undo step cannot fail.", reality: "A lost refund request leaves the customer charged, so something must retry it." },
          { myth: "Show “Order confirmed” right away.", reality: "The customer hears yes, then no. Wait until the saga has finished." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When a saga is worth the effort",
        items: ["One business action touches several services.", "Each service owns its own data.", "Every step can be undone or corrected."],
      },
      {
        type: "deeper", title: "How does your system undo a step that already succeeded?", minutes: 1,
        blocks: [{ type: "list", items: ["A person fixes it by hand.", "The code runs an undo step.", "Not sure."] }],
      },
    ],
    keyTakeaways: ["When one step fails, run an undo step for every step that already succeeded."],
    context: {
      terms: [{ term: "Retry", definition: "Trying a failed step again until it succeeds." }],
      insights: ["Skip a saga when one database can do the job in a single transaction."],
      related: ["Day 34: Consistency, CAP and PACELC"],
    },
  },

  recap: [
    "A normal transaction only covers one database, so it cannot span services.",
    "A saga is a chain of local steps, each with an undo step called a compensation.",
    "If a step fails, the undo steps run in reverse for what already succeeded.",
    "A saga can be run by a coordinator or by events, and an undo is not a perfect rollback.",
    "Use it when one action spans services that own their data; skip it when one transaction can do the job.",
  ],

  quiz: [
    q("concept", "Why can a normal transaction not cancel a charge in another service?", ["Charges are permanent", "A normal transaction only covers one database, and the charge sits in Payment's", "Payment is too slow", "Transactions are not allowed"], 1, "Each service owns its own database."),
    q("concept", "What is a compensation?", ["A payment", "An undo step for a step that already succeeded", "A retry", "A log"], 1, "For example, refunding a charge."),
    q("concept", "In which order do undo steps run?", ["In the same order", "In reverse, for what already succeeded", "Randomly", "All at once"], 1, "The last successful step is undone first."),
    q("concept", "What is orchestration?", ["Each service reacts to events", "One coordinator tells each service what to do next and what to undo", "A database", "A queue"], 1, "It keeps the whole flow in one place."),
    q("concept", "What is a drawback of an undo step?", ["It is a perfect rollback", "It is not a perfect rollback: the customer sees the charge and the refund", "It is free", "It cannot be tested"], 1, "Order A also stays pending until the saga ends."),
    q("scenario", "What should happen?", ["Nothing", "Run undo steps in reverse: Payment refunds the card, then Orders marks Order A as cancelled", "Keep the charge", "Delete the database"], 1, "The customer then sees a clear result.", "Payment charged the card, and Stock reports the item is sold out."),
    q("scenario", "Do you need a saga?", ["Yes, always", "No: one database can do the whole job in a single transaction", "Yes, to look modern", "Only for payments"], 1, "Sagas are for actions across services that own their data.", "All steps of an action happen in one service with one database."),
    q("scenario", "What is wrong?", ["Nothing", "A step with no undo step: a failure leaves money or stock stuck", "The order is too large", "Stock is too slow"], 1, "Every step must carry its own undo.", "A saga reserves stock, but has no way to release it."),
    q("advanced", "Why must an undo step be retried?", ["It is optional", "An undo step can fail, and a lost refund request would leave the customer charged", "Undo steps are fast", "To save money"], 1, "Nobody retrying it is a common mistake."),
    q("advanced", "Why not show “Order confirmed” immediately?", ["It looks bad", "The saga may still fail, so the customer would hear yes, then no", "It breaks tests", "It is slower"], 1, "Wait until the saga has finished."),
  ],

  reflection: "How does your system undo a step that already succeeded: a person fixes it by hand, the code runs an undo step, or not sure?",

  next: {
    day: 38,
    title: "Publish the data like a product",
    connection: "Today covered coordinating one action across services. Tomorrow covers the data those services share: who answers for what it means, and how to publish it so a change never breaks a reader.",
  },
});
