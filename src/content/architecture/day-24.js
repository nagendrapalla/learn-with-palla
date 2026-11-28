// Day 24 · A test you have never seen fail has not proved anything.
// Based on the "TDD: red, green, refactor" carousel, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const loop = scene({
  label: "Red, green, refactor",
  concern: "One small loop, repeated, with each loop covering one small behaviour.",
  cols: 2,
  rows: 2,
  nodes: [
    N("red", "Red", "shield", 0, 0, "Write a failing test for behaviour that does not exist yet.", ["Describe one small behaviour", "Run it and watch it fail"]),
    N("green", "Green", "step", 1, 0, "Write the least code that makes the test pass.", ["Aim only at the failing test", "Leave tidying for the next step"]),
    N("refactor", "Refactor", "gear", 1, 1, "Tidy the code while the passing tests protect you.", ["Improve names and structure", "Run the tests after every small change"]),
    N("next", "Next loop", "clock", 0, 1, "Start again with the next small behaviour.", ["One behaviour per loop"]),
  ],
  edges: [E("red", "green", "make it pass"), E("green", "refactor", "tidy up"), E("refactor", "next", "all green"), E("next", "red", "next behaviour")],
});

const steps = [
  step("red", "green", "Red: a failing test first", "The test says a coupon lowers the total. Run it and watch it fail. A test that fails first has shown it can catch something.", { fail: ["red"] }),
  step("red", "green", "Green: the least code", "Add just enough code to pass. Aim only at the failing test, and leave the tidying for later."),
  step("green", "refactor", "Refactor: tidy under protection", "Behaviour stays the same. Only the shape changes. Run the tests after every small change."),
  step("next", "red", "Then start again", "Each loop covers one small behaviour, so every failure is easy to trace."),
];

