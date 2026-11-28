// Day 30 · Announce what happened, do not call everyone.
// Based on the "Event-driven architecture" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const broker = scene({
  label: "Checkout announces, others react",
  concern: "Checkout publishes OrderPlaced to a broker and answers the customer at once.",
  cols: 3,
  rows: 3,
  nodes: [
    N("checkout", "Checkout", "service", 0, 1, "Saves the order, publishes OrderPlaced, and answers the customer at once.", ["Says what happened", "Does not say who should act"]),
    N("broker", "Broker", "queue", 1, 1, "Holds the OrderPlaced message until each subscriber reads it.", ["Kafka and RabbitMQ are common brokers"], { sublabel: "OrderPlaced" }),
    N("email", "Email", "service", 2, 0, "Subscribes and sends the receipt.", ["If Email is down, its copy waits"]),
    N("inventory", "Inventory", "service", 2, 1, "Subscribes and reserves the stock.", ["Reacts on its own"]),
    N("loyalty", "Loyalty", "service", 2, 2, "Subscribes and adds the points.", ["Reacts on its own"]),
    N("analytics", "Analytics", "chart", 1, 2, "Subscribes later, with no change in Checkout.", ["A new subscriber"]),
  ],
  edges: [E("checkout", "broker", "OrderPlaced"), E("broker", "email", "copy"), E("broker", "inventory", "copy"), E("broker", "loyalty", "copy"), E("broker", "analytics", "copy")],
});

const steps = [
  step("checkout", "broker", "Checkout publishes a fact", "OrderPlaced, with the order ID and the customer ID, goes to the broker, and the customer gets an answer at once."),
  step("broker", "email", "Email is down, its copy waits", "A slow service delays only its own work, not the order. The copy waits in the broker until Email is back.", { fail: ["email"] }),
  step("broker", "inventory", "Inventory and Loyalty react", "Each subscribed to OrderPlaced. Each reacts on its own: reserve the stock, add the points."),
  step("broker", "analytics", "Analytics subscribes", "Analytics subscribes to OrderPlaced, and Checkout does not change."),
];

