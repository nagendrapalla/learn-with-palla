// Day 29 · Every service adds a call that can fail.
// Based on the "Microservices and their real costs" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const calls = scene({
  label: "Checkout, Billing and Inventory",
  concern: "A call to another service goes over the network, where it can be slow or fail.",
  cols: 3,
  rows: 2,
  nodes: [
    N("checkout", "Checkout", "service", 1, 0, "Takes the customer's order. Sets a timeout on every call to Billing.", ["Decides what happens when Billing fails"]),
    N("billing", "Billing", "service", 0, 0, "Takes payment. Its own deploy, logs and alerts.", ["One day it is slow"]),
    N("inventory", "Inventory", "service", 2, 0, "Reserves stock. Fine in this story.", ["Not affected"]),
    N("pending", "Payment pending", "doc", 1, 1, "The fallback: save the order, tell the customer, retry later.", ["Customers can still place orders"]),
    N("trace", "Request ID", "chart", 0, 1, "Every service logs the same ID, so one order can be followed across all of them.", ["OpenTelemetry follows a request"]),
  ],
  edges: [E("checkout", "billing", "network call"), E("checkout", "inventory", "network call"), E("checkout", "pending", "fallback"), E("trace", "billing", "same ID")],
});

const steps = [
  step("checkout", "billing", "Before the fix: Billing is slow", "Checkout waits, requests pile up behind it, and customers cannot pay, though Inventory is fine. Checkout assumed calling Billing was as safe as a function call.", { fail: ["billing"] }),
  step("checkout", "billing", "A timeout on every call", "The call times out, so Checkout stops waiting. It never waits forever."),
  step("checkout", "pending", "A fallback", "Checkout saves the order as payment pending and tells the customer. Billing recovers, Checkout retries, and the order completes."),
  step("trace", "billing", "One request ID everywhere", "Every service logs the same request ID, so a slow service is easy to find. A tracing tool such as OpenTelemetry follows one request across services."),
];

