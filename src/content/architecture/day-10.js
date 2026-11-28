// Day 10 · Turn "the system shall be fast" into something you can measure.
// Based on the "Turn fast into numbers" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const measure = scene({
  label: "From “fast” to a number",
  concern: "A vague requirement becomes a testable scenario, then a test, then a dashboard.",
  cols: 4,
  rows: 1,
  nodes: [
    N("vague", "“Be fast”", "doc", 0, 0, "A mood, not a requirement. It means something different to everyone.", ["Cannot be tested"]),
    N("scenario", "Quality scenario", "doc", 1, 0, "When [situation], the system must [do this], within [number].", ["Names the situation", "Names the number"]),
    N("test", "Test", "shield", 2, 0, "A tester can prove it true or false.", ["Runs under the stated load"]),
    N("dash", "Dashboard", "chart", 3, 0, "Shows whether the page meets the target after release.", ["Measured in production"]),
  ],
  edges: [E("vague", "scenario", "agree numbers"), E("scenario", "test", "make testable"), E("test", "dash", "keep measuring")],
});

const steps = [
  step("vague", "scenario", "Agree a scenario with the business", "Which action, under which load, within what time, for how many requests? “With 5,000 users online, search returns results in under 2 seconds, 95% of the time.”", { fail: ["vague"] }),
  step("scenario", "test", "Turn it into a test", "Could a tester prove it true or false? If not, rewrite it. Now both sides agree what “fast” means."),
  step("test", "dash", "Measure after release", "A target nobody measures after release stays an opinion. A dashboard shows whether the page meets the number."),
];

