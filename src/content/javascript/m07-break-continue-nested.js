// JavaScript course, Module 7, Lesson 26: break, continue, labeled loops and nested patterns.
import { lesson, p, note, code, ex } from "./_kit.js";

export default lesson({
  id: "m07-break-continue-nested",
  n: 26,
  module: 7,
  title: "break, continue, labeled loops and nested patterns",
  subtitle: "Skipping and exiting loops, labeled breaks and building 2D console patterns",
  intro:
    "`break` exits the innermost loop immediately, while `continue` skips to the next iteration. When searching a 2D grid with nested loops, a **labeled** `break` or a helper function with `return` exits both loops cleanly.",
  objectives: [
    "Use `continue` to skip unwanted iterations and `break` to stop early",
    "Exit nested loops cleanly with a `label:` or an extracted helper function",
    "Write nested loops for 2D grids and pattern generation",
  ],
  parts: [
    {
      id: "break-continue",
      short: "break & continue",
      title: "Controlling loop flow with break and continue",
      minutes: 2,
      blocks: [
        p("`continue` jumps to the next iteration of the current loop (in a `for` loop, the update step `i++` still runs!). `break` exits the current loop immediately."),
        code('const out = [];\nfor (let i = 1; i <= 6; i++) {\n  if (i % 2 === 0) continue;\n  if (i > 5) break;\n  out.push(i);\n}\nconsole.log(out.join(","));', "1,3,5", { filename: "break-continue.mjs" }),
      ],
    },
    {
      id: "nested-and-labels",
      short: "Nested & labels",
      title: "Nested loops and labeled break",
      minutes: 3,
      blocks: [
        p("A plain `break` inside an inner loop only exits the inner loop. You can attach a label like `outer:` before the outer loop and write `break outer;`—or better yet, extract the nested loop into a function and `return` directly!"),
        code('const grid = [\n  [1, 2],\n  [3, 4],\n];\nlet found = null;\nouter: for (let r = 0; r < grid.length; r++) {\n  for (let c = 0; c < grid[r].length; c++) {\n    if (grid[r][c] === 3) {\n      found = [r, c];\n      break outer;\n    }\n  }\n}\nconsole.log(found.join(","));', "1,0", { filename: "labeled-break.mjs" }),
        note("Function + return vs label", "In real codebases, extracting `findInGrid(grid, target)` and using `return [r, c]` is usually easier to read than a `label:`."),
      ],
    },
  ],
  mistakes: [
    { title: "Using `continue` in a `while` loop before incrementing the counter", text: "In `while (i < 5) { if (i === 2) continue; i++; }`, `i` never increments past `2`, causing an infinite loop!" },
  ],
  exercises: [
    ex(
      "predict-continue", "predict", "continue in a for loop",
      "Decide what this script prints before running it.",
      'let sum = 0;\nfor (let i = 1; i <= 5; i++) {\n  if (i === 3) continue;\n  sum += i;\n}\nconsole.log(sum);',
      "12",
      ["`1 + 2 + 4 + 5 = 12` (`3` is skipped)."],
      'let sum = 0;\nfor (let i = 1; i <= 5; i++) {\n  if (i === 3) continue;\n  sum += i;\n}\nconsole.log(sum);',
      "`continue` skips `sum += 3`, while `i++` still advances `i` to `4`.",
    ),
    ex(
      "predict-inner-break", "predict", "Inner break without a label",
      "How many times does `outer` run when `break` has no label?",
      'let hits = 0;\nfor (let r = 0; r < 3; r++) {\n  for (let c = 0; c < 3; c++) {\n    hits++;\n    if (c === 1) break;\n  }\n}\nconsole.log(hits);',
      "6",
      ["Each of the 3 outer iterations runs `c = 0` and `c = 1` before breaking out of the inner loop."],
      'let hits = 0;\nfor (let r = 0; r < 3; r++) {\n  for (let c = 0; c < 3; c++) {\n    hits++;\n    if (c === 1) break;\n  }\n}\nconsole.log(hits);',
      "`3 * 2 = 6` because `break` only exits the inner `c` loop.",
    ),
    ex(
      "fix-while-continue", "fix", "Fix infinite loop with continue",
      "If `i === 2`, `continue` jumps back to `while (i < 4)` before `i++` runs! Increment `i` before `continue` (or use a `for` loop) so it prints `1,3,4`.",
      'const res = [];\nlet i = 0;\nwhile (i < 4) {\n  if (i === 2) continue;\n  i++;\n  res.push(i);\n}\nconsole.log(res.join(","));',
      "1,3,4",
      ["Move `i++` to the top of the `while` body before `if (i === 2) continue;`."],
      'const res = [];\nlet i = 0;\nwhile (i < 4) {\n  i++;\n  if (i === 2) continue;\n  res.push(i);\n}\nconsole.log(res.join(","));',
      "Advancing `i` before `continue` ensures the loop always progresses.",
      { verify: false, reason: "Starter code has an infinite loop on purpose." },
    ),
    ex(
      "complete-label-break", "complete", "Break out of nested loops",
      "Replace `___` so `break ___` exits the outer loop as soon as `i * j === 6`.",
      'let pair = "";\nsearch: for (let i = 1; i <= 4; i++) {\n  for (let j = 1; j <= 4; j++) {\n    if (i * j === 6) {\n      pair = `${i},${j}`;\n      break ___;\n    }\n  }\n}\nconsole.log(pair);',
      "2,3",
      ["Use the label name `search`."],
      'let pair = "";\nsearch: for (let i = 1; i <= 4; i++) {\n  for (let j = 1; j <= 4; j++) {\n    if (i * j === 6) {\n      pair = `${i},${j}`;\n      break search;\n    }\n  }\n}\nconsole.log(pair);',
      "`break search` exits both loops immediately on `i = 2, j = 3`.",
      { verify: false, reason: "Placeholder ___ is not defined on purpose." },
    ),
    ex(
      "build-triangle", "build", "Build a star triangle",
      "Write `starTriangle(rows)` returning a string of `rows` lines: row 1 has `\"*\"`, row 2 has `\"**\"`, etc., joined by `\"\\n\"`.",
      'function starTriangle(rows) {\n  return "";\n}\n\nconsole.log(starTriangle(3));',
      "*\n**\n***",
      ["Loop `r` from `1` to `rows`, build `\"*\".repeat(r)` (or an inner loop), push to `lines`, and `return lines.join(\"\\n\")`."],
      'function starTriangle(rows) {\n  const lines = [];\n  for (let r = 1; r <= rows; r++) {\n    let line = "";\n    for (let c = 0; c < r; c++) line += "*";\n    lines.push(line);\n  }\n  return lines.join("\\n");\n}\n\nconsole.log(starTriangle(3));',
      "Nested loops build each row's characters and `join(\"\\n\")` formats the triangle.",
      {
        starter: 'export function starTriangle(rows) {\n  return "";\n}',
        packCode: 'export function starTriangle(rows) {\n  const lines = [];\n  for (let r = 1; r <= rows; r++) {\n    let line = "";\n    for (let c = 0; c < r; c++) line += "*";\n    lines.push(line);\n  }\n  return lines.join("\\n");\n}',
        tests: 'assert.equal(ex.starTriangle(3), "*\\n**\\n***");\nassert.equal(ex.starTriangle(0), "");',
      },
    ),
    ex(
      "challenge-find-2d", "challenge", "Find coordinates in a 2D matrix",
      "Write `findCoord(matrix, target)` returning `[row, col]` for the first occurrence of `target`, or `null` if not found.",
      'function findCoord(matrix, target) {\n  return null;\n}\n\nconsole.log(JSON.stringify(findCoord([[5, 8], [3, 9]], 3)));',
      "[1,0]",
      ["Use nested `for` loops and `return [r, c]` as soon as `matrix[r][c] === target`."],
      'function findCoord(matrix, target) {\n  for (let r = 0; r < matrix.length; r++) {\n    for (let c = 0; c < matrix[r].length; c++) {\n      if (matrix[r][c] === target) return [r, c];\n    }\n  }\n  return null;\n}\n\nconsole.log(JSON.stringify(findCoord([[5, 8], [3, 9]], 3)));',
      "Returning `[r, c]` from inside a helper function exits both loops cleanly without needing labels.",
      {
        starter: 'export function findCoord(matrix, target) {\n  return null;\n}',
        packCode: 'export function findCoord(matrix, target) {\n  for (let r = 0; r < matrix.length; r++) {\n    for (let c = 0; c < matrix[r].length; c++) {\n      if (matrix[r][c] === target) return [r, c];\n    }\n  }\n  return null;\n}',
        tests: 'assert.deepEqual(ex.findCoord([[5, 8], [3, 9]], 3), [1, 0]);\nassert.equal(ex.findCoord([[1, 2]], 9), null);',
      },
    ),
  ],
  takeaways: [
    "`break` exits the innermost loop; `continue` skips to the next iteration.",
    "For nested loops, prefer extracting a helper function and using `return` over labeled `break`.",
  ],
  next: { id: "m07-review", connection: "Review Module 7 with the NumberStats mini project and 15-question quiz." },
  references: [
    { title: "MDN: label", author: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/label", note: "Labeled break and continue." },
  ],
});
