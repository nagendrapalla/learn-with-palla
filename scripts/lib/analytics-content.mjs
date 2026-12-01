// Shared by verify-analytics: load AF lesson pages from src/content/analytics-foundations.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve("src/content/analytics-foundations");

export async function loadAnalyticsPages() {
  const files = fs.readdirSync(ROOT).filter((name) => name.endsWith(".js") && !name.startsWith("_"));
  const pages = [];
  for (const file of files) {
    const id = file.replace(/\.js$/, "");
    const mod = await import(pathToFileURL(path.join(ROOT, file)).href);
    pages.push({ id, lesson: mod.default });
  }
  return pages.sort((a, b) => a.id.localeCompare(b.id));
}

export function walkBlocks(blocks = [], visit) {
  blocks.forEach((block) => {
    visit(block);
    if (block.type === "os") (block.tabs || []).forEach((tab) => walkBlocks(tab.blocks, visit));
    if (block.blocks) walkBlocks(block.blocks, visit);
  });
}
