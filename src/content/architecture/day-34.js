// Day 34 · When the link breaks, you pick: correct or available.
// Based on the "Consistency, CAP and PACELC" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const regions = scene({
  label: "Two regions, one kettle, one broken link",
  concern: "Region B cannot know what Region A sold, so it must refuse or guess.",
  cols: 3,
  rows: 2,
  nodes: [
    N("a", "Region A", "infra", 0, 0, "Keeps a stock count for the Blue Kettle. One is left.", ["Sells the last kettle"]),
    N("link", "Link", "shield", 1, 0, "The connection between the regions. It goes down.", ["Both regions still run"], { sublabel: "down" }),
    N("b", "Region B", "infra", 2, 0, "Keeps its own stock count, which still says 1.", ["Cannot confirm the real count"]),
    N("page", "Product page", "ui", 1, 1, "Answers from its own region's copy. An old count costs little.", ["Stays available"]),
    N("checkout", "Checkout", "service", 2, 1, "Reduces stock, so a wrong count costs a cancelled order.", ["Refuses when it cannot confirm"]),
  ],
  edges: [E("a", "link", "sells"), E("link", "b", "never arrives"), E("b", "checkout", "confirm?"), E("b", "page", "own copy")],
});

const steps = [
  step("a", "link", "The link goes down", "Both regions still run, but cannot share changes. A customer in Region A buys the last kettle.", { fail: ["link"] }),
  step("link", "b", "Region B never hears", "Its stock still says 1. Accepting an order would sell the same kettle twice; refusing keeps the count correct.", { fail: ["b"] }),
  step("b", "checkout", "Checkout stays correct", "It cannot confirm the count, so it shows “Try again in a moment”. A wrong count would cost a cancelled order."),
  step("b", "page", "The product page stays available", "It keeps answering from its own region. An old count costs little. When the link returns, stock says 0 in both."),
];

