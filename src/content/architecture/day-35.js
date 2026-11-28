// Day 35 · A cache is a copy, and copies go stale.
// Based on the "Caching strategies" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const cache = scene({
  label: "A cache in front of the database",
  concern: "The page reads the copy first. When the price changes, the copy must be refreshed.",
  cols: 3,
  rows: 2,
  nodes: [
    N("page", "ProductPage", "ui", 0, 0, "Shows the price of a Desk Lamp to every visitor.", ["Reads the cache first"]),
    N("cache", "Cache", "infra", 1, 0, "A fast copy of the price, kept in memory.", ["Can be older than the original", "Has a TTL"], { sublabel: "a copy" }),
    N("db", "Database", "db", 2, 0, "Holds the original price.", ["Read only on a miss"]),
    N("admin", "Admin", "actor", 1, 1, "Changes the price when a sale starts.", ["Saves a new price"]),
  ],
  edges: [E("page", "cache", "read copy"), E("cache", "db", "on a miss"), E("admin", "cache", "delete copy")],
});

const steps = [
  step("page", "cache", "Look in the cache first", "This is cache-aside. The first visit finds nothing, so it reads the price from the database and saves a copy. Next visits read the copy, and the database is left alone."),
  step("cache", "db", "Only a miss reaches the database", "The cost of the speed: the copy can be older than the original."),
  step("admin", "cache", "The price changes, and the copy is old", "The Admin saves a new price, but the cache still holds the old one, so customers keep seeing it. Nothing told the copy that the original changed.", { fail: ["cache"] }),
  step("admin", "cache", "Delete on change, with a TTL as a safety net", "When the Admin saves, the copy is deleted, and the next visit reloads the new price. A TTL makes sure an old copy cannot stay forever."),
];

