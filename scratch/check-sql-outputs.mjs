import { createSeededDb, loadSqlPages, runSqlQuery, formatSqlRows, walkSqlBlocks } from "../scripts/lib/sql-content.mjs";

const tidy = (text) =>
  String(text)
    .replace(/\r\n/g, "\n")
    .trim()
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n");

const db = createSeededDb();
const pages = await loadSqlPages();
const mismatches = [];
const executed = [];
let checked = 0;

const canRun = (sqlText) => {
  if (!sqlText || /___|\/\*|\.\.\./.test(sqlText)) return false;
  if (/CREATE\s+TABLE|CREATE\s+INDEX|ANALYZE\b|EXPLAIN\s+(ANALYZE|PLAN)|CONNECT\s+BY|GENERATE_SERIES|OBJECT_ID|INFORMATION_SCHEMA|pg_|SYS\./i.test(sqlText)) return false;
  if (/\bFROM\s+dual\b|\bMINUS\b|\bINTERVAL\s+'\d|\bDATE_SUB\s*\(|\bDATE_ADD\s*\(|\bFROM\s+(orders_2024|orders_2025|t1|t2|cat_a|cat_b|old_q|new_q)\b/i.test(sqlText)) return false;
  if (!/^\s*(SELECT|WITH)\b/i.test(sqlText)) return false;
  if (/\bGROUP\s+BY\s+ROLLUP\b|\bWITH\s+ROLLUP\b|\bWITH\s+org\s*\(/i.test(sqlText)) return false;
  if (/\b(\w+)\s+AS\s*\(\s*\1\b/i.test(sqlText)) return false;
  return true;
};

for (const { id, lesson } of pages) {
  walkSqlBlocks(lesson, (block, where) => {
    const check = (sqlText, expected, label) => {
      if (!canRun(sqlText) || expected === undefined) return;
      checked += 1;
      try {
        const rows = runSqlQuery(db, sqlText);
        const actual = formatSqlRows(rows);
        if (tidy(actual) !== tidy(expected)) {
          mismatches.push({ id, label: `${where} > ${label}`, expected: tidy(expected), actual: tidy(actual), sql: sqlText.slice(0, 120) });
        } else {
          executed.push(`${id}:${label}`);
        }
      } catch (err) {
        mismatches.push({ id, label: `${where} > ${label}`, error: err.message.split("\n")[0], sql: sqlText.slice(0, 120) });
      }
    };

    if (block.type === "code" && block.lang === "sql" && block.verify !== false && block.output !== undefined) {
      check(block.code, block.output, "code.output");
    }
    if (block.type === "exercise" && block.verify !== false) {
      if (block.kind === "predict" && block.expected !== undefined) check(block.code, block.expected, `${block.id} predict`);
      if (block.solution?.code && block.solution.verify !== false) {
        check(block.solution.code, block.solution.output ?? block.expected, `${block.id} solution`);
      }
    }
    if (block.type === "project" && block.solution?.code && block.solution.output !== undefined) {
      check(block.solution.code, block.solution.output, "project.solution");
    }
    if (block.type === "qa") {
      block.items?.forEach((item, idx) => {
        if (item.code?.lang === "sql" && item.code.output !== undefined && item.code.verify !== false) {
          check(item.code.code, item.code.output, `qa#${idx + 1}`);
        }
      });
    }
  });
}

console.log(`Checked ${checked} outputs; ${mismatches.length} mismatches; ${executed.length} matched.`);
for (const m of mismatches.slice(0, 40)) {
  console.log("\n---", m.id, m.label);
  if (m.error) console.log("ERROR:", m.error);
  else {
    console.log("EXPECTED:\n" + m.expected);
    console.log("ACTUAL:\n" + m.actual);
  }
}
if (mismatches.length > 40) console.log(`\n... and ${mismatches.length - 40} more`);
