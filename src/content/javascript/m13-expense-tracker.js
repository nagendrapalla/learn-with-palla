// JavaScript course, Module 13, Project 6: Expense tracker with category summary.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-expense-tracker",
  n: 53,
  base: 47,
  module: 13,
  title: "Project 6: Expense tracker with category summary",
  subtitle: "Grouping by key, reduce for totals and formatted report",
  intro:
    "Build an expense tracker that groups spending by category, calculates grand totals in integer cents, and outputs a sorted category breakdown.",
  uses: "Modules 9, 10 and 11 (reduce, Object.entries, toSorted, and Intl/cents)",
  objectives: [
    "Group an array of `{ category, amount }` records into per-category totals",
    "Avoid floating-point errors by accumulating cents",
    "Sort categories by highest spend first",
  ],
  plan: [
    ol(
      t("Accumulate in cents", "Convert each expense to `Math.round(e.amount * 100)`."),
      t("Group by category", "Use a `Map` or `reduce` to sum cents per category."),
      t("Format summary", "Return `{ total, categories }` sorted by spend descending."),
    ),
  ],
  project: {
    title: "Expense Tracker",
    goal: "Implement `summarizeExpenses(expenses)` returning `{ total, categories }`.",
    requirements: [
      "Sum amounts accurately in integer cents",
      "Return `categories` sorted by total descending",
    ],
    steps: [
      "Accumulate `byCat` in a `Map`.",
      "Convert entries back to `{ category, total: cents / 100 }`.",
    ],
    starter: 'function summarizeExpenses(expenses) {\n  return { total: 0, categories: [] };\n}\nconsole.log(JSON.stringify(summarizeExpenses([{ category: "food", amount: 12.5 }, { category: "travel", amount: 30 }, { category: "food", amount: 7.5 }])));',
    stretch: [
      "Add percentage share per category.",
    ],
    solution: {
      code: 'function summarizeExpenses(expenses) {\n  const byCat = new Map();\n  let totalCents = 0;\n  for (const { category, amount } of expenses) {\n    const cents = Math.round(amount * 100);\n    totalCents += cents;\n    byCat.set(category, (byCat.get(category) ?? 0) + cents);\n  }\n  const categories = [...byCat.entries()]\n    .map(([category, cents]) => ({ category, total: cents / 100 }))\n    .toSorted((a, b) => b.total - a.total);\n  return { total: totalCents / 100, categories };\n}\nconsole.log(JSON.stringify(summarizeExpenses([{ category: "food", amount: 12.5 }, { category: "travel", amount: 30 }, { category: "food", amount: 7.5 }])));',
      output: '{"total":50,"categories":[{"category":"travel","total":30},{"category":"food","total":20}]}',
      explanation: "Using a `Map` avoids prototype-key collisions on arbitrary category names.",
    },
  },
  extend: [
    "Filter expenses by date range (`from`, `to`).",
  ],
  takeaways: [
    "`Map` + integer cents gives exact, prototype-safe category aggregation.",
  ],
  next: { id: "m13-word-counter", connection: "Move to Project 7: build a text-based word-count analyzer." },
});
