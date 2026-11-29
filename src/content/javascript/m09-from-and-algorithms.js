// JavaScript course, Module 9, Lesson 35: Array.from, sorting and common algorithms.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m09-from-and-algorithms",
  n: 35,
  module: 9,
  title: "Array.from, sorting and common algorithms",
  subtitle: "Array.from, Array.of, comparator functions, search, min/max and reverse patterns",
  intro:
    "`Array.from` builds arrays from any iterable or `{ length }` shape—including generating integer ranges in one line—while multi-key sort comparators and single-pass algorithms solve everyday data tasks cleanly.",
  objectives: [
    "Create arrays and numeric ranges using `Array.from({ length: n }, (_, i) => ...)`",
    "Distinguish `Array(3)` (3 empty holes) from `Array.of(3)` (`[3]`)",
    "Write multi-key comparators (`a.score - b.score || a.name.localeCompare(b.name)`)",
  ],
  parts: [
    {
      id: "array-from",
      short: "Array.from & Array.of",
      title: "Array.from and Array.of",
      minutes: 3,
      blocks: [
        p("`new Array(3)` creates an array with 3 **empty slots** (not `undefined`, so `.map()` skips them!). `Array.of(3)` creates `[3]`, and `Array.from({ length: 4 }, (_, i) => i + 1)` creates `[1, 2, 3, 4]` cleanly:"),
        code('console.log(Array.of(3).join(","));\nconsole.log(Array.from({ length: 4 }, (_, i) => i * 10).join(","));', "3\n0,10,20,30", { filename: "array-from.mjs" }),
      ],
    },
    {
      id: "comparators",
      short: "Sorting & algorithms",
      title: "Multi-key sorting and array algorithms",
      minutes: 2,
      blocks: [
        p("When sorting objects, chain comparisons with `||` so ties fall through to the secondary key (and use `toSorted` to avoid mutating the original array):"),
        code('const players = [\n  { name: "Ravi", score: 10 },\n  { name: "Asha", score: 10 },\n  { name: "Zoya", score: 20 },\n];\nconst ranked = players.toSorted((a, b) => b.score - a.score || a.name.localeCompare(b.name));\nconsole.log(ranked.map((p) => p.name).join(","));', "Zoya,Asha,Ravi", { since: "2023", filename: "multi-sort.mjs" }),
        note("localeCompare for strings", "Use `a.name.localeCompare(b.name)` instead of `a.name - b.name` (which is `NaN`!) when sorting strings."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `new Array(5).map(() => 0)`", "text": "`new Array(5)` has empty slots that `.map()` skips! Use `Array.from({ length: 5 }, () => 0)` or `new Array(5).fill(0)`." },
  ],
  exercises: [
    ex(
      "predict-array-holes", "predict", "Array(3) vs Array.from",
      "Decide what this script prints before running it.",
      'const a = new Array(3).map(() => 1);\nconst b = Array.from({ length: 3 }, () => 1);\nconsole.log(a[0], b.join(","));',
      "undefined 1,1,1",
      ["`new Array(3)` creates sparse holes, which `.map()` skips."],
      'const a = new Array(3).map(() => 1);\nconst b = Array.from({ length: 3 }, () => 1);\nconsole.log(a[0], b.join(","));',
      "`Array.from({ length: 3 }, ...)` invokes the mapper for every index `0, 1, 2`.",
    ),
    ex(
      "predict-locale-sort", "predict", "Sorting strings with localeCompare",
      "What order does `toSorted` produce?",
      'const words = ["banana", "apple", "cherry"];\nconsole.log(words.toSorted((a, b) => a.localeCompare(b)).join(","));',
      "apple,banana,cherry",
      ["`localeCompare` sorts strings alphabetically."],
      'const words = ["banana", "apple", "cherry"];\nconsole.log(words.toSorted((a, b) => a.localeCompare(b)).join(","));',
      "`localeCompare` returns `< 0`, `0`, or `> 0` as required by `toSorted`/`sort`.",
    ),
    ex(
      "fix-new-array-map", "fix", "Fix sparse Array(n).map",
      "`zeros(3)` returns `[ <3 empty items> ]` instead of `[0, 0, 0]`. Replace `new Array(n).map(...)` with `Array.from({ length: n }, () => 0)`.",
      'function zeros(n) {\n  return new Array(n).map(() => 0);\n}\nconsole.log(zeros(3).join(","));',
      "0,0,0",
      ["Use `Array.from({ length: n }, () => 0)`."],
      'function zeros(n) {\n  return Array.from({ length: n }, () => 0);\n}\nconsole.log(zeros(3).join(","));',
      "`Array.from` fills real elements without sparse holes.",
    ),
    ex(
      "complete-range", "complete", "Build a range with Array.from",
      "Replace `___` so `range(3, 6)` returns `[3, 4, 5, 6]`.",
      'function range(start, end) {\n  return Array.from({ length: end - start + 1 }, (_, i) => ___);\n}\nconsole.log(range(3, 6).join(","));',
      "3,4,5,6",
      ["Return `start + i`."],
      'function range(start, end) {\n  return Array.from({ length: end - start + 1 }, (_, i) => start + i);\n}\nconsole.log(range(3, 6).join(","));',
      "`start + i` maps index `0..3` to `3..6`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-chunk", "build", "Chunk an array into fixed sizes",
      "Write `chunk(arr, size)` returning an array of sub-arrays of length `size` (e.g. `chunk([1,2,3,4,5], 2)` -> `[[1,2],[3,4],[5]]`).",
      'function chunk(arr, size) {\n  return [];\n}\n\nconsole.log(JSON.stringify(chunk([1, 2, 3, 4, 5], 2)));',
      "[[1,2],[3,4],[5]]",
      ["Loop `for (let i = 0; i < arr.length; i += size)` and push `arr.slice(i, i + size)`."],
      'function chunk(arr, size) {\n  const out = [];\n  for (let i = 0; i < arr.length; i += size) {\n    out.push(arr.slice(i, i + size));\n  }\n  return out;\n}\n\nconsole.log(JSON.stringify(chunk([1, 2, 3, 4, 5], 2)));',
      "Stepping by `size` with `slice(i, i + size)` handles the final partial chunk automatically.",
      {
        starter: 'export function chunk(arr, size) {\n  return [];\n}',
        packCode: 'export function chunk(arr, size) {\n  const out = [];\n  for (let i = 0; i < arr.length; i += size) {\n    out.push(arr.slice(i, i + size));\n  }\n  return out;\n}',
        tests: 'assert.deepEqual(ex.chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);\nassert.deepEqual(ex.chunk([], 3), []);',
      },
    ),
    ex(
      "challenge-rank-players", "challenge", "Multi-key leaderboard sort",
      "Write `rankPlayers(players)` returning a *new* sorted array by `score` descending, then `name` ascending (`localeCompare`).",
      'function rankPlayers(players) {\n  return [];\n}\n\nconsole.log(rankPlayers([{ name: "B", score: 10 }, { name: "A", score: 10 }, { name: "C", score: 20 }]).map((p) => p.name).join(","));',
      "C,A,B",
      ["Use `players.toSorted((a, b) => b.score - a.score || a.name.localeCompare(b.name))`."],
      'function rankPlayers(players) {\n  return players.toSorted((a, b) => b.score - a.score || a.name.localeCompare(b.name));\n}\n\nconsole.log(rankPlayers([{ name: "B", score: 10 }, { name: "A", score: 10 }, { name: "C", score: 20 }]).map((p) => p.name).join(","));',
      "Chaining `||` between numeric and `localeCompare` comparisons creates a clean tie-breaker.",
      {
        starter: 'export function rankPlayers(players) {\n  return [];\n}',
        packCode: 'export function rankPlayers(players) {\n  return players.toSorted((a, b) => b.score - a.score || a.name.localeCompare(b.name));\n}',
        tests: 'const p = [{ name: "B", score: 10 }, { name: "A", score: 10 }, { name: "C", score: 20 }];\nassert.deepEqual(ex.rankPlayers(p).map((x) => x.name), ["C", "A", "B"]);\nassert.equal(p[0].name, "B");',
      },
    ),
  ],
  takeaways: [
    "Use `Array.from({ length: n }, (_, i) => ...)` instead of `new Array(n).map(...)`.",
    "Use `toSorted` with `b.score - a.score || a.name.localeCompare(b.name)` for non-mutating multi-key sorts.",
  ],
  next: { id: "m09-review", connection: "Review Module 9 with the ArrayPipeline mini project and 15-question quiz." },
  references: [
    { title: "MDN: Array.from()", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from", note: "Creating arrays from iterables and array-like objects." },
  ],
});
