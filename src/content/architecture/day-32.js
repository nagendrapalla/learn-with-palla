// Day 32 · Serverless pays per run, not per idle hour.
// Based on the "Serverless and edge computing" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const fn = scene({
  label: "One copy runs for each upload",
  concern: "The platform runs ResizePhoto when work arrives, and bills only for the runs.",
  cols: 3,
  rows: 2,
  nodes: [
    N("upload", "Photo upload", "ui", 0, 0, "Most days a few photos arrive. On sale day, a lot arrive at once.", ["Spiky work"]),
    N("fn", "ResizePhoto", "gear", 1, 0, "A function. The platform starts a copy per photo, and each copy stops when done.", ["Short run", "No memory between runs"], { sublabel: "function" }),
    N("storage", "Storage", "db", 2, 0, "Where anything a function must keep goes, because it forgets between runs.", ["Holds the resized photos"]),
    N("bill", "Bill", "money", 1, 1, "Charged per run. When no photos arrive, nothing runs and nothing is billed.", ["Pay for the work done"]),
  ],
  edges: [E("upload", "fn", "per upload"), E("fn", "storage", "saves"), E("fn", "bill", "per run")],
});

const steps = [
  step("upload", "fn", "A copy for each upload", "The shop writes ResizePhoto and says it should run on every upload. The platform starts a copy for each photo and as many as needed."),
  step("fn", "storage", "Anything to keep goes to storage", "A function keeps no memory between runs, so what matters is saved to storage. Each run also has a time limit."),
  step("fn", "bill", "Billed per run", "On a quiet day a few copies run and the bill is small. On sale day many run at once. Nothing runs when nothing arrives."),
  step("upload", "fn", "The trade: a cold start", "After a quiet spell the first run starts slower, because the platform must start a fresh copy. That is a cold start.", { fail: ["fn"] }),
];

