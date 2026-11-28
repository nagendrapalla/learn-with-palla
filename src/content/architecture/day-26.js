// Day 26 · Small steps make refactoring safe.
// Based on the "Refactoring in small, safe steps" slides, written up in our own words.
import { N, E, scene, step, q } from "./_kit.js";
import { makeArticle } from "./_article.js";

const safe = scene({
  label: "Change a little, run the tests",
  concern: "Every step is small, so every failure has one cause.",
  cols: 3,
  rows: 2,
  nodes: [
    N("change", "Change a little", "gear", 0, 0, "Move a few lines, or rename one variable.", ["One small change"]),
    N("tests", "Run the tests", "shield", 1, 0, "Run them right after the change.", ["Green means keep going", "Red means undo that one step"]),
    N("keep", "Green: keep going", "step", 2, 0, "The behaviour is unchanged. Take the next small step.", ["Next step"]),
    N("undo", "Red: undo one step", "clock", 1, 1, "Only the last step can be the cause, so undo it and try again.", ["One possible cause"]),
  ],
  edges: [E("change", "tests", "run"), E("tests", "keep", "green"), E("tests", "undo", "red")],
});

const steps = [
  step("change", "tests", "Start from passing tests", "Run the tests first and see them pass. Then take one small step at a time."),
  step("tests", "keep", "Extract applyDiscount: green", "Move the discount lines into a new function called applyDiscount, then run the tests. Green. Then rename a variable and run the tests: green."),
  step("tests", "undo", "Move applyDiscount into its own class: red", "Only the last step can be the cause, so the team undoes that one step and tries again.", { fail: ["undo"] }),
];

