import fs from "node:fs";
import { highlight } from "../src/lib/highlight.js";

const samples = [
  "CREATE OR REPLACE VIEW v AS SELECT 1",
  "SELECT REPLACE(name, 'a', 'b') FROM t",
  "SELECT CURRENT_DATE, CURRENT_TIMESTAMP FROM dual",
  "SELECT DATE '2024-01-01'",
  "SELECT INTERVAL '7' DAY",
];
for (const s of samples) {
  const toks = highlight(s, "sql");
  console.log("---", s);
  console.log(toks.map((t) => `${t.type}:${JSON.stringify(t.text)}`).join(" | "));
}

const src = fs.readFileSync("src/lib/highlight.js", "utf8");
const kwMatch = src.match(/const SQL_KEYWORDS = new Set\(\[([\s\S]*?)\]\)/);
const words = [...kwMatch[1].matchAll(/"([A-Z_]+)"/g)].map((m) => m[1]);
const dups = words.filter((w, i) => words.indexOf(w) !== i);
console.log("DUPLICATE KEYWORDS IN ARRAY", [...new Set(dups)]);
const biMatch = src.match(/const SQL_BUILTINS = new Set\(\[([\s\S]*?)\]\)/);
const bi = [...biMatch[1].matchAll(/"([A-Z_]+)"/g)].map((m) => m[1]);
const overlap = words.filter((w) => bi.includes(w));
console.log("KEYWORD/BUILTIN OVERLAP", [...new Set(overlap)]);
