// JavaScript course, Module 13, Project 7: Text-based word-count analyzer.
import { project, ol, t } from "./_kit.js";

export default project({
  id: "m13-word-counter",
  n: 54,
  base: 47,
  module: 13,
  title: "Project 7: Text-based word-count analyzer",
  subtitle: "String splitting, Map for frequency counts and sorted output",
  intro:
    "Build a word-frequency analyzer that normalizes case, strips punctuation with regex, counts word frequencies in a `Map`, and returns the top N words.",
  uses: "Modules 9 and 11 (matchAll, lowercasing, Map, and multi-key sorting)",
  objectives: [
    "Tokenize words cleanly with `matchAll(/[a-z0-9']+/gi)`",
    "Count frequencies in a `Map` (avoiding `\"constructor\"` or `\"toString\"` collisions!)",
    "Sort by frequency descending, then alphabetically",
  ],
  plan: [
    ol(
      t("Tokenize", "Extract lowercase word tokens via `text.toLowerCase().matchAll(/[a-z0-9']+/g)`."),
      t("Count", "Increment `counts.set(w, (counts.get(w) ?? 0) + 1)`."),
      t("Rank", "Sort `[...counts.entries()]` by `b[1] - a[1] || a[0].localeCompare(b[0])`."),
    ),
  ],
  project: {
    title: "Word Frequency Analyzer",
    goal: "Implement `topWords(text, n = 5)` returning `[{ word, count }, ...]`.",
    requirements: [
      "Ignore punctuation and case",
      "Use `Map` so words like `constructor` or `toString` work safely",
    ],
    steps: [
      "Extract word tokens with `matchAll`.",
      "Count into a `Map`, sort, and `.slice(0, n)`.",
    ],
    starter: 'function topWords(text, n = 5) { return []; }\nconsole.log(JSON.stringify(topWords("To be, or not to be!")));',
    stretch: [
      "Accept a `Set` of stop-words (`\"the\"`, `\"a\"`, `\"or\"`) to exclude.",
    ],
    solution: {
      code: 'function topWords(text, n = 5) {\n  const counts = new Map();\n  for (const [word] of text.toLowerCase().matchAll(/[a-z0-9\']+/g)) {\n    counts.set(word, (counts.get(word) ?? 0) + 1);\n  }\n  return [...counts.entries()]\n    .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))\n    .slice(0, n)\n    .map(([word, count]) => ({ word, count }));\n}\nconsole.log(JSON.stringify(topWords("To be, or not to be!", 2)));',
      output: '[{"word":"be","count":2},{"word":"to","count":2}]',
      explanation: "`Map` handles arbitrary words (even `toString` or `constructor`) without prototype bugs.",
    },
  },
  extend: [
    "Compute total word count and unique word count alongside top N.",
  ],
  takeaways: [
    "`matchAll` + `Map` is the cleanest, safest pattern for frequency counting in JavaScript.",
  ],
  next: { id: "m13-rps", connection: "Finish Level 1 with Project 8: Rock-Paper-Scissors with running statistics." },
});
