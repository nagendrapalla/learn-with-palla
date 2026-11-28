// Day 33 · Pick the database by the question you ask it.
// Based on the "Choosing a database, including vector databases" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const shop = scene({
  label: "Two databases, two questions",
  concern: "Orders need exact records. Product search needs what is closest in meaning.",
  cols: 3,
  rows: 2,
  nodes: [
    N("customer", "Customer", "actor", 0, 0, "Types “coat for rain” into the search box.", ["Describes things in their own words"]),
    N("search", "ProductSearch", "service", 1, 0, "Turns the text into numbers and asks which products are nearest.", ["Uses an embedding model"]),
    N("vector", "Vector DB", "db", 2, 0, "Keeps an embedding for every product, and finds the closest to the query.", ["Answers: which items are closest in meaning?"], { sublabel: "by meaning" }),
    N("checkout", "Checkout", "service", 0, 1, "Needs exactly this order, saved safely.", ["The whole order is saved, or none of it"]),
    N("orders", "Orders DB", "db", 1, 1, "A relational database: data in tables, saved all-or-nothing.", ["Answers: what are the exact records and totals?"], { sublabel: "relational" }),
  ],
  edges: [E("customer", "search", "query"), E("search", "vector", "nearest?"), E("checkout", "orders", "saves")],
});

const steps = [
  step("customer", "search", "“Coat for rain” finds nothing", "A search that matches exact words looks for those words in “Waterproof jacket”, finds none, and shows an empty page.", { fail: ["search"] }),
  step("search", "vector", "Search by meaning", "Each product got an embedding when it was saved: a list of numbers that stands for what the text means. ProductSearch turns the query into numbers and asks which products are nearest."),
  step("search", "vector", "The jacket comes back", "Similar meanings get similar numbers, so “coat for rain” ends up next to “Waterproof jacket”. The page shows the closest products."),
  step("checkout", "orders", "Orders stay where they are", "Checkout needs exactly this order, saved safely. A vector database finds the closest match, which is the wrong question for an order."),
];

