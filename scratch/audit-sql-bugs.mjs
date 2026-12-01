import fs from "node:fs";
import path from "node:path";
import { createSeededDb, loadSqlPages, runSqlQuery, formatSqlRows, walkSqlBlocks } from "../scripts/lib/sql-content.mjs";

const pages = await loadSqlPages();
const db = createSeededDb();

const exCounts = [];
for (const { id, lesson } of pages) {
  if (lesson.kind !== "lesson") continue;
  let n = 0;
  walkSqlBlocks(lesson, (b) => {
    if (b.type === "exercise") n += 1;
  });
  if (n !== 6) exCounts.push({ id, n });
}
console.log("LESSONS NOT 6 EXERCISES", JSON.stringify(exCounts));

const mismatches = [];
let compared = 0;
for (const { id, lesson } of pages) {
  walkSqlBlocks(lesson, (block, where) => {
    if (!(block.type === "code" && block.lang === "sql" && block.output && block.verify !== false)) return;
    const sqlText = block.code;
    if (!sqlText || /___|\/\*|\.\.\./.test(sqlText)) return;
    if (/CREATE\s+TABLE|CREATE\s+INDEX|ANALYZE\b|EXPLAIN\s+(ANALYZE|PLAN)|CONNECT\s+BY|GENERATE_SERIES|OBJECT_ID|INFORMATION_SCHEMA|pg_|SYS\./i.test(sqlText)) return;
    if (!/^\s*(SELECT|WITH)\b/i.test(sqlText)) return;
    try {
      const rows = runSqlQuery(db, sqlText);
      const actual = formatSqlRows(rows);
      compared += 1;
      const norm = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
      const claimed = String(block.output);
      if (claimed.includes("|") || /rows/i.test(claimed)) {
        if (norm(claimed) !== norm(actual)) {
          mismatches.push({
            id,
            where: String(where).slice(0, 80),
            claimed: claimed.slice(0, 160),
            actual: actual.slice(0, 160),
          });
        }
      }
    } catch {
      /* ignored */
    }
  });
}
console.log("OUTPUT COMPARED", compared, "MISMATCHES", mismatches.length);
console.log(JSON.stringify(mismatches.slice(0, 20), null, 2));

const kit = fs.readFileSync("src/content/sql-for-data-analysts/_kit.js", "utf8");
const exported = [...kit.matchAll(/export (?:function|const) (\w+)/g)].map((m) => m[1]);
const used = new Set();
for (const f of fs.readdirSync("src/content/sql-for-data-analysts").filter((n) => n.endsWith(".js") && n !== "_kit.js")) {
  const text = fs.readFileSync(path.join("src/content/sql-for-data-analysts", f), "utf8");
  const m = text.match(/import \{([^}]+)\} from "\.\/_kit\.js"/);
  if (!m) continue;
  for (const name of m[1].split(",").map((s) => s.trim()).filter(Boolean)) used.add(name);
}
console.log("USED IMPORTS MISSING FROM _KIT", [...used].filter((n) => !exported.includes(n)));

// review section shape
const sqlReview = pages.find((p) => p.id === "m01-review").lesson;
console.log(
  "SQL m01-review sections",
  sqlReview.sections.map((s) => s.sectionId),
  "quiz len",
  sqlReview.quizQuestions?.length,
);

// project shape vs python-like fields
const sqlProj = pages.find((p) => p.id === "m05-p01").lesson;
console.log(
  "SQL m05-p01 sections",
  sqlProj.sections.map((s) => ({ id: s.sectionId, types: s.blocks.map((b) => b.type) })),
);

// verify skip rate
let runnable = 0;
let skippedVerify = 0;
let wouldRun = 0;
for (const { lesson } of pages) {
  walkSqlBlocks(lesson, (block) => {
    if (!(block.type === "code" && block.lang === "sql" && block.verify !== false)) return;
    runnable += 1;
    const sqlText = block.code;
    if (!sqlText || /___|\/\*|\.\.\./.test(sqlText)) {
      skippedVerify += 1;
      return;
    }
    if (/CREATE\s+TABLE|CREATE\s+INDEX|ANALYZE\b|EXPLAIN\s+(ANALYZE|PLAN)|CONNECT\s+BY|GENERATE_SERIES|OBJECT_ID|INFORMATION_SCHEMA|pg_|SYS\./i.test(sqlText)) {
      skippedVerify += 1;
      return;
    }
    if (/SELECT\s+[^\n]*\b(REGEXP|SPLIT_PART|SUBSTRING_INDEX|DATE_FORMAT|TIMESTAMPDIFF|TRUNC|MONTHS_BETWEEN)\b/i.test(sqlText) && /\bFROM\s+orders_|\bFROM\s+dual\b|\bRIGHT\s+JOIN\b|\bMINUS\b|\bINTERVAL\b|\bDATE_SUB\b|\bDATE_ADD\b/i.test(sqlText)) {
      skippedVerify += 1;
      return;
    }
    if (/\bFROM\s+dual\b|\bMINUS\b|\bINTERVAL\s+'\d|\bDATE_SUB\s*\(|\bDATE_ADD\s*\(|\bFROM\s+(orders_2024|orders_2025|t1|t2|cat_a|cat_b|old_q|new_q)\b/i.test(sqlText)) {
      skippedVerify += 1;
      return;
    }
    if (!/^\s*(SELECT|WITH)\b/i.test(sqlText)) {
      skippedVerify += 1;
      return;
    }
    if (/\bGROUP\s+BY\s+ROLLUP\b|\bWITH\s+ROLLUP\b|\bWITH\s+org\s*\(/i.test(sqlText)) {
      skippedVerify += 1;
      return;
    }
    if (/\b(\w+)\s+AS\s*\(\s*\1\b/i.test(sqlText)) {
      skippedVerify += 1;
      return;
    }
    wouldRun += 1;
  });
}
console.log({ runnableSqlBlocks: runnable, skippedByVerifyHeuristics: skippedVerify, wouldExecute: wouldRun });
