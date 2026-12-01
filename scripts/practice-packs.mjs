// Writes the downloadable practice packs to public/practice/<pack>.zip, so the build copies them to the site.
// A pack holds exercises.py (starter code to fill in) and test_exercises.py (unittest checks), made from the
// exercises of the Python pages that have `tests`. No Python is needed to build them.
//   node scripts/practice-packs.mjs

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { collectPacks, loadPages, packFiles } from "./lib/python-content.mjs";
import { collectPacks as collectJavaPacks, loadPages as loadJavaPages, packFiles as javaPackFiles } from "./lib/java-content.mjs";
import { collectPacks as collectJsPacks, loadPages as loadJsPages, packFiles as jsPackFiles } from "./lib/js-content.mjs";
import { renderDatasetSql } from "./lib/sql-datasets.mjs";
import { AF_PACKS } from "./lib/analytics-packs.mjs";

// A small zip writer (deflate, no extras), so the project needs no archive library.
function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let i = 0; i < 8; i += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function zip(files) {
  const parts = [];
  const central = [];
  let offset = 0;
  const stamp = new Date(Date.UTC(2026, 0, 1)); // fixed date: the same pack is the same bytes every build
  const dosTime = (stamp.getUTCHours() << 11) | (stamp.getUTCMinutes() << 5);
  const dosDate = ((stamp.getUTCFullYear() - 1980) << 9) | ((stamp.getUTCMonth() + 1) << 5) | stamp.getUTCDate();
  for (const [name, text] of Object.entries(files)) {
    const data = Buffer.from(text, "utf8");
    const packed = zlib.deflateRawSync(data);
    const nameBytes = Buffer.from(name, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // names are UTF-8
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(dosTime, 10);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    parts.push(local, nameBytes, packed);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    entry.writeUInt16LE(20, 6);
    entry.writeUInt16LE(0x0800, 8);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt16LE(dosTime, 12);
    entry.writeUInt16LE(dosDate, 14);
    entry.writeUInt32LE(crc, 16);
    entry.writeUInt32LE(packed.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(nameBytes.length, 28);
    entry.writeUInt32LE(offset, 42);
    central.push(entry, nameBytes);
    offset += local.length + nameBytes.length + packed.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 8);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, directory, end]);
}

const readme = (pack) =>
  [
    `Practice pack: ${pack.title}`,
    "",
    "1. Open exercises.py in your editor and fill in the functions.",
    "2. In a terminal opened in this folder, run:   python -m unittest -v",
    "   (on macOS and Linux, use python3 if python is not found)",
    "3. Tests that fail tell you what is still missing. Run it again after each change.",
    "",
    "From the Learn With Palla Python course, learnwithpalla.in",
    "",
  ].join("\n");

const javaReadme = (pack) =>
  [
    `Practice pack: ${pack.title}`,
    "",
    "1. Open Exercises.java in your editor and fill in the methods.",
    "2. In a terminal opened in this folder, compile and run:",
    "     javac Exercises.java TestExercises.java && java TestExercises",
    "3. Tests that fail tell you what is still missing. Recompile and run after each change.",
    "",
    "From the Learn With Palla Core Java course, learnwithpalla.in",
    "",
  ].join("\n");

const jsReadme = (pack) =>
  [
    `Practice pack: ${pack.title}`,
    "",
    "1. Open exercises.mjs in your editor and fill in the functions.",
    "2. In a terminal opened in this folder, run:   node --test test.mjs",
    "3. Tests that fail tell you what is still missing. Run it again after each change.",
    "",
    "From the Learn With Palla JavaScript course, learnwithpalla.in",
    "",
  ].join("\n");