export default makeArticle({
  day: 35,
  week: 6,
  title: "A cache is a copy, and copies go stale",
  subtitle: "Week 6: Caching strategies",
  introduction:
    "A cache makes a page fast by keeping a copy of the data, so the copy is wrong as soon as the original changes. This lesson covers cache-aside, the two ways to refresh a copy, and when a cache is worth it.",
  whyItMatters:
    "The product page is fast because it shows a copy. After a price change, the copy still shows the old price.",
  objectives: [
    "Explain cache-aside: look in the cache first, and read the source only on a miss.",
    "Name two refresh rules, TTL and delete on change, and why many teams use both.",
    "Say what should never be cached.",
  ],
  outcomes: ["Say, for your busiest cached value, who refreshes it and how old it may get."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A shop's ProductPage reads the price of a Desk Lamp from the database on every visit. A sale starts, many more people open the page, and the page slows down. The team adds a cache, and the page is fast again. Then an Admin changes the price, but customers still see the old one." },
      { type: "callout", tone: "idea", title: "The idea", text: "The cache holds a copy and the database holds the original. Nothing told the copy that the original changed. A cache gives you speed and costs you freshness." },
    ],
    keyTakeaways: ["A cache is a copy, and copies can be old."],
    context: {
      terms: [{ term: "Cache", definition: "A fast copy of data, kept close to where it is used." }],
      insights: ["Memory is quicker to read than a database, and the copy sits close to the page."],
      related: ["Day 34: Consistency", "Day 33: Choosing a database"],
    },
  },

  core: {
    title: "A fast copy kept in memory",
    description: "Cache-aside, and the two ways to refresh a copy.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Cache-aside",
        text: "Look in the cache first, and go to the database only when the copy is missing. On a miss, read the database and save the result.",
        note: "A cache is a copy, so decide who refreshes it and how old it may get.",
      },
      {
        type: "rows", title: "Two ways to refresh the copy", items: [
          { title: "TTL (time to live)", text: "The copy expires after a set time, so the next visit reads the new price." },
          { title: "Delete on change", text: "When the Admin saves, the copy is deleted, so the next visit reloads it." },
          { title: "Both", text: "Delete for a fresh price now, TTL as a safety net: a delete can be missed, and a TTL ensures an old copy cannot stay forever." },
        ],
      },
      {
        type: "decisionSimulator", title: "Should it be cached?",
        questions: [
          { key: "often", label: "Is it read often, or slow and costly to fetch?" },
          { key: "old", label: "Can it be a little old without harm?" },
        ],
        verdicts: { yes: { label: "A good cache candidate", text: "Read often, and a slightly old answer does no harm." }, no: { label: "Do not cache it", text: "Read it from the source." } },
        table: { TT: "yes", TF: "no", FT: "no", FF: "no" },
        legend: true,
        scenarios: [
          { id: "s1", text: "A product description on a browsing page.", answers: { often: true, old: true }, verdict: "yes", explanation: "Read often, and slightly old text does no harm." },
          { id: "s2", text: "The final price at checkout.", answers: { often: true, old: false }, verdict: "no", explanation: "It must be exact, so always read the database." },
          { id: "s3", text: "A rarely viewed settings page.", answers: { often: false, old: true }, verdict: "no", explanation: "It is rarely read, so a cache saves little." },
          { id: "s4", text: "The price on a browsing page, during a sale.", answers: { often: true, old: true }, verdict: "yes", explanation: "A little old is fine, with a refresh rule." },
        ],
      },
    ],
    keyTakeaways: ["Cache-aside reads the cache first.", "Every cache needs a refresh rule: TTL, delete on change, or both."],
    context: {
      terms: [{ term: "TTL", definition: "Time to live: how long a copy may be used before it expires." }],
      insights: ["Pages that many people read and few people change are the best fit."],
      related: ["Day 34: Consistency"],
    },
  },

  how: {
    title: "Now the Desk Lamp shows the new price",
    description: "The sale again, with a cache and a refresh rule in place.",
    blocks: [
      { type: "flow", spec: { alt: "ProductPage reading a cache in front of a database, with an Admin changing the price", ...cache }, steps, title: "Fast, and correct", explanation: "The page stays fast, and the price stays right." },
      {
        type: "comparison", title: "A cache next to its neighbours",
        columns: [{ id: "c", label: "Cache" }, { id: "i", label: "Database index" }, { id: "r", label: "Read replica" }, { id: "d", label: "CDN" }],
        rows: [
          { label: "What it is", values: { c: "A fast copy", i: "Finds rows faster", r: "A copy of the database", d: "File copies kept near the customer" } },
          { label: "Can it be old?", values: { c: "Yes", i: "Never", r: "It can lag", d: "Yes" } },
        ],
      },
    ],
    keyTakeaways: ["A cache is one of several ways to speed up reads, and the only one here that is just a copy.", "Delete on change plus a TTL keeps it fresh."],
    context: {
      terms: [{ term: "CDN", definition: "Content delivery network: copies of files kept near the customer." }],
      insights: ["Each option speeds up reads in a different way."],
      related: ["Day 32: Edge computing"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "Three common caching mistakes.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "No expiry and no deletion.", reality: "The old price stays forever." },
          { myth: "Cache everything.", reality: "Data that must be exact, such as the final price at checkout, should always read the database." },
          { myth: "A restart is harmless.", reality: "After a restart the cache is empty, and every visit goes to the database at once." },
        ],
      },
      { type: "callout", tone: "tip", title: "Worth it when", text: "The data is read often, is slow or costly to fetch, and can be a little old." },
      {
        type: "deeper", title: "How does your busiest cached value get refreshed?", minutes: 1,
        blocks: [{ type: "list", items: ["It expires after a set time.", "It is deleted when the data changes.", "Nobody has decided."] }],
      },
    ],
    keyTakeaways: ["A cache is a copy, so decide who refreshes it and how old it may get."],
    context: {
      terms: [{ term: "Cache miss", definition: "A request for data the cache does not hold, which falls through to the source." }],
      insights: ["Best fit: pages that many people read and few people change."],
      related: ["Day 36: Queues and the outbox"],
    },
  },

  recap: [
    "A cache is a fast copy kept in memory. It gives speed and costs freshness.",
    "Cache-aside: look in the cache first, read the database only on a miss.",
    "Refresh with a TTL, delete on change, or both.",
    "Do not cache data that must be exact, such as the final price at checkout.",
    "An empty cache after a restart sends every visit to the database at once.",
  ],

  quiz: [
    q("concept", "What does cache-aside mean?", ["Always read the database", "Look in the cache first, and read the database only on a miss", "Never delete copies", "Write to the cache only"], 1, "On a miss, read the database and save the copy."),
    q("concept", "What does TTL stand for?", ["Total test load", "Time to live", "Table type list", "Transfer time limit"], 1, "A TTL makes the copy expire after a set time."),
    q("concept", "Why use both TTL and delete on change?", ["To use more memory", "A delete can be missed, so a TTL ensures an old copy cannot stay forever", "To slow reads", "They are the same"], 1, "Delete gives freshness now; TTL is the safety net."),
    q("concept", "What does a cache cost you?", ["Speed", "Freshness: the copy can be older than the original", "Storage only", "Nothing"], 1, "It trades freshness for speed."),
    q("concept", "Which data should NOT be cached?", ["A product description", "The final price at checkout", "A browsing page's price", "A popular image"], 1, "Data that must be exact should always read the source."),
    q("scenario", "What went wrong?", ["The cache was too small", "Nothing told the copy that the original changed", "The Admin made a mistake", "The database was slow"], 1, "Delete the copy when the Admin saves, and use a TTL as a safety net.", "An Admin changes a price but customers still see the old one."),
    q("scenario", "What is the risk?", ["Nothing", "The cache is empty after a restart, so every visit goes to the database at once", "The cache is too fast", "Prices drop"], 1, "Plan for the empty-cache case.", "A server running the cache restarts during a sale."),
    q("scenario", "Is a cache a good fit?", ["Yes: read often, slow to fetch, and a little old is fine", "No, never", "Only for databases", "Only for images"], 0, "That is exactly the best fit.", "A product description is read by thousands of people and changed rarely."),
    q("advanced", "Why is a cache different from a database index?", ["It is not", "An index is never old; a cache is a copy and can be", "An index is a copy", "A cache finds rows faster"], 1, "Both speed up reads, but only the cache can be stale."),
    q("advanced", "Why does the cache need an owner for its refresh rule?", ["For billing", "A cache is a copy, and nobody decided when the copy gets refreshed", "For naming", "For testing"], 1, "That was the cause of the stale price."),
  ],

  reflection: "How does your busiest cached value get refreshed: it expires, it is deleted on change, or nobody has decided?",

  next: {
    day: 36,
    title: "Save the order and its message in one step",
    connection: "Today covered keeping a copy fresh. Tomorrow covers keeping two systems in step: saving data and sending a message about it.",
  },
});