export default makeArticle({
  day: 10,
  week: 2,
  title: "Turn “the system shall be fast” into something you can measure",
  subtitle: "Week 2: Quality attributes, turning “fast” into numbers",
  introduction:
    "Features say what a system does. Quality attributes say how well. This lesson covers how to turn adjectives like “fast” and “scalable” into numbers that both sides can test.",
  whyItMatters:
    "A requirement that says “fast” means something different to everyone who reads it, and the disagreement shows up at launch.",
  objectives: [
    "Distinguish features from quality attributes.",
    "Write a quality attribute as a testable sentence.",
    "Read availability figures such as 99.9%, and explain why every extra nine costs more.",
  ],
  outcomes: ["Rewrite a vague requirement so a tester could prove it true or false."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A requirement reads: the system shall be fast. The team builds the search page and finds it fast enough on their machines. On a busy day the page slows down. The business says it is not fast. The team says it met the requirement." },
      { type: "callout", tone: "idea", title: "The idea", text: "Both sides were right about their own meaning of fast. The requirement never said how fast, under what load, or how it would be measured. If it has no number, it is an opinion." },
    ],
    keyTakeaways: ["“Fast” is a mood. “Under 2 seconds for 95% of requests at 5,000 users” is a requirement."],
    context: {
      terms: [{ term: "Quality attribute", definition: "How well a system does its job: performance, availability, security, scalability, maintainability." }],
      insights: ["Qualities shape the architecture more than features do."],
      related: ["Day 9: Stakeholders", "Day 11: Trade-offs"],
    },
  },

  core: {
    title: "Features say what, qualities say how well",
    description: "The five qualities that come up most, and how to write them so they can be tested.",
    blocks: [
      {
        type: "comparison", title: "Feature and quality",
        columns: [{ id: "f", label: "Feature: what it does" }, { id: "q", label: "Quality: how well" }],
        rows: [{ label: "Example", values: { f: "A customer can pay by card.", q: "Payment finishes in under 3 seconds." } }],
      },
      {
        type: "rows", title: "Five qualities that come up most", items: [
          { title: "Performance", text: "How quickly it responds." },
          { title: "Availability", text: "How often it is up." },
          { title: "Security", text: "How well data is protected." },
          { title: "Scalability", text: "How it handles growth." },
          { title: "Maintainability", text: "How easily it changes." },
        ],
      },
      { type: "callout", tone: "tip", title: "Pick the top three", text: "Pick the top three for your system, not all five. Which matters most depends on the business (see Day 8)." },
      {
        type: "decisionSimulator", title: "Can a tester prove it?",
        intro: "A requirement is measurable only if a tester could prove it true or false.",
        questions: [{ key: "testable", label: "Could a tester prove this true or false?" }],
        verdicts: { ok: { label: "Measurable", text: "It has a number and a condition." }, rewrite: { label: "Rewrite it", text: "It is an adjective, not a requirement." } },
        table: { T: "ok", F: "rewrite" },
        scenarios: [
          { id: "s1", text: "“The system shall be fast.”", testable: false, verdict: "rewrite", explanation: "Nobody can prove it either way." },
          { id: "s2", text: "“With 5,000 users online, search returns results in under 2 seconds, 95% of the time.”", testable: true, verdict: "ok", explanation: "It names the load, the time and how often." },
          { id: "s3", text: "“The system shall be reliable.”", testable: false, verdict: "rewrite", explanation: "An adjective. Try: up 99.9% of the time each month." },
          { id: "s4", text: "“Handles 10 times normal traffic on a sale day.”", testable: true, verdict: "ok", explanation: "A condition (sale day) and a number (10 times)." },
          { id: "s5", text: "“The interface shall be user friendly.”", testable: false, verdict: "rewrite", explanation: "Nobody can test “user friendly” until it is turned into something observable." },
        ],
      },
    ],
    keyTakeaways: ["Features are what; qualities are how well.", "Pick your top three qualities."],
    context: {
      terms: [{ term: "Scalability", definition: "How well a system handles growth in load or data." }],
      insights: ["Could a tester prove it true or false? If not, rewrite it."],
      related: ["Day 8: The business behind the system"],
    },
  },

  how: {
    title: "From vague to testable",
    description: "The template, the nines, and who sets the numbers.",
    blocks: [
      {
        type: "definition", label: "A simple formula", term: "Quality scenario",
        text: "When [situation], the system must [do this], within [number].",
        note: "Example: with 5,000 users online, search returns results in under 2 seconds, 95% of the time.",
      },
      { type: "flow", spec: { alt: "A vague requirement becoming a scenario, a test and a dashboard", ...measure }, steps, title: "Make it measurable", explanation: "The dashboard is the end of the loop: a number only helps if somebody keeps measuring it." },
      {
        type: "rows", title: "Reading the nines: what high availability really means", items: [
          { title: "99% up", text: "About 7 hours down each month." },
          { title: "99.9% up", text: "About 43 minutes down each month." },
          { title: "99.99% up", text: "About 4 minutes down each month." },
        ],
      },
      { type: "callout", tone: "warning", title: "Each extra nine costs far more than the last", text: "Ask the business what an hour of downtime costs before promising more nines." },
    ],
    keyTakeaways: ["Write each quality as a scenario with a number.", "Each extra nine is much more expensive."],
    context: {
      terms: [{ term: "Availability", definition: "The share of time a system is up, often written as a percentage with nines." }],
      insights: ["Agree the numbers with the people who live with them: users, business, operations and security."],
      related: ["Day 9: Stakeholders"],
    },
  },

  why: {
    title: "Why it matters: you cannot maximise everything",
    description: "Qualities pull against each other, so the numbers need agreeing.",
    blocks: [
      {
        type: "columns", title: "Improving one quality often costs another", columns: [
          { title: "Faster responses", tone: "hot", style: "squares", items: ["Extra servers and caching", "Cost money and add complexity"] },
          { title: "Stronger security", style: "squares", items: ["More checks", "More steps for the user"] },
        ],
      },
      {
        type: "cards", title: "Who sets the numbers? Ask your stakeholders", items: [
          { title: "Users", text: "How fast is fast enough?" },
          { title: "Business", text: "What does one hour of downtime cost?" },
          { title: "Operations", text: "How quickly must we recover?" },
          { title: "Security", text: "Which data must never leak?" },
        ],
      },
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "“Fast”, “secure” and “scalable” are requirements.", reality: "They are adjectives. A requirement has a number and a condition." },
          { myth: "A target needs no load attached.", reality: "A time limit with no load or condition hides the case that breaks it." },
          { myth: "Once launched, the number does not need watching.", reality: "A target that nobody measures stays an opinion." },
        ],
      },
      {
        type: "deeper", title: "The quality checklist", minutes: 2,
        blocks: [{ type: "list", style: "numbered", items: ["Pick your top three qualities.", "Write each one as a number.", "Say how you will measure it.", "Agree the numbers with stakeholders.", "Write them down so they last."] }],
      },
    ],
    keyTakeaways: ["Turn every “fast” into something you can measure."],
    context: {
      terms: [{ term: "Trade-off", definition: "Improving one quality at the cost of another." }],
      insights: ["Which quality matters most to the business? Day 8 and Day 9 are where you find out."],
      related: ["Day 11: Constraints and trade-offs"],
    },
  },

  recap: [
    "Features say what the system does. Qualities say how well.",
    "Performance, availability, security, scalability and maintainability come up most: pick your top three.",
    "Write each quality as a testable sentence: when [situation], the system must [do this], within [number].",
    "Each extra nine of availability costs much more than the last.",
    "Agree the numbers with stakeholders, and write them down.",
  ],

  quiz: [
    q("concept", "What does a quality attribute describe?", ["What a feature does", "How well the system does its job", "Who built it", "How much it costs"], 1, "Features say what; qualities say how well."),
    q("concept", "Which of these is a measurable requirement?", ["“It must be fast.”", "“Pages load in under 2 seconds for 95% of users.”", "“It must be scalable.”", "“It should feel good.”"], 1, "It names a number and a share of users."),
    q("concept", "About how much downtime a month does 99.9% availability allow?", ["7 hours", "43 minutes", "4 minutes", "None"], 1, "99% is about 7 hours, 99.9% about 43 minutes, 99.99% about 4 minutes."),
    q("concept", "What is the quality-scenario template?", ["Who, what, why", "When [situation], the system must [do this], within [number]", "Given, when, then", "Plan, do, check"], 1, "A situation, a response and a number."),
    q("concept", "Which is NOT one of the five qualities mentioned?", ["Performance", "Availability", "Popularity", "Maintainability"], 2, "The five are performance, availability, security, scalability and maintainability."),
    q("scenario", "What went wrong?", ["The team was careless", "The requirement never said how fast, under what load, or how it would be measured", "The business was unreasonable", "The hardware was too slow"], 1, "Both sides were right about their own meaning. The number was missing.", "The business says the search page is not fast. The team says it met the requirement “be fast”."),
    q("scenario", "What should the team and the business write?", ["A longer paragraph", "A quality scenario: which action, under which load, the time limit for most requests, and how it is measured", "Nothing", "A list of adjectives"], 1, "Then there is a test both sides agree on.", "The requirement “the checkout shall be fast” has led to a dispute."),
    q("scenario", "What is the likely cost?", ["None", "Extra servers and caching cost money and add complexity", "Fewer features", "Slower builds only"], 1, "Improving one quality often costs another.", "Operations ask for faster responses at any cost."),
    q("advanced", "Why does each extra nine cost more than the last?", ["Because nines are rare", "Each nine removes a smaller slice of downtime that needs more redundancy and engineering to eliminate", "Because the price of servers doubles each year", "It does not"], 1, "Going from 43 minutes to 4 minutes a month requires far more investment than 7 hours to 43 minutes."),
    q("advanced", "Why must someone measure the target after release?", ["To fill dashboards", "A target nobody measures cannot show whether it is met, so it stays an opinion", "Because tests are optional", "To satisfy auditors"], 1, "Production behaviour is the final test of any quality scenario."),
  ],

  reflection: "Which quality does your system promise but never measure, and what number would you write for it?",

  next: {
    day: 11,
    title: "Every design choice gives something up",
    connection: "Today gave your qualities numbers. Tomorrow looks at why you cannot maximise all of them, and how to choose.",
  },
});
