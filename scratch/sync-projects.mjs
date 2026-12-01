import { createSeededDb, loadSqlPages, runSqlQuery, formatSqlRows, walkSqlBlocks } from "../scripts/lib/sql-content.mjs";

const db = createSeededDb();
const projs = (await loadSqlPages()).filter((p) => /m(05|11|15)-p0\d/.test(p.id));
let checked = 0;
let diffs = 0;
for (const { id, lesson } of projs) {
  walkSqlBlocks(lesson, (block, where) => {
    if (block.type === "project" && block.solution) {
      const candidates = block.solution.tabs
        ? block.solution.tabs.flatMap((t) => (t.blocks || []).filter((b) => b.lang === "sql" && b.output))
        : [block.solution];
      for (const c of candidates) {
        if (!c.code) continue;
        const rows = runSqlQuery(db, c.code);
        const actual = formatSqlRows(rows);
        checked += 1;
        if (actual.trim() !== (c.output || "").trim()) {
          diffs += 1;
          console.log(`DIFF [${id} | ${where}]:\n--- EXPECTED ---\n${c.output}\n--- ACTUAL ---\n${actual}\n`);
        }
      }
    }
  });
}
console.log(`Checked ${checked} project solutions, found ${diffs} output diffs.`);
