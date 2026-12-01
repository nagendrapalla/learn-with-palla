import { createSeededDb, loadSqlPages, runSqlQuery, formatSqlRows, walkSqlBlocks } from "../scripts/lib/sql-content.mjs";

const db = createSeededDb();
const revs = (await loadSqlPages()).filter((p) => p.id.endsWith("-review"));
let checked = 0;
let diffs = 0;
for (const { id, lesson } of revs) {
  walkSqlBlocks(lesson, (block, where) => {
    if (block.type === "project" && block.solution?.code) {
      const rows = runSqlQuery(db, block.solution.code);
      const actual = formatSqlRows(rows);
      checked += 1;
      if (actual.trim() !== (block.solution.output || "").trim()) {
        diffs += 1;
        console.log(`DIFF [${id} | ${where}]:\n--- EXPECTED ---\n${block.solution.output}\n--- ACTUAL ---\n${actual}\n`);
      }
    }
  });
}
console.log(`Checked ${checked} review mini-projects, found ${diffs} output diffs.`);
