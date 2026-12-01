// Shared by the SQL course tools (verify-sql, practice-packs): loads pages from
// src/content/sql-for-data-analysts, creates a seeded SQLite database from scripts/lib/sql-datasets.mjs,
// and executes/formats SQL queries for verification and exact worked outputs.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { renderDatasetSql } from "./sql-datasets.mjs";

const root = path.resolve("src/content/sql-for-data-analysts");

export async function loadSqlPages() {
  if (!fs.existsSync(root)) return [];
  const files = fs.readdirSync(root).filter((name) => name.endsWith(".js") && !name.startsWith("_")).sort();
  const pages = [];
  for (const file of files) {
    const lesson = (await import(pathToFileURL(path.join(root, file)).href)).default;
    pages.push({ id: file.replace(/\.js$/, ""), file, lesson });
  }
  return pages;
}

export function walkSqlBlocks(lesson, visit) {
  const walk = (blocks = [], where) =>
    blocks.forEach((block) => {
      visit(block, where);
      if (block.type === "os") (block.tabs || []).forEach((tab) => walk(tab.blocks, `${where} > ${tab.os}`));
      if (block.blocks) walk(block.blocks, where);
      if (block.type === "qa") block.items.forEach((item) => item.blocks && walk(item.blocks, where));
      if (block.type === "project") {
        if (block.starter?.tabs) walk([block.starter], `${where} > project.starter`);
        if (block.solution?.tabs) walk([block.solution], `${where} > project.solution`);
      }
    });
  lesson.sections.forEach((section) => walk(section.blocks, `${lesson.dayId} / ${section.sectionId}`));
}

export function createSeededDb() {
  const db = new DatabaseSync(":memory:");
  // Register helper functions so portable/PostgreSQL/MySQL/Oracle SQL examples can be tested seamlessly.
  db.function("SPLIT_PART", (s, delim, idx) => {
    if (s == null) return null;
    const parts = String(s).split(delim);
    return parts[Number(idx) - 1] ?? "";
  });
  db.function("SUBSTRING_INDEX", (s, delim, count) => {
    if (s == null) return null;
    const parts = String(s).split(delim);
    const n = Number(count);
    return n >= 0 ? parts.slice(0, n).join(delim) : parts.slice(parts.length + n).join(delim);
  });
  db.function("DATE_TRUNC", (partName, val) => {
    if (val == null) return null;
    const d = String(val).slice(0, 10);
    if (String(partName).toLowerCase() === "month") return `${d.slice(0, 7)}-01`;
    if (String(partName).toLowerCase() === "year") return `${d.slice(0, 4)}-01-01`;
    if (String(partName).toLowerCase() === "week") {
      const dt = new Date(`${d}T00:00:00Z`);
      const day = dt.getUTCDay();
      const diff = (day === 0 ? -6 : 1) - day;
      dt.setUTCDate(dt.getUTCDate() + diff);
      return dt.toISOString().slice(0, 10);
    }
    return d;
  });
  db.function("DATE_FORMAT", (val, fmt) => {
    if (val == null) return null;
    const d = String(val).slice(0, 10);
    if (fmt === "%Y-%m-01") return `${d.slice(0, 7)}-01`;
    if (fmt === "%Y-%m") return d.slice(0, 7);
    return d;
  });
  db.function("TRUNC", (val, fmt) => {
    if (val == null) return null;
    if (typeof val === "number") return Math.trunc(val);
    const d = String(val).slice(0, 10);
    if (String(fmt || "").toUpperCase() === "MM") return `${d.slice(0, 7)}-01`;
    return d;
  });
  db.function("DATEDIFF", (a, b) => {
    if (a == null || b == null) return null;
    return Math.round((new Date(`${String(a).slice(0, 10)}T00:00:00Z`) - new Date(`${String(b).slice(0, 10)}T00:00:00Z`)) / 86400000);
  });
  db.function("TIMESTAMPDIFF", (unit, a, b) => {
    if (a == null || b == null) return null;
    const u = String(unit).toUpperCase();
    const d1 = new Date(String(a).replace(" ", "T") + (String(a).length === 10 ? "T00:00:00Z" : "Z"));
    const d2 = new Date(String(b).replace(" ", "T") + (String(b).length === 10 ? "T00:00:00Z" : "Z"));
    if (u === "MINUTE") return Math.floor((d2 - d1) / 60000);
    if (u === "MONTH") return (d2.getUTCFullYear() - d1.getUTCFullYear()) * 12 + (d2.getUTCMonth() - d1.getUTCMonth());
    if (u === "DAY") return Math.floor((d2 - d1) / 86400000);
    return 0;
  });
  db.function("MONTHS_BETWEEN", (b, a) => {
    if (a == null || b == null) return null;
    const d1 = new Date(`${String(a).slice(0, 10)}T00:00:00Z`);
    const d2 = new Date(`${String(b).slice(0, 10)}T00:00:00Z`);
    return (d2.getUTCFullYear() - d1.getUTCFullYear()) * 12 + (d2.getUTCMonth() - d1.getUTCMonth());
  });
  db.function("DATE", (val) => (val == null ? null : String(val).slice(0, 10)));
  db.function("EXTRACT_YM", (partName, val) => {
    if (val == null) return null;
    const d = String(val).slice(0, 10);
    return String(partName).toUpperCase() === "YEAR" ? Number(d.slice(0, 4)) : Number(d.slice(5, 7));
  });

  db.exec(renderDatasetSql("sqlite"));
  return db;
}