export default makeArticle({
  day: 29,
  week: 5,
  title: "Every service adds a call that can fail",
  subtitle: "Week 5: Microservices and their real costs",
  introduction:
    "Splitting a system into microservices gives teams independence, and you pay for it on every request. This lesson covers the costs, the habits that make a network call safe, and when the price is worth paying.",
  whyItMatters:
    "A function call never failed halfway. A network call can be slow or fail, and a system that does not plan for that stalls.",
  objectives: [
    "Explain how a microservice turns a function call into a network call.",
    "Name three habits that make a call safe: timeouts, fallbacks and a shared request ID.",
    "Say when the cost of microservices is worth paying.",
  ],
  outcomes: ["Decide whether a split in your own system buys something real."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop splits into Checkout, Billing and Inventory services. Checkout now calls Billing over the network. One day Billing is slow. Checkout waits, requests pile up behind it, and customers cannot pay, though Inventory is fine." },
      { type: "callout", tone: "idea", title: "The idea", text: "Checkout assumed calling Billing was as safe as a function call. A network call can be slow or fail, and nothing planned for that. Every service buys you independence and costs you a network call." },
    ],
    keyTakeaways: ["You buy independence, and you pay with network calls."],
    context: {
      terms: [{ term: "Microservice", definition: "A part of a system built and deployed by itself, so talking to it means a network call." }],
      insights: ["Before the split, the call was inside the same app and answered at once."],
      related: ["Day 28: Modular monolith", "Day 30: Event-driven architecture"],
    },
  },

  core: {
    title: "The running cost of every service",
    description: "What a split costs, and what each way of building costs you.",
    blocks: [
      {
        type: "rows", title: "Three costs", items: [
          { title: "Network calls", text: "They can be slow or fail, which function calls never did." },
          { title: "More to look after", text: "Each service has its own deploy, logs and alerts." },
          { title: "Split data", text: "One database transaction no longer covers a whole order." },
        ],
      },
      {
        type: "comparison", title: "What each way of building costs you",
        columns: [{ id: "a", label: "One app" }, { id: "m", label: "Modular monolith" }, { id: "s", label: "Microservices" }],
        rows: [
          { label: "Deploys", values: { a: "One", m: "One", s: "Separate for each service" } },
          { label: "A call between parts", values: { a: "A function call", m: "A function call", s: "Crosses the network" } },
          { label: "Boundaries", values: { a: "Few", m: "Clear modules", s: "Clear, with a network in the middle" } },
        ],
        guidance: [{ when: "Remember:", choose: "the more you split, the more calls can fail." }],
      },
    ],
    keyTakeaways: ["A call that crosses the network can be slow or fail.", "The more you split, the more calls can fail."],
    context: {
      terms: [{ term: "Network call", definition: "A request sent between processes or machines. It can be slow, or fail." }],
      insights: ["Each service has its own deploy, logs and alerts to look after."],
      related: ["Day 37: Sagas"],
    },
  },

  how: {
    title: "Who pays, and how",
    description: "The team that splits the system pays the bill, with three habits.",
    blocks: [
      { type: "flow", spec: { alt: "Checkout calling Billing and Inventory over the network, with a fallback and a request ID", ...calls }, steps, title: "A slow Billing no longer stops checkout", explanation: "The failure still happens, but it stays inside one service." },
      {
        type: "checklist", id: "net-habits", title: "Habits that make a network call safe",
        intro: "Tick the ones your own system has.",
        items: ["Every call to another service has a timeout.", "Callers decide what happens when the other service fails.", "Every service logs the same request ID."],
      },
    ],
    keyTakeaways: ["Timeouts, fallbacks and a shared request ID are part of the price.", "The caller decides what to do when a call fails."],
    context: {
      terms: [
        { term: "Timeout", definition: "A limit on how long to wait for a call before giving up." },
        { term: "Fallback", definition: "What to do when a call fails, such as saving the order as payment pending." },
      ],
      insights: ["A tracing tool such as OpenTelemetry follows one request across services."],
      related: ["Day 33: Choosing a database"],
    },
  },

  why: {
    title: "Why it matters, and when it is worth it",
    description: "Three common mistakes, and three good reasons to split.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Split before the boundaries are clear.", reality: "A wrong cut is hard to move once a network sits in the middle." },
          { myth: "Share one database between services.", reality: "They still change together, so you pay the cost without the independence." },
          { myth: "Make services very small.", reality: "Every extra service adds one more call that can fail." },
        ],
      },
      {
        type: "decisionSimulator", title: "Is a separate service worth its cost?",
        questions: [
          { key: "teams", label: "Do separate teams need to release on their own schedule?" },
          { key: "scale", label: "Does one part need to scale much more, or need its own isolation or technology?" },
        ],
        verdicts: { yes: { label: "The cost may be worth paying", text: "Independence solves a real problem." }, no: { label: "Probably not yet", text: "A modular monolith gives you boundaries without the network." } },
        table: { TT: "yes", TF: "yes", FT: "yes", FF: "no" },
        legend: true,
        scenarios: [
          { id: "s1", text: "A payments team and a catalogue team keep blocking each other's releases.", answers: { teams: true, scale: false }, verdict: "yes", explanation: "Separate teams need their own release schedule." },
          { id: "s2", text: "One team owns the whole app and nothing needs to scale separately.", answers: { teams: false, scale: false }, verdict: "no", explanation: "You would pay the network cost with nothing in return." },
          { id: "s3", text: "Image processing needs far more capacity than the rest of the system.", answers: { teams: false, scale: true }, verdict: "yes", explanation: "One part must scale much more than the rest." },
        ],
      },
      {
        type: "deeper", title: "How does your system handle a slow service?", minutes: 1,
        blocks: [{ type: "list", items: ["Timeouts and fallbacks.", "We wait and hope.", "Not handled yet."] }],
      },
    ],
    keyTakeaways: ["Every service buys you independence and costs you a network call."],
    context: {
      terms: [{ term: "Independence", definition: "A team being able to change and release its part without waiting for others." }],
      insights: ["Best fit: a system and a team that have outgrown a single release."],
      related: ["Day 28: Modular monolith"],
    },
  },

  recap: [
    "A microservice is built and deployed by itself, so every call to it is a network call.",
    "Network calls can be slow or fail, and each service adds deploys, logs and alerts.",
    "Make a call safe with a timeout, a fallback and a shared request ID.",
    "Do not split before the boundaries are clear, share a database, or make services tiny.",
    "It pays off when independence solves a real problem.",
  ],

  quiz: [
    q("concept", "What changes when code moves to a separate service?", ["Nothing", "A function call becomes a network call that can be slow or fail", "Tests become unnecessary", "The code runs faster"], 1, "That is the price of independence."),
    q("concept", "Why set a timeout on a call?", ["To make it faster", "So the caller never waits forever on a slow service", "To log it", "To bill for it"], 1, "A timeout stops one slow service from stalling the rest."),
    q("concept", "What is a request ID for?", ["Billing", "Following one order across all services", "Authentication", "Caching"], 1, "Every service logs the same ID."),
    q("concept", "Which tool is mentioned for following a request across services?", ["OpenTelemetry", "ArchUnit", "Pact", "Kafka"], 0, "A tracing tool follows one request across services."),
    q("concept", "Why does a shared database between services defeat the purpose?", ["It is slower", "They still change together, so you pay the cost without the independence", "It is insecure", "It is more expensive per query"], 1, "Independence needs independent data."),
    q("scenario", "What should Checkout do?", ["Wait for Billing indefinitely", "Time out, save the order as payment pending, and retry when Billing recovers", "Stop taking orders", "Skip payment"], 1, "The failure then stays inside one service.", "Billing is slow and customers cannot pay."),
    q("scenario", "Is splitting worth it?", ["Yes, always", "Probably not: one team owns everything and nothing needs to scale separately", "Yes, to look modern", "Only on weekends"], 1, "A modular monolith gives clear boundaries without network calls.", "A small team wants microservices for a small app."),
    q("scenario", "What is the problem?", ["None", "Splitting before the boundaries are clear: a wrong cut is hard to move once a network is in the middle", "Too few services", "Slow code"], 1, "Draw the boundaries first, as in Day 28.", "Teams split a system, then find they cut in the wrong place."),
    q("advanced", "Why does every extra service add another call that can fail?", ["Services are unreliable", "More services means more network calls between them, each of which can be slow or fail", "Calls are free", "Services share one clock"], 1, "Very small services multiply the calls."),
    q("advanced", "What does “the team that splits the system pays the bill” mean?", ["It pays for servers", "The caller must set timeouts, decide fallbacks and add tracing, to cope with failure", "It writes the docs", "It owns the database"], 1, "Those are habits that make network calls safe to depend on."),
  ],

  reflection: "How does your system handle a slow service: timeouts and fallbacks, we wait and hope, or not handled yet?",

  next: {
    day: 30,
    title: "Announce what happened, do not call everyone",
    connection: "Today covered the cost of calling other services. Tomorrow covers a way to call fewer of them: announce events instead.",
  },
});