export default makeArticle({
  day: 32,
  week: 5,
  title: "Serverless pays per run, not per idle hour",
  subtitle: "Week 5: Serverless and edge computing",
  introduction:
    "A server costs the same every day. A function costs only when it runs. This lesson covers how serverless works, its three limits, and where edge computing fits.",
  whyItMatters:
    "A server sized for sale day costs money on every other day too, and one sized for a normal day cannot keep up on sale day.",
  objectives: [
    "Explain serverless: you write a function, the platform runs it and bills per run.",
    "Name its costs: cold starts, time limits and no memory between runs.",
    "Say where always-on servers, serverless and the edge each fit.",
  ],
  outcomes: ["Decide whether a spiky piece of work in your system suits serverless."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop lets sellers upload product photos. Most days a few arrive, and on sale day a lot arrive at once. A server sized for sale day sits idle the rest of the month, and the shop still pays for it. A server sized for a normal day cannot keep up on sale day." },
      { type: "callout", tone: "idea", title: "The idea", text: "A server has one fixed size, but the number of photos changes every day. Pay for the work done, and plan for the cold start." },
    ],
    keyTakeaways: ["The size of the server and the size of the load do not match."],
    context: {
      terms: [{ term: "Serverless", definition: "The platform runs your function when work arrives and bills per run. You do not size or manage a server." }],
      insights: ["A server is paid for even when it sits idle."],
      related: ["Day 29: Microservices", "Day 30: Event-driven architecture"],
    },
  },

  core: {
    title: "Serverless: pay for runs",
    description: "What you write, what the platform does, and where the edge fits.",
    blocks: [
      {
        type: "rows", title: "Who does what", items: [
          { title: "You write the function", text: "The shop writes ResizePhoto and says it should run on every upload." },
          { title: "The platform runs it", text: "It starts a copy for each photo. The copy resizes it, then stops." },
          { title: "You pay for the runs", text: "When no photos arrive, nothing runs and nothing is billed." },
        ],
      },
      {
        type: "comparison", title: "Three places to run the shop's code",
        columns: [{ id: "s", label: "Always-on server" }, { id: "f", label: "Serverless function" }, { id: "e", label: "Edge" }],
        rows: [
          { label: "Paid for", values: { s: "All month", f: "Per run", e: "Per run, near the customer" } },
          { label: "Good fit", values: { s: "Steady work", f: "ResizePhoto, per upload", e: "Small functions such as PickCurrency, which shows the right currency" } },
          { label: "Where", values: { s: "A server you manage", f: "The platform's data centres", e: "Data centres near the customer" } },
        ],
        guidance: [{ when: "Remember:", choose: "the data itself stays in the main region." }],
      },
    ],
    keyTakeaways: ["Serverless bills per run, not per idle hour.", "Edge computing runs small functions near the customer."],
    context: {
      terms: [{ term: "Edge computing", definition: "Running small functions in data centres close to the customer." }],
      insights: ["Serverless sits between always-on servers and the edge."],
      related: ["Day 35: Caching strategies"],
    },
  },

  how: {
    title: "Sale day costs what it uses",
    description: "A function per upload, and the three limits.",
    blocks: [
      { type: "flow", spec: { alt: "A photo upload triggering a ResizePhoto function that saves to storage and is billed per run", ...fn }, steps, title: "ResizePhoto, step by step", explanation: "The shop stops paying for idle time and accepts a slower first run." },
      {
        type: "columns", title: "The costs", columns: [
          { title: "Cold start", tone: "hot", style: "squares", items: ["The first run after a quiet spell is slower", "Check any step a customer waits on"] },
          { title: "Time limit", style: "squares", items: ["Each run has a time limit", "Long jobs are stopped when they hit it"] },
          { title: "No memory", style: "squares", items: ["A function forgets between runs", "Save what matters to storage"] },
        ],
      },
    ],
    keyTakeaways: ["Three limits: cold starts, a time limit, and no memory between runs.", "Save anything that matters to storage."],
    context: {
      terms: [{ term: "Cold start", definition: "The slower first run after a quiet spell, while the platform starts a fresh copy." }],
      insights: ["Plan for the cold start on any path a customer waits on."],
      related: ["Day 10: Quality attributes"],
    },
  },

  why: {
    title: "Why it matters, and when to use it",
    description: "Three mistakes, and when it fits.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Cold starts do not matter.", reality: "The first run after a quiet spell is slower, so check any step a customer waits on." },
          { myth: "Keep state inside the function.", reality: "It forgets everything between runs. Save what matters to storage." },
          { myth: "Put long jobs in a function.", reality: "Each run has a time limit and is stopped when it hits it." },
        ],
      },
      {
        type: "decisionTree", title: "Does serverless fit?",
        start: "a",
        nodes: {
          a: { question: "Does the work arrive in bursts, with nothing running most of the time?", yes: "b", no: "r1" },
          b: { question: "Is each run short, and does it need no memory of the last one?", yes: "r2", no: "r3" },
          r1: { result: { title: "An always-on server", text: "Steady work is paid for the same either way, and a server is a good fit." } },
          r2: { result: { title: "Serverless fits", text: "Spiky work that is quiet most days and busy on a few. Plan for the cold start.", tone: "tip" } },
          r3: { result: { title: "Probably not a function", text: "Long jobs hit the time limit, and work that needs memory fights the model.", tone: "warning" } },
        },
      },
      {
        type: "deeper", title: "Where does your spiky work run today?", minutes: 1,
        blocks: [{ type: "list", items: ["Always-on servers.", "Serverless functions.", "A mix of both."] }],
      },
    ],
    keyTakeaways: ["Pay for the work done, and plan for the cold start."],
    context: {
      terms: [{ term: "Time limit", definition: "The longest a single function run is allowed to take." }],
      insights: ["Best fit: spiky work that is quiet most days and busy on a few."],
      related: ["Day 33: Choosing a database"],
    },
  },

  recap: [
    "A server costs the same whether busy or idle; serverless bills per run.",
    "You write a function, and the platform runs a copy for each piece of work.",
    "Costs: a cold start, a time limit, and no memory between runs.",
    "Edge functions run near the customer, such as PickCurrency, while the data stays in the main region.",
    "It fits spiky work that is short and needs no memory of the last run.",
  ],

  quiz: [
    q("concept", "What does serverless bill for?", ["Idle hours", "The runs", "The size of the server", "The number of developers"], 1, "When no photos arrive, nothing runs and nothing is billed."),
    q("concept", "What is a cold start?", ["A failed run", "The slower first run after a quiet spell, while a fresh copy starts", "A restart of the database", "A cold server room"], 1, "It is the price of not paying for idle time."),
    q("concept", "Why must a function save important data to storage?", ["Storage is cheaper", "A function keeps no memory between runs", "The function is small", "Storage is faster"], 1, "It forgets everything between runs."),
    q("concept", "What is edge computing?", ["Running small functions in data centres near the customer", "Using older servers", "A type of database", "A testing method"], 0, "PickCurrency, which shows the right currency, is an example."),
    q("concept", "What limits a single function run?", ["A time limit", "A colour limit", "A language limit", "Nothing"], 0, "Long jobs are stopped when they hit it."),
    q("scenario", "What is the likely fit?", ["An always-on server", "Serverless: work arrives in bursts and each run is short", "A database", "A cache"], 1, "It is billed per run, and many copies start when many photos arrive.", "Product photos arrive in a few on most days and a flood on sale day."),
    q("scenario", "What should the team check?", ["Nothing", "Cold starts: the first run after a quiet spell is slower on a path customers wait on", "Disk space", "Font sizes"], 1, "A user-facing step that a customer waits on needs care.", "A serverless function sits on the path of a checkout page."),
    q("scenario", "What is wrong?", ["Nothing", "Long jobs hit the time limit and are stopped", "The function is too fast", "The platform is cold"], 1, "Move long jobs somewhere that can run for longer.", "A function that runs for several minutes keeps being stopped."),
    q("advanced", "Why does a server sized for sale day waste money?", ["Servers are expensive per hour only on sale day", "It sits idle and paid for the rest of the month", "It is too slow", "It is insecure"], 1, "A server costs the same whether busy or idle."),
    q("advanced", "Why does steady work not benefit from serverless?", ["Serverless cannot run steady work", "There is little idle time to stop paying for, and an always-on server is a good fit", "It is illegal", "It is too slow"], 1, "The saving comes from idle time."),
  ],

  reflection: "Where does your spiky work run today: always-on servers, serverless functions, or a mix?",

  next: {
    day: 33,
    title: "Pick the database by the question you ask it",
    connection: "Week 5 covered architecture styles. Week 6 turns to data and distributed systems, starting with how to choose a database.",
  },
});