const out = path.resolve("public/practice");
fs.rmSync(out, { recursive: true, force: true });
const packs = collectPacks(await loadPages());
const javaPacks = collectJavaPacks(await loadJavaPages());
const jsPacks = collectJsPacks(await loadJsPages());
if (packs.length || javaPacks.length || jsPacks.length) fs.mkdirSync(out, { recursive: true });
for (const pack of packs) {
  const files = { "README.txt": readme(pack), ...packFiles(pack) };
  const folder = `practice-${pack.slug}`;
  const named = Object.fromEntries(Object.entries(files).map(([name, text]) => [`${folder}/${name}`, text]));
  fs.writeFileSync(path.join(out, `${pack.slug}.zip`), zip(named));
}
if (javaPacks.length) fs.mkdirSync(path.join(out, "java"), { recursive: true });
for (const pack of javaPacks) {
  const files = { "README.txt": javaReadme(pack), ...javaPackFiles(pack) };
  const folder = `practice-java-${pack.slug}`;
  const named = Object.fromEntries(Object.entries(files).map(([name, text]) => [`${folder}/${name}`, text]));
  fs.writeFileSync(path.join(out, "java", `${pack.slug}.zip`), zip(named));
}
if (jsPacks.length) fs.mkdirSync(path.join(out, "javascript"), { recursive: true });
for (const pack of jsPacks) {
  const files = { "README.txt": jsReadme(pack), ...jsPackFiles(pack) };
  const folder = `practice-javascript-${pack.slug}`;
  const named = Object.fromEntries(Object.entries(files).map(([name, text]) => [`${folder}/${name}`, text]));
  fs.writeFileSync(path.join(out, "javascript", `${pack.slug}.zip`), zip(named));
}
fs.mkdirSync(path.join(out, "sql-for-data-analysts"), { recursive: true });
const sqlPackReadme = [
  "Practice Datasets: SQL for Data Analysts",
  "",
  "Pick the setup script matching your database:",
  "  - postgresql_setup.sql  (PostgreSQL 16+)",
  "  - mysql_setup.sql       (MySQL 8.0+)",
  "  - oracle_setup.sql      (Oracle 19c/23ai)",
  "  - sqlite_setup.sql      (SQLite 3.39+)",
  "",
  "Each file creates and seeds all 13 tables used across Modules 1–12 and all 15 Projects",
  "(ShopNova customers/products/orders/order_items/returns/daily_summary/daily_orders,",
  "PeopleOps employees/reps, LeadForge lead_stages, AdPulse web_sessions/web_events,",
  "and TrustBank transactions).",
  "",
  "From the Learn With Palla SQL for Data Analysts course, learnwithpalla.in",
  "",
].join("\n");
const sqlFiles = {
  "sql-practice-datasets/README.txt": sqlPackReadme,
  "sql-practice-datasets/postgresql_setup.sql": renderDatasetSql("postgresql"),
  "sql-practice-datasets/mysql_setup.sql": renderDatasetSql("mysql"),
  "sql-practice-datasets/oracle_setup.sql": renderDatasetSql("oracle"),
  "sql-practice-datasets/sqlite_setup.sql": renderDatasetSql("sqlite"),
};
fs.writeFileSync(path.join(out, "sql-for-data-analysts", "datasets.zip"), zip(sqlFiles));

fs.mkdirSync(path.join(out, "analytics-foundations"), { recursive: true });
for (const pack of AF_PACKS) {
  const folder = `af-${pack.slug}`;
  const named = Object.fromEntries(Object.entries(pack.files).map(([name, text]) => [`${folder}/${name}`, text]));
  fs.writeFileSync(path.join(out, "analytics-foundations", `${pack.slug}.zip`), zip(named));
}

console.log(
  `Practice packs: ${packs.length} Python written${packs.length ? ` (${packs.map((p) => p.slug).join(", ")})` : ""}, ${javaPacks.length} Java written${javaPacks.length ? ` (${javaPacks.map((p) => p.slug).join(", ")})` : ""}, ${jsPacks.length} JavaScript written${jsPacks.length ? ` (${jsPacks.map((p) => p.slug).join(", ")})` : ""}, 1 SQL dataset pack written, ${AF_PACKS.length} Analytics Foundations packs written (${AF_PACKS.map((p) => p.slug).join(", ")}).`,
);
