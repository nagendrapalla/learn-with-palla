import { createSeededDb, loadSqlPages, runSqlQuery, formatSqlRows, walkSqlBlocks } from "../scripts/lib/sql-content.mjs";

const db = createSeededDb();
const pages = (await loadSqlPages()).filter((p) => p.id === "setup" || /^m0[1-4]-(?!review|interview|overview)/.test(p.id));

let checked = 0;
let diffs = 0;
for (const { id, lesson } of pages) {
  walkSqlBlocks(lesson, (block, where) => {
    const checkBlock = (sqlText, expected, label) => {
      if (!sqlText || /___|ROLLUP\(|WITH ROLLUP|CREATE\s+/i.test(sqlText)) return;
      if (/LIMIT 5\n\/\* Oracle/i.test(sqlText)) return;
      try {
        const rows = runSqlQuery(db, sqlText);
        const actual = formatSqlRows(rows);
        checked += 1;
        if (expected && (expected.includes("|") || expected.includes("\n---")) && actual.trim() !== expected.trim()) {
          diffs += 1;
          console.log(`DIFF [${id} | ${label}]:\n--- EXPECTED ---\n${expected}\n--- ACTUAL ---\n${actual}\n`);
        }
      } catch (e) {
        console.log(`ERR [${id} | ${label}]: ${e.message}\n${sqlText}\n`);
      }
    };
    if (block.type === "code" && block.lang === "sql") {
      checkBlock(block.code, block.output, `code(${where})`);
    }
    if (block.type === "exercise") {
      checkBlock(block.solution?.code, block.expected, `ex(${block.id})`);
    }
  });
}
console.log(`Checked ${checked} queries across M1-M4 + setup, found ${diffs} output diffs.`);
