// Makes the data for a "step through the program" block from real execution.
//   node scripts/py-trace.mjs path/to/snippet.py        prints the steps as JSON
// Paste the result into the lesson's trace block; scripts/verify-python.mjs checks it has not drifted.

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const runner = path.join(path.dirname(fileURLToPath(import.meta.url)), "lib", "trace_runner.py");

export function traceFile(file, python = "python3") {
  const result = spawnSync(python, [runner, file], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr || "trace failed");
  return JSON.parse(result.stdout);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) {
    console.error("usage: node scripts/py-trace.mjs <snippet.py>");
    process.exit(1);
  }
  console.log(JSON.stringify(traceFile(file), null, 2));
}