export default makeArticle({
  day: 24,
  week: 4,
  title: "A test you have never seen fail has not proved anything",
  subtitle: "Week 4: TDD, red, green, refactor",
  introduction:
    "Tests written after the code tend to match the code. Test-driven development turns that around with a short loop: red, green, refactor. This lesson covers each step and how to use it on a legacy system.",
  whyItMatters:
    "A test that passes on its first run may not be checking anything at all, and a green build then gives false confidence.",
  objectives: [
    "Describe the red, green and refactor steps.",
    "Say why seeing a test fail first matters.",
    "Start TDD on legacy code with the next change you must make.",
  ],
  outcomes: ["Run one red, green, refactor loop on a small piece of your own code."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A team writes a test for a new discount rule, runs it once, and it passes. They trust it. The test checks the wrong value and never calls the new code, so it passes whether the rule works or not. The bug reaches production." },
      { type: "callout", tone: "idea", title: "The idea", text: "Nobody saw the test fail, so nobody knew whether it could catch a problem. Watch the test fail first, so you know it can catch a bug." },
    ],
    keyTakeaways: ["A test you have never seen fail proves little."],
    context: {
      terms: [{ term: "Test-driven development (TDD)", definition: "Writing the test before the code, in a short loop of red, green and refactor." }],
      insights: ["Tests written after the code tend to pass by design, even when the code is wrong."],
      related: ["Day 21: Testing without a database", "Day 26: Refactoring"],
    },
  },

  core: {
    title: "The three steps",
    description: "Red, green and refactor, and why they come in that order.",
    blocks: [
      {
        type: "rows", title: "One small loop", items: [
          { title: "Red: write a failing test", text: "Start with behaviour that does not exist yet. Describe one small behaviour in a test, run it and watch it fail." },
          { title: "Green: make it pass", text: "Write the least code that gets there. Aim only at the failing test." },
          { title: "Refactor: tidy under protection", text: "The passing tests are your safety net. Improve names and structure, and run the tests after every small change." },
        ],
      },
      {
        type: "decisionTree", title: "Which step are you on?",
        intro: "Answer about the behaviour you are working on.",
        start: "a",
        nodes: {
          a: { question: "Is there a failing test for the behaviour you want?", yes: "b", no: "r1" },
          b: { question: "Does the test pass now?", yes: "c", no: "r2" },
          c: { question: "Is the code as tidy as it should be?", yes: "r4", no: "r3" },
          r1: { result: { title: "Red: write one small failing test", text: "Describe one small behaviour, run it, and watch it fail before you write any code.", tone: "warning" } },
          r2: { result: { title: "Green: write the least code", text: "Aim only at making the failing test pass. Leave the tidying for the next step." } },
          r3: { result: { title: "Refactor, with the tests green", text: "Improve names and structure. Run the tests after every small change. Behaviour stays the same.", tone: "tip" } },
          r4: { result: { title: "Start the next loop", text: "Pick the next small behaviour and write its failing test." } },
        },
      },
    ],
    keyTakeaways: ["Red proves the test can fail; green makes it pass with minimal code; refactor tidies safely.", "Each loop covers one small behaviour."],
    context: {
      terms: [{ term: "Safety net", definition: "A set of passing tests that tells you straight away when a change breaks behaviour." }],
      insights: ["Small steps keep every failure easy to trace."],
      related: ["Day 26: Refactoring in small steps"],
    },
  },

  how: {
    title: "One loop, step by step",
    description: "A coupon that lowers the total, from failing test to tidy code.",
    blocks: [
      { type: "flow", spec: { alt: "The red, green, refactor loop", ...loop }, steps, title: "Red, green, refactor", explanation: "The red step proves the test can catch the bug, before the code exists." },
      {
        type: "list", style: "numbered", title: "Using it on a legacy system: you do not need a rewrite",
        items: ["Take the next change you already have to make.", "Write one failing test around it.", "Run the loop for that change only."],
      },
    ],
    keyTakeaways: ["Start with the next change you must make, not the whole system."],
    context: {
      terms: [{ term: "Legacy code", definition: "Existing code that people depend on, often without tests." }],
      insights: ["You do not need a rewrite to start."],
      related: ["Day 26: Characterization tests"],
    },
  },

  why: {
    title: "Why it matters, and where it goes wrong",
    description: "The three ways teams skip the point.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "Skip red: the test will probably fail anyway.", reality: "A test never seen to fail has not shown it can catch anything." },
          { myth: "Write a pile of tests before any code.", reality: "Big batches lose the short feedback loop. One behaviour per loop." },
          { myth: "Refactor while a test is still red.", reality: "You cannot tell whether a change broke something. Refactor only on green." },
        ],
      },
      { type: "callout", tone: "tip", title: "Which step does your team skip most?", text: "Red (watching it fail), green (the least code), or refactor (the tidy-up)? The one you skip most is where to start." },
    ],
    keyTakeaways: ["Watch the test fail first, so you know it can catch a bug."],
    context: {
      terms: [{ term: "False confidence", definition: "Trusting a green build that does not actually check the behaviour." }],
      insights: ["A test that fails first has shown it can catch something."],
      related: ["Day 25: Contract tests"],
    },
  },

  recap: [
    "Red: write a failing test and watch it fail.",
    "Green: write the least code that makes it pass.",
    "Refactor: tidy the code while the passing tests protect you.",
    "Repeat, with one small behaviour per loop.",
    "On legacy code, start from the next change you must make.",
  ],

  quiz: [
    q("concept", "What does the red step prove?", ["The code is correct", "The test can fail, so it can catch a problem", "The build is fast", "The design is good"], 1, "A test that fails first has shown it can catch something."),
    q("concept", "What does the green step ask for?", ["The most elegant code", "The least code that makes the test pass", "A full implementation", "A rewrite"], 1, "Aim only at the failing test."),
    q("concept", "When should you refactor?", ["When tests are red", "When tests are green, in small steps", "Before writing tests", "Never"], 1, "Passing tests are your safety net."),
    q("concept", "What is true of refactoring in TDD?", ["Behaviour changes", "Behaviour stays the same and only the shape changes", "It adds features", "It deletes tests"], 1, "Refactoring is a structural change."),
    q("concept", "How big should each loop be?", ["One whole feature", "One small behaviour", "One sprint", "One class hierarchy"], 1, "Small steps keep every failure easy to trace."),
    q("scenario", "What went wrong?", ["Tests are unreliable", "The test was never seen to fail, so nobody knew it could catch the bug", "The rule was too simple", "The test was too short"], 1, "It checked the wrong value and never called the new code.", "A new test passes on its first run, and the bug still reaches production."),
    q("scenario", "How should the team start?", ["Rewrite the system", "Take the next change they must make, write one failing test for it and run the loop", "Write tests for everything first", "Wait"], 1, "You do not need a rewrite.", "A team with a legacy system wants to begin TDD."),
    q("scenario", "What is wrong?", ["Nothing", "Refactoring while a test is red: you cannot tell whether your change broke it", "Too few tests", "The names are bad"], 1, "Refactor only on green.", "A developer is renaming classes while a test is failing."),
    q("advanced", "Why does writing the test after the code weaken it?", ["Tests take longer", "Tests tend to match the code, so they pass by design even when the code is wrong", "Developers forget", "Tests are rejected"], 1, "A test that was written to pass has not been tried against a bug."),
    q("advanced", "Why do small steps help?", ["They are quicker to type", "A failure has one easy-to-find cause", "They avoid tests", "They reduce meetings"], 1, "A big batch hides which change broke the test."),
  ],

  reflection: "Which step does your team skip most: red (watching it fail), green (the least code), or refactor (the tidy-up)?",

  next: {
    day: 25,
    title: "Both services pass their tests. They still fail when they meet",
    connection: "Today covered trusting your own tests. Tomorrow covers the gap between two services that each pass theirs.",
  },
});