// Translates common PostgreSQL/MySQL/Oracle SQL idioms into SQLite-runnable SQL while keeping query logic intact.
export function toSqliteQuery(sql) {
  return sql
    .replace(/\bDATE\s+('[^']+')/gi, "$1")
    .replace(/::\s*(?:date|numeric|decimal|int|integer|float|text|varchar)\b/gi, "")
    .replace(/\bILIKE\b/gi, "LIKE")
    .replace(/\bTIMESTAMPDIFF\s*\(\s*(MINUTE|MONTH|DAY|SECOND|HOUR)\s*,/gi, "TIMESTAMPDIFF('$1',")
    .replace(/\bEXTRACT\s*\(\s*(YEAR|MONTH|DAY)\s+FROM\s+([^)]+)\)/gi, (_, p, col) => `EXTRACT_YM('${p}', ${col})`)
    .replace(/\bFETCH\s+FIRST\s+(\d+)\s+ROWS?\s+ONLY\b/gi, "LIMIT $1");
}

export function runSqlQuery(db, rawSql) {
  const sql = toSqliteQuery(rawSql.trim());
  const stmts = sql.split(/;\s*(?=\S)/).map((s) => s.replace(/;+$/, "").trim()).filter(Boolean);
  let lastRows = [];
  for (const stmt of stmts) {
    const bare = stmt.replace(/^(?:--[^\n]*\n\s*)+/, "");
    if (/^(EXPLAIN|CREATE\s+INDEX|ANALYZE)\b/i.test(bare)) {
      db.exec(bare.replace(/^EXPLAIN\s+(ANALYZE|PLAN\s+FOR)\s+/i, "EXPLAIN QUERY PLAN "));
      lastRows = [];
    } else if (/^(SELECT|WITH|EXPLAIN\s+QUERY\s+PLAN)\b/i.test(bare)) {
      lastRows = db.prepare(bare).all();
    } else {
      db.exec(stmt);
      lastRows = [];
    }
  }
  return lastRows;
}

export function formatSqlRows(rows, maxRows = 12) {
  if (!rows.length) return "(0 rows)";
  const cols = Object.keys(rows[0]);
  const shown = rows.slice(0, maxRows);
  const strVal = (v) => {
    if (v === null || v === undefined) return "NULL";
    if (typeof v === "number") return Number.isInteger(v) ? String(v) : Number(v.toFixed(2)).toString();
    return String(v);
  };
  const widths = cols.map((c) => Math.max(c.length, ...shown.map((r) => strVal(r[c]).length)));
  const header = cols.map((c, i) => c.padEnd(widths[i])).join(" | ");
  const sep = widths.map((w) => "-".repeat(w)).join("-+-");
  const body = shown.map((r) =>
    cols.map((c, i) => {
      const val = r[c];
      const text = strVal(val);
      return typeof val === "number" ? text.padStart(widths[i]) : text.padEnd(widths[i]);
    }).join(" | "),
  );
  if (rows.length > maxRows) body.push(`... (${rows.length - maxRows} more rows)`);
  return [header, sep, ...body].join("\n");
}