export default makeArticle({
  day: 33,
  week: 6,
  title: "Pick the database by the question you ask it",
  subtitle: "Week 6: Choosing a database, including vector databases",
  introduction:
    "Different databases answer different questions. This lesson compares relational, key-value and vector databases through one shop, and shows why moving orders to a vector database would be a mistake.",
  whyItMatters:
    "Using one database for every question means some questions get poor answers: a search for “coat for rain” finds nothing when the product is named “Waterproof jacket”.",
  objectives: [
    "Say which question relational, key-value and vector databases each answer.",
    "Explain embeddings in one sentence.",
    "Decide where a vector database belongs, and where it does not.",
  ],
  outcomes: ["Name the question your busiest database answers."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop keeps its orders in a relational database, which stores data in tables. Checkout saves every order safely: the whole order is saved, or none of it. Then the team adds a product search box, and a customer types “coat for rain”. The search looks for those exact words in “Waterproof jacket”, finds none, and shows an empty page." },
      { type: "callout", tone: "idea", title: "The idea", text: "The search matched words. The customer used different words that mean the same thing. Each database is good at one kind of question." },
    ],
    keyTakeaways: ["Same meaning, different words: matching words is not enough."],
    context: {
      terms: [{ term: "Relational database", definition: "A database that stores data in tables, with all-or-nothing saves." }],
      insights: ["The search box matched words, not meaning."],
      related: ["Day 31: CQRS", "Day 35: Caching"],
    },
  },

  core: {
    title: "Three databases, three questions",
    description: "What each answers, and how a vector database works.",
    blocks: [
      {
        type: "rows", title: "Each database answers a different question", items: [
          { title: "Relational", text: "What are the exact records and totals? Orders live here." },
          { title: "Key-value", text: "What is stored under this one key?" },
          { title: "Vector", text: "Which items are closest in meaning? Product search lives here." },
        ],
      },
      {
        type: "definition", label: "In plain words", term: "Embedding",
        text: "A list of numbers that stands for what a piece of text means. Similar meanings get similar numbers, so “coat for rain” ends up next to “Waterproof jacket”.",
        note: "An embedding model is a program that turns text into numbers. A vector database keeps these lists and finds the ones closest to what the customer typed.",
      },
      {
        type: "decisionSimulator", title: "Which database answers this question?",
        questions: [
          { key: "meaning", label: "Is the question about what is closest in meaning?" },
          { key: "key", label: "Do you always look it up by one known key?" },
        ],
        verdicts: { vector: { label: "A vector database", text: "Closest in meaning, not exact words." }, kv: { label: "A key-value store", text: "What is stored under this one key?" }, relational: { label: "A relational database", text: "Exact records and totals." } },
        table: { TF: "vector", TT: "vector", FT: "kv", FF: "relational" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Find products that match “coat for rain”.", answers: { meaning: true, key: false }, verdict: "vector", explanation: "The customer used different words that mean the same thing." },
          { id: "s2", text: "Load exactly Order A, saved safely.", answers: { meaning: false, key: false }, verdict: "relational", explanation: "Checkout needs exactly this order, not the closest one." },
          { id: "s3", text: "Fetch a value stored under one key.", answers: { meaning: false, key: true }, verdict: "kv", explanation: "A direct lookup by key." },
          { id: "s4", text: "Total the sales for last month.", answers: { meaning: false, key: false }, verdict: "relational", explanation: "Exact records and totals." },
        ],
      },
    ],
    keyTakeaways: ["Relational: exact records and totals. Key-value: one key. Vector: closest in meaning.", "An embedding is a list of numbers standing for meaning."],
    context: {
      terms: [
        { term: "Vector database", definition: "A database that finds items whose embeddings are closest to a query." },
        { term: "Key-value store", definition: "A database that returns what is stored under one key." },
      ],
      insights: ["Each product gets its numbers once, when it is saved."],
      related: ["Day 35: Caching strategies"],
    },
  },

  how: {
    title: "ProductSearch finds the nearest products",
    description: "Orders stay put, and search gets a database of its own.",
    blocks: [
      { type: "flow", spec: { alt: "Customer search flowing through ProductSearch to a vector database, and checkout to an orders database", ...shop }, steps, title: "The same search box, a different result", explanation: "Each database is good at one kind of question." },
    ],
    keyTakeaways: ["Search asks the vector database for the nearest products.", "Orders stay in the relational database."],
    context: {
      terms: [{ term: "Nearest", definition: "Closest in meaning, as measured by the numbers of the embeddings." }],
      insights: ["Keep orders in the relational database. Add vector search only where meaning matters."],
      related: ["Day 20: Domain events"],
    },
  },

  why: {
    title: "Why it matters, and when to add one",
    description: "Three mistakes, and where a vector database fits.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Move orders to a vector database.", reality: "It finds the closest match, but Checkout needs exactly this order, saved safely." },
          { myth: "Use one database for every question.", reality: "Each kind is good at one question." },
          { myth: "Trust the closest match.", reality: "It always returns something, even when nothing is a good match." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When a vector database is worth adding",
        items: ["Customers describe the same thing in different words.", "You need the closest items, not exact matches.", "Exact records and totals stay in the relational database."],
      },
      {
        type: "deeper", title: "What question does your busiest database answer?", minutes: 1,
        blocks: [{ type: "list", items: ["Exact records and totals.", "Items looked up by key.", "Closest match by meaning."] }],
      },
    ],
    keyTakeaways: ["Pick the database by the question you ask it."],
    context: {
      terms: [{ term: "Closest match", definition: "The nearest item, which is not necessarily a good one." }],
      insights: ["A closest match always exists, even if it is poor."],
      related: ["Day 34: Consistency, CAP and PACELC"],
    },
  },

  recap: [
    "Different databases answer different questions.",
    "Relational: exact records and totals. Key-value: what is under one key. Vector: closest in meaning.",
    "An embedding is a list of numbers that stands for meaning; similar meanings get similar numbers.",
    "Keep orders in the relational database, and add vector search only where meaning matters.",
    "A vector database always returns a closest match, even when nothing fits.",
  ],

  quiz: [
    q("concept", "What does a vector database answer?", ["What are the exact totals?", "Which items are closest in meaning?", "What is stored under this key?", "Who owns this record?"], 1, "It uses embeddings to find the closest items."),
    q("concept", "What is an embedding?", ["A table row", "A list of numbers that stands for what text means", "A programming language", "An index name"], 1, "Similar meanings get similar numbers."),
    q("concept", "What does a relational database answer well?", ["Exact records and totals", "Closeness in meaning", "Image recognition", "Nothing"], 0, "Orders live here."),
    q("concept", "What does a key-value store answer?", ["What is stored under this one key?", "Which items are similar?", "Totals", "Joins"], 0, "A direct lookup."),
    q("concept", "What is an embedding model?", ["A database", "A program that turns text into numbers", "A web framework", "A search box"], 1, "Each product gets its numbers once, when it is saved."),
    q("scenario", "Why did the search come back empty?", ["The database was down", "It matched exact words, and the customer used different words with the same meaning", "The page was slow", "The product was out of stock"], 1, "A vector database finds what is closest in meaning.", "A customer types “coat for rain”, and “Waterproof jacket” is not found."),
    q("scenario", "Where should orders live?", ["A vector database", "The relational database, because Checkout needs exactly this order, saved safely", "A cache", "A text file"], 1, "A vector database finds the closest match, not the exact one.", "A team proposes moving orders into the new vector database."),
    q("scenario", "What is the risk?", ["Nothing", "It always returns something, even when nothing is a good match", "It is too accurate", "It is too slow"], 1, "Trusting the closest match is a common mistake.", "A search for “zzzz” still returns three products."),
    q("advanced", "Why keep both databases?", ["Redundancy only", "Each is good at one kind of question, and orders and search ask different ones", "Vector databases are cheap", "Relational databases cannot search"], 1, "Pick the database by the question you ask it."),
    q("advanced", "When is a vector database worth adding?", ["For every app", "When customers describe the same thing in different words and you need the closest items", "Never", "When tables are large"], 1, "Exact records and totals stay in the relational database."),
  ],

  reflection: "What question does your busiest database answer: exact records and totals, items looked up by key, or the closest match by meaning?",

  next: {
    day: 34,
    title: "When the link breaks, you pick: correct or available",
    connection: "Today picked a database by its question. Tomorrow asks what happens when copies of data cannot talk to each other.",
  },
});