export default makeArticle({
  day: 34,
  week: 6,
  title: "When the link breaks, you pick: correct or available",
  subtitle: "Week 6: Consistency, CAP and PACELC",
  introduction:
    "When copies of data cannot talk to each other, a system must choose between giving a correct answer and giving any answer. This lesson covers the CAP theorem, why the choice is per feature, and what PACELC adds for the normal day.",
  whyItMatters:
    "Two regions, one kettle left, and the link between them is down: refuse an order, or sell it twice.",
  objectives: [
    "Explain the choice CAP forces during a network partition.",
    "Choose per feature by asking what a wrong answer costs.",
    "Explain what PACELC adds for the days when the link is up.",
  ],
  outcomes: ["Decide, for your busiest feature, what it should do when its data copies cannot talk."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop keeps the stock count for a Blue Kettle in Region A and Region B. One kettle is left. The link between the regions goes down. A customer in Region A buys the kettle. Region B never hears about it, and a customer there buys it too." },
      { type: "callout", tone: "idea", title: "The idea", text: "During the break, Region B can refuse the order and stay correct, or accept it and sell the same kettle twice. You get one, not both. Decide per feature what you give up when the link breaks." },
    ],
    keyTakeaways: ["Each region assumed its own count was current. With the link down, the counts no longer matched."],
    context: {
      terms: [{ term: "Network partition", definition: "A break in the link between copies of data, so they cannot share changes." }],
      insights: ["Both regions still run during the break. They just cannot talk."],
      related: ["Day 31: CQRS", "Day 35: Caching"],
    },
  },

  core: {
    title: "While the link is down, you pick one",
    description: "The CAP theorem, and how to choose per feature.",
    blocks: [
      {
        type: "comparison", title: "Correct or available",
        columns: [{ id: "c", label: "Correct (consistency)" }, { id: "a", label: "Available (availability)" }],
        rows: [
          { label: "Region B", values: { c: "Refuses and shows “Try again in a moment”.", a: "Accepts the order." } },
          { label: "Upside", values: { c: "No wrong count.", a: "Everyone gets an answer." } },
          { label: "Downside", values: { c: "One customer sees an error.", a: "The kettle is sold twice, and one order is cancelled later." } },
        ],
        guidance: [{ when: "In one line:", choose: "you get correct or available during a split, never both." }],
      },
      {
        type: "decisionSimulator", title: "Refuse, or answer from a copy?",
        intro: "Ask what a wrong answer costs in each feature.",
        questions: [{ key: "cost", label: "Would a wrong answer cost real money or trust?" }],
        verdicts: { correct: { label: "Stay correct", text: "Refuse when it cannot confirm." }, available: { label: "Stay available", text: "Answer from the local copy. An old value costs little." } },
        table: { T: "correct", F: "available" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Checkout reducing the stock of the last kettle.", cost: true, verdict: "correct", explanation: "A wrong count costs a cancelled order." },
          { id: "s2", text: "The stock count shown on a product page.", cost: false, verdict: "available", explanation: "An old count costs little." },
          { id: "s3", text: "A bank balance used to approve a transfer.", cost: true, verdict: "correct", explanation: "A wrong balance costs real money." },
          { id: "s4", text: "A “customers also viewed” list.", cost: false, verdict: "available", explanation: "Slightly old suggestions cost almost nothing." },
        ],
      },
    ],
    keyTakeaways: ["During a partition, choose correct or available.", "Choose per feature, by what a wrong answer costs."],
    context: {
      terms: [
        { term: "Consistency", definition: "Every answer is correct." },
        { term: "Availability", definition: "Every request gets an answer." },
      ],
      insights: ["One choice for the whole system is too strict for some features and too loose for others."],
      related: ["Day 10: Quality attributes", "Day 11: Trade-offs"],
    },
  },

  how: {
    title: "The same kettle, handled safely",
    description: "What each feature does when the link goes down.",
    blocks: [
      { type: "flow", spec: { alt: "Two regions with a broken link, a product page and checkout", ...regions }, steps, title: "Correct where it counts, available where it does not", explanation: "One customer waits a moment. Nobody pays for a kettle that is gone." },
      {
        type: "rows", title: "PACELC covers the normal day", items: [
          { title: "CAP, link down", text: "Choose correct or available." },
          { title: "PACELC, link up, wait", text: "Region B confirms each change, so data is fresh but requests are slower." },
          { title: "PACELC, link up, do not wait", text: "Requests are faster, but Region B can be briefly out of date." },
          { title: "Both ask the same thing", text: "What do you give up?" },
        ],
      },
    ],
    keyTakeaways: ["CAP covers the break; PACELC covers the normal day.", "On a normal day the trade is speed against fresh data."],
    context: {
      terms: [{ term: "PACELC", definition: "An extension of CAP that adds the trade-off on days when the link is up: latency against consistency." }],
      insights: ["PACELC adds what CAP leaves out."],
      related: ["Day 35: Caching strategies"],
    },
  },

  why: {
    title: "Why it matters, and when to think about it",
    description: "Three mistakes teams make with CAP.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "“We choose CA.”", reality: "A network split can always happen, so you only choose what to give up during one." },
          { myth: "One choice for the whole system.", reality: "Features differ in what a wrong answer costs." },
          { myth: "Only the broken case matters.", reality: "Most days the trade is speed against fresh data." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When to think about this early",
        items: ["You keep copies of data in several regions or servers.", "A wrong answer is costly, like a kettle sold twice.", "Some features can show old data and others cannot."],
      },
      {
        type: "deeper", title: "When the link breaks, what should your busiest feature do?", minutes: 1,
        blocks: [{ type: "list", items: ["Refuse and show an error.", "Accept and fix conflicts later.", "We have not decided."] }],
      },
    ],
    keyTakeaways: ["Decide per feature what you give up when the link breaks."],
    context: {
      terms: [{ term: "Conflict", definition: "Two copies of data that changed separately and now disagree." }],
      insights: ["Best fit: anything that counts a limited thing: stock, seats, balances."],
      related: ["Day 37: Sagas"],
    },
  },

  recap: [
    "When copies of data cannot talk (a partition), you choose between correct and available.",
    "Correct means refusing when you cannot confirm; available means answering from your own copy.",
    "Choose per feature, by what a wrong answer would cost.",
    "PACELC adds the normal day: wait for the other copy (fresh, slower) or do not (fast, briefly old).",
    "Do not say “we choose CA”: a split can always happen.",
  ],

  quiz: [
    q("concept", "What does CAP force you to choose during a partition?", ["Speed or cost", "Correct or available", "Fast or cheap", "Secure or open"], 1, "You get one, not both."),
    q("concept", "What does “available” mean in CAP?", ["Every request gets an answer", "Every answer is correct", "The service is cheap", "The service is simple"], 0, "Consistency is about correctness; availability is about answering."),
    q("concept", "What does PACELC add?", ["Another failure mode", "The normal day, with the link up: latency against freshness", "A fourth letter to CAP only", "A new database"], 1, "Wait for the other copy and be slower but fresh, or do not wait and be faster but briefly old."),
    q("concept", "Why is “we choose CA” misleading?", ["CA is slow", "A network split can always happen, so you only choose what to give up during one", "CA is insecure", "CA does not exist"], 1, "The choice is made for the split."),
    q("concept", "How should the choice be made?", ["Once, for the whole system", "Per feature, by what a wrong answer costs", "By vote", "At random"], 1, "Features differ in the cost of being wrong."),
    q("scenario", "What should checkout do?", ["Accept the order", "Refuse, with “Try again in a moment”: a wrong count would cost a cancelled order", "Sell it twice", "Wait forever"], 1, "Checkout stays correct.", "The link is down, and Region B cannot confirm whether the last kettle is still in stock."),
    q("scenario", "What should the product page do?", ["Show an error", "Keep answering from its own region: an old count costs little", "Go offline", "Wait for the link"], 1, "It stays available.", "The same link is down, and a customer is browsing the kettle's page."),
    q("scenario", "Which choice fits a seat-booking feature?", ["Stay available and sell the seat twice", "Stay correct: a double-booked seat costs trust and money", "Disable the feature", "Show random seats"], 1, "Anything that counts a limited thing favours correctness.", "A flight booking system loses the link between two regions."),
    q("advanced", "Why is one choice for the whole system a poor idea?", ["It is hard to code", "It is too strict for some features and too loose for others", "It is cheaper", "It breaks CAP"], 1, "Per feature is more precise."),
    q("advanced", "Why does the normal day matter?", ["It does not", "Most days the link is up, and the trade is speed against fresh data", "It is the rarer case", "It replaces CAP"], 1, "That is what PACELC adds."),
  ],

  reflection: "When the link between your data copies breaks, what should your busiest feature do?",

  next: {
    day: 35,
    title: "A cache is a copy, and copies go stale",
    connection: "Today covered copies of data that cannot talk. Tomorrow covers the simplest copy of all: a cache.",
  },
});