export default makeArticle({
  day: 26,
  week: 4,
  title: "Small steps make refactoring safe",
  subtitle: "Week 4: Refactoring in small, safe steps",
  introduction:
    "Refactoring changes how code is organised, not what it does. After a small step, a failing test has one possible cause. This lesson shows the rhythm, what to do without tests, and when it is worth doing.",
  whyItMatters:
    "A big rewrite makes bugs hard to find, because many things changed at once.",
  objectives: [
    "Define refactoring and tell it apart from a feature, a bug fix and a rewrite.",
    "Describe the change, test, repeat rhythm.",
    "Write characterization tests when code has none.",
  ],
  outcomes: ["Break a messy change into steps you can test after each one."],

  intro: {
    blocks: [
      { type: "p", lead: true, text: "A function called calculateTotal adds up the items, applies a discount and adds tax, all in one place. The team rewrites it in one go to pull out the discount. Tests fail, and any of the many changes could be the cause." },
      { type: "callout", tone: "idea", title: "The idea", text: "Many changes happened at once, so a red test points everywhere and nobody knows what to undo. Small steps keep every change reversible." },
    ],
    keyTakeaways: ["A test can only say that something broke, not which of many changes broke it."],
    context: {
      terms: [{ term: "Refactoring", definition: "Changing how code is organised without changing what it does." }],
      insights: ["After a small step, a failing test has one possible cause."],
      related: ["Day 24: TDD", "Day 22: SOLID"],
    },
  },

  core: {
    title: "Refactoring, and what it is not",
    description: "Four kinds of change that get mixed up.",
    blocks: [
      {
        type: "definition", label: "In plain words", term: "Refactoring",
        text: "Changing the structure of code and keeping its behaviour. It is safe when you take small steps and run the tests after each one.",
        note: "Make one small change, run the tests, and keep going on green. On red, undo that one step.",
      },
      {
        type: "decisionSimulator", title: "Is it a safe refactoring step?",
        intro: "Answer two questions for each change.",
        questions: [
          { key: "behaviour", label: "Does it change what the code does?" },
          { key: "small", label: "Is it one small step?" },
        ],
        verdicts: { refactor: { label: "A safe refactoring step", text: "Structure changes, behaviour stays, tests run after it." }, split: { label: "Split it into steps", text: "A big rewrite hides bugs. Break it into small steps." }, behaviour: { label: "Not a refactoring", text: "It changes behaviour: do it as a separate feature or bug fix." } },
        table: { FT: "refactor", FF: "split", TT: "behaviour", TF: "behaviour" },
        legend: true,
        scenarios: [
          { id: "s1", text: "Move the discount lines into a function called applyDiscount.", answers: { behaviour: false, small: true }, verdict: "refactor", explanation: "A small structural step. Run the tests right after." },
          { id: "s2", text: "Rewrite the whole of calculateTotal in one go.", answers: { behaviour: false, small: false }, verdict: "split", explanation: "If a test fails, any change could be the cause." },
          { id: "s3", text: "Add a new coupon feature while tidying.", answers: { behaviour: true, small: true }, verdict: "behaviour", explanation: "Then a red test could mean either change. Do it in a separate step." },
          { id: "s4", text: "Rename one variable.", answers: { behaviour: false, small: true }, verdict: "refactor", explanation: "Tiny, structural and easy to undo." },
        ],
      },
      {
        type: "rows", title: "Four kinds of change", items: [
          { title: "Refactoring", text: "Change the structure, keep the behaviour." },
          { title: "New feature", text: "Change the behaviour on purpose." },
          { title: "Bug fix", text: "Change the behaviour to match what was intended." },
          { title: "Rewrite", text: "Start again, with nothing proven yet." },
        ],
      },
    ],
    keyTakeaways: ["Refactoring keeps behaviour and changes shape.", "Do not mix it with a feature or a fix."],
    context: {
      terms: [{ term: "Behaviour", definition: "What the code does, as seen from outside." }],
      insights: ["Changing behaviour in the same step as structure makes a red test ambiguous."],
      related: ["Day 22: SOLID"],
    },
  },

  how: {
    title: "The rhythm",
    description: "Run the tests, change a little, run again.",
    blocks: [
      { type: "flow", spec: { alt: "Change a little, run the tests, then keep going on green or undo on red", ...safe }, steps, title: "Small steps with a safety net", explanation: "Only the last step can be the cause of a red test, so the team undoes that one step and tries again." },
      { type: "callout", tone: "tip", title: "No tests yet?", text: "First write a few characterization tests that record what the code does today. Then start." },
    ],
    keyTakeaways: ["Tests first, then one small step at a time.", "Characterization tests record today's behaviour."],
    context: {
      terms: [{ term: "Characterization test", definition: "A test that records what code does today, so you can tell if a change alters it." }],
      insights: ["A red test points to one step."],
      related: ["Day 24: TDD"],
    },
  },

  why: {
    title: "Why it matters, and when to do it",
    description: "Where it goes wrong, and when it pays off.",
    blocks: [
      {
        type: "misconceptions", title: "Common mistakes", items: [
          { myth: "A big rewrite is a refactor.", reality: "One big rewrite called a refactor hides bugs, with many changes at once." },
          { myth: "Refactor code that has no tests.", reality: "Nothing shows that the behaviour stayed the same. Write characterization tests first." },
          { myth: "Mix in a new feature while you are there.", reality: "Then a red test could mean either change." },
          { myth: "Run the tests only at the end.", reality: "A failure then has many possible causes again." },
        ],
      },
      {
        type: "list", style: "numbered", title: "When it is worth the effort",
        items: ["The code is messy and you must touch it.", "Good tests exist, or you add them first.", "A new feature is about to land in it."],
      },
      {
        type: "deeper", title: "How big is your usual refactoring step?", minutes: 1,
        blocks: [{ type: "list", items: ["A few lines, tests after each.", "One class or module.", "One big rewrite."] }],
      },
    ],
    keyTakeaways: ["Small steps keep every change reversible."],
    context: {
      terms: [{ term: "Reversible", definition: "Easy to undo if it goes wrong." }],
      insights: ["Best fit: code that changes often and has tests around it."],
      related: ["Day 27: Design patterns"],
    },
  },

  recap: [
    "Refactoring changes how code is organised, not what it does.",
    "Take one small step, run the tests, keep going on green and undo on red.",
    "If there are no tests, first write characterization tests.",
    "Do not mix refactoring with a new feature or a bug fix.",
    "It pays off on code that changes often and has tests around it.",
  ],

  quiz: [
    q("concept", "What is refactoring?", ["Adding new features", "Changing how code is organised without changing what it does", "Rewriting from scratch", "Fixing bugs"], 1, "Structure changes; behaviour stays."),
    q("concept", "What should you do when a test goes red after a small step?", ["Fix several things at once", "Undo that one step and try again", "Skip the test", "Rewrite the function"], 1, "Only the last step can be the cause."),
    q("concept", "What is a characterization test?", ["A test that records what the code does today", "A test for new features", "A performance test", "A test of character"], 0, "It gives you a safety net for code that has no tests."),
    q("concept", "Which is NOT refactoring?", ["Renaming a variable", "Moving lines into a new function", "Adding a coupon feature", "Moving a function into a class, with tests after"], 2, "Adding a feature changes behaviour on purpose."),
    q("concept", "Why does mixing a feature with refactoring cause trouble?", ["It is slower to type", "A red test could mean either change", "Features are illegal", "It breaks naming rules"], 1, "Keep structure and behaviour in separate steps."),
    q("scenario", "What went wrong?", ["The tests were wrong", "Many changes happened at once, so a red test points everywhere", "The function was too small", "Tax rules changed"], 1, "Small steps with a test run after each would have pointed to one.", "A team rewrites calculateTotal in one go, and tests fail."),
    q("scenario", "What should the team do first?", ["Refactor anyway", "Write a few characterization tests that record what the code does today", "Delete the function", "Ask for a rewrite"], 1, "Nothing else shows the behaviour stayed the same.", "A function has no tests, but needs refactoring."),
    q("scenario", "What is the cause?", ["Any of the earlier steps", "The last step only, so undo it", "The tests are wrong", "Unknown"], 1, "After each small step, tests passed, so only the last step changed anything.", "After extracting applyDiscount and renaming a variable, moving applyDiscount into a new class turns a test red."),
    q("advanced", "Why does running tests only at the end bring back the original problem?", ["Tests are slow", "A failure then has many possible causes again", "Tests only run once", "It skips refactoring"], 1, "Frequent runs keep each failure traceable."),
    q("advanced", "Why is the best fit “code that changes often and has tests around it”?", ["Because tests are cheap", "The effort pays back when the code will be changed again, and the tests protect each step", "Because old code is bad", "Because refactoring is a fashion"], 1, "Refactoring pays off where change keeps arriving."),
  ],

  reflection: "How big is your usual refactoring step: a few lines with tests after each, one class, or one big rewrite?",

  next: {
    day: 27,
    title: "Use a pattern when the problem shows up",
    connection: "Today covered changing structure safely. Tomorrow covers a common structure worth changing towards: a design pattern, when the problem shows up.",
  },
});
