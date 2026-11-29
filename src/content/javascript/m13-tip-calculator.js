// JavaScript course, Module 13, Project 1: Interactive tip calculator.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-tip-calculator",
  n: 48,
  base: 47,
  module: 13,
  title: "Project 1: Interactive tip calculator",
  subtitle: "Variables, operators and string formatting in a reusable function",
  intro:
    "Build a tip and bill-split calculator that validates inputs, computes tip and per-person shares in integer cents to avoid float drift, and formats a clean receipt.",
  uses: "Modules 3, 4, 11 and 12 (numbers, operators, Intl/toFixed, and RangeError validation)",
  objectives: [
    "Validate positive bill amount, non-negative tip percentage, and integer split count",
    "Compute tip, total, and per-person share without floating-point rounding drift",
    "Format currency cleanly to two decimal places",
  ],
  plan: [
    ol(
      t("Validate inputs", "Reject `bill <= 0`, `tipPct < 0`, or `people < 1` with `RangeError`."),
      t("Compute in cents", "Convert `billCents = Math.round(bill * 100)`, compute `tipCents`, `totalCents`, and `perPersonCents`."),
      t("Format receipt", "Return a structured object or formatted multi-line summary."),
    ),
  ],
  project: {
    title: "Tip and Split Calculator",
    goal: "Write `calculateTip({ bill, tipPct = 15, people = 1 })` returning `{ tip, total, perPerson }` rounded to 2 decimal places.",
    requirements: [
      "Throw `RangeError` if `bill <= 0`, `tipPct < 0`, or `!Number.isInteger(people) || people < 1`",
      "Return numeric values rounded to 2 decimal places",
    ],
    steps: [
      "Validate `bill`, `tipPct`, and `people`.",
      "Compute `tipCents = Math.round(bill * tipPct)` and `totalCents = Math.round(bill * 100) + tipCents`.",
      "Divide by `100` for `tip`, `total`, and `Math.round(totalCents / people) / 100` for `perPerson`.",
    ],
    starter: 'function calculateTip({ bill, tipPct = 15, people = 1 }) {\n  return { tip: 0, total: 0, perPerson: 0 };\n}\nconsole.log(JSON.stringify(calculateTip({ bill: 85.5, tipPct: 20, people: 3 })));',
    stretch: [
      "Format the output using `Intl.NumberFormat(\"en-US\", { style: \"currency\", currency: \"USD\" })`.",
    ],
    solution: {
      code: 'function calculateTip({ bill, tipPct = 15, people = 1 }) {\n  if (!Number.isFinite(bill) || bill <= 0) throw new RangeError("Bill must be > 0");\n  if (!Number.isFinite(tipPct) || tipPct < 0) throw new RangeError("Tip % must be >= 0");\n  if (!Number.isInteger(people) || people < 1) throw new RangeError("People must be >= 1");\n  const billCents = Math.round(bill * 100);\n  const tipCents = Math.round((billCents * tipPct) / 100);\n  const totalCents = billCents + tipCents;\n  return {\n    tip: tipCents / 100,\n    total: totalCents / 100,\n    perPerson: Math.round(totalCents / people) / 100,\n  };\n}\nconsole.log(JSON.stringify(calculateTip({ bill: 85.5, tipPct: 20, people: 3 })));',
      output: '{"tip":17.1,"total":102.6,"perPerson":34.2}',
      explanation: "Integer cents prevent `0.1 + 0.2` style drift while `RangeError` guards invalid inputs.",
    },
  },
  extend: [
    "Add a `formatReceipt(result)` helper using `Intl.NumberFormat`.",
    "Support reading arguments from `process.argv` in Node.js.",
  ],
  takeaways: [
    "Always validate numeric bounds early and compute money in integer minor units.",
  ],
  next: { id: "m13-guessing-game", connection: "Move to Project 2: build a number guessing game with score tracking." },
});