export default makeArticle({
  day: 30,
  week: 5,
  title: "Announce what happened, do not call everyone",
  subtitle: "Week 5: Event-driven architecture",
  introduction:
    "In event-driven architecture, a service announces a fact as an event, and other services decide how to react. This lesson covers how events, brokers and subscribers fit together, and when to choose a call, an event, a queue or a topic.",
  whyItMatters:
    "A service that calls every other service one by one is tied to all of them, and a slow one blocks everyone.",
  objectives: [
    "Explain an event, a broker and a subscriber.",
    "Choose between a call, an event, a queue and a topic.",
    "Name three ways teams get events wrong.",
  ],
  outcomes: ["Spot where one fact in your system has many reactions."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "Checkout saves an order, then calls Email, Inventory and Loyalty one after another. Email is slow today, so Checkout waits and the customer sees a spinner. Loyalty never gets its call. Then the team adds Analytics, so Checkout needs new code and a new release." },
      { type: "callout", tone: "idea", title: "The idea", text: "Checkout assumed it must call every service that cares, and wait for each. So it is tied to all of them. Announce what happened, and let each service decide." },
    ],
    keyTakeaways: ["The more a service calls, the more it is tied to."],
    context: {
      terms: [{ term: "Event-driven architecture", definition: "Services announce facts as events, and others decide how to react." }],
      insights: ["Checkout says what happened. It does not say who should act."],
      related: ["Day 20: Domain events", "Day 29: Microservices"],
    },
  },

  core: {
    title: "An event announces what already happened",
    description: "Events, brokers and subscribers.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Event",
        text: "A short message that records a fact, such as OrderPlaced. Checkout publishes it with the order ID and the customer ID. A broker, a middleman that holds messages, keeps it safe until it is read.",
      },
      {
        type: "rows", title: "Services subscribe to the events they care about", items: [
          { title: "Email", text: "Subscribes to OrderPlaced and sends the receipt." },
          { title: "Inventory", text: "Subscribes and reserves the stock." },
          { title: "Loyalty", text: "Subscribes and adds the points." },
        ],
      },
      {
        type: "decisionSimulator", title: "Call, event or queue?",
        intro: "Choose by what the sender needs back.",
        questions: [
          { key: "answer", label: "Does the sender need an answer back, right now?" },
          { key: "many", label: "Should every interested service get its own copy?" },
        ],
        verdicts: { call: { label: "A call", text: "Ask one service and wait for its answer." }, event: { label: "An event (topic)", text: "Announce a fact, and every subscriber gets its own copy." }, queue: { label: "A queue", text: "One worker takes each message and does the job." } },
        table: { TF: "call", TT: "call", FT: "event", FF: "queue" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Ask Pricing for the price of a basket and use it straight away.", answers: { answer: true, many: false }, verdict: "call", explanation: "The sender needs the answer, so it asks one service and waits." },
          { id: "s2", text: "Tell Email, Inventory and Loyalty that an order was placed.", answers: { answer: false, many: true }, verdict: "event", explanation: "One fact, many reactions, and no reason for the sender to wait." },
          { id: "s3", text: "Hand each uploaded photo to exactly one worker to resize.", answers: { answer: false, many: false }, verdict: "queue", explanation: "A queue: one worker takes each message and does the job." },
        ],
      },
    ],
    keyTakeaways: ["An event is a fact; a broker holds it until each subscriber reads it.", "Choose by what the sender needs back."],
    context: {
      terms: [
        { term: "Broker", definition: "A middleman that holds messages until they are read, such as Kafka or RabbitMQ." },
        { term: "Subscriber", definition: "A service that tells the broker which events it wants." },
        { term: "Topic", definition: "A channel where every subscriber gets its own copy of each event." },
      ],
      insights: ["Kafka and RabbitMQ are common brokers."],
      related: ["Day 36: Queues, streams and the outbox"],
    },
  },

  how: {
    title: "Now Email can be slow and nobody waits",
    description: "The same order, with the event in place.",
    blocks: [
      { type: "flow", spec: { alt: "Checkout publishing OrderPlaced to a broker with four subscribers", ...broker }, steps, title: "One fact, many reactions", explanation: "A slow service delays only its own work, not the order." },
      { type: "callout", tone: "tip", title: "Where it fits", text: "Call: ask one service and wait. Event: announce a fact and any service may react. Queue: one worker takes each message. Topic: every subscriber gets its own copy." },
    ],
    keyTakeaways: ["The broker decouples sender and receivers in time.", "New subscribers need no change in the sender."],
    context: {
      terms: [{ term: "Decoupling", definition: "Reducing how much one part needs to know about another." }],
      insights: ["If a service is down, its copy waits in the broker."],
      related: ["Day 23: Coupling and cohesion"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Three common mistakes, and when events pay off.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Send commands as events.", reality: "An event says what happened, not what others must do." },
          { myth: "Each event arrives exactly once.", reality: "A service can get it twice, so handling it twice must be safe." },
          { myth: "Losing track of an order is fine.", reality: "Log the same order ID in every service so you can follow it." },
          { myth: "Put the whole order into every event.", reality: "Every subscriber then depends on its shape." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When it is worth the effort",
        items: ["Several services react to the same fact.", "The sender should not wait for the result.", "Work arrives in bursts, and services need time to catch up."],
      },
      {
        type: "deeper", title: "How do your services learn that something happened?", minutes: 1,
        blocks: [{ type: "list", items: ["Call each one.", "Events or messages.", "They keep checking."] }],
      },
    ],
    keyTakeaways: ["Announce what happened. Let each service decide."],
    context: {
      terms: [{ term: "Idempotent", definition: "Safe to handle more than once, with the same result." }],
      insights: ["Best fit: one fact, many reactions, and no reason for the sender to wait."],
      related: ["Day 36: The outbox pattern"],
    },
  },

  recap: [
    "An event announces a fact that already happened, such as OrderPlaced.",
    "A broker holds events until each subscriber reads them.",
    "Subscribers react on their own, and new ones need no change in the sender.",
    "Call to ask and wait; event to announce; queue for one worker; topic for a copy each.",
    "Do not send commands as events, assume exactly-once delivery, or lose track of an order.",
  ],

  quiz: [
    q("concept", "What does an event announce?", ["A command", "A fact that already happened", "A request", "A bug"], 1, "Checkout says what happened. It does not say who should act."),
    q("concept", "What is a broker?", ["A person", "A middleman that holds messages until they are read", "A database", "A testing tool"], 1, "Kafka and RabbitMQ are common brokers."),
    q("concept", "What does subscribing mean?", ["Paying for a service", "Telling the broker which events you want", "Deleting events", "Publishing events"], 1, "Email subscribes to OrderPlaced and sends the receipt."),
    q("concept", "Which fits a queue?", ["Every subscriber gets a copy", "One worker takes each message and does the job", "Ask and wait", "Store forever"], 1, "A topic gives every subscriber its own copy."),
    q("concept", "What can a service not assume about events?", ["That they are in JSON", "That each arrives exactly once", "That they have names", "That they are small"], 1, "A service can get it twice, so handling it twice must be safe."),
    q("scenario", "What is the benefit of the event?", ["Email is faster", "A slow service delays only its own work, not the order", "No broker is needed", "No logging is needed"], 1, "If Email is down, its copy waits in the broker.", "Email is slow today, and Checkout publishes OrderPlaced instead of calling it."),
    q("scenario", "What changes in Checkout?", ["A new release", "Nothing: Analytics subscribes to OrderPlaced", "A new database", "A rewrite"], 1, "That is what decoupling buys.", "The team wants to add Analytics."),
    q("scenario", "What is wrong?", ["Nothing", "A command dressed up as an event: an event says what happened, not what others must do", "The name is too short", "The broker is slow"], 1, "Name events as past-tense facts.", "A team publishes an event called SendReceipt."),
    q("advanced", "Why log the same order ID in every service?", ["For billing", "So you can follow one order across services when events scatter its work", "For caching", "To reduce storage"], 1, "Without it, an order is lost in the middle of asynchronous work."),
    q("advanced", "When are events a poor fit?", ["When many services react", "When the sender needs an answer back immediately", "When work arrives in bursts", "When the sender should not wait"], 1, "That is a job for a call."),
  ],

  reflection: "How do your services learn that something happened: call each one, events or messages, or they keep checking?",

  next: {
    day: 31,
    title: "Saving and reading orders need different models",
    connection: "Today covered announcing facts. Tomorrow covers a related idea: giving saving and reading their own models.",
  },
});
