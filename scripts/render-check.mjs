// Opens built pages in headless Chrome and fails if a page throws, or renders nothing. The build and the
// site check read files, so they cannot see a lesson that crashes when it is drawn (this found 65 crashing
// JavaScript pages once). Run it after `npm run build`.
//
//   node scripts/render-check.mjs          a sample: every kind of page (lesson, review, interview, project...) of every open course
//   node scripts/render-check.mjs --all    every page in sitemap.xml (about 950 pages, 15 minutes)
//
// It serves dist/ with `vite preview`, so it needs no network. Set CHROME to the Chrome binary if it is not `google-chrome`.

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildCourse } from "../src/lib/courseBuilder.js";

const all = process.argv.includes("--all");
const PORT = 4188, DEBUG = 9588;
const PATIENCE = 20; // seconds to wait for one page to draw
const base = `http://127.0.0.1:${PORT}`;
const dist = path.resolve("dist");
if (!fs.existsSync(dist)) throw new Error("dist/ is missing. Run `npm run build` first.");

const catalogue = JSON.parse(fs.readFileSync("src/data/catalogue.json", "utf8")).courses.filter((c) => !c.hidden); // hidden courses are not on the site
const slugify = (text) => text.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/['’"“”]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// ---- the pages to open ----
let pages = ["/", "/courses", "/analyst", "/analyst/courses", "/about", "/privacy", "/search?q=test", "/this-page-does-not-exist"];
for (const course of catalogue.filter((c) => c.status === "soon")) pages.push(`/${course.slug}`); // every Coming soon roadmap page
if (all) {
  const sitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
  pages.push(...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
} else {
  for (const course of catalogue.filter((c) => c.status === "live")) {
    const file = `src/data/courses/${course.slug}.json`;
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    pages.push(course.path);
    const items = buildCourse(course, data).pages; // what the site shows: hidden modules and lessons are left out
    const byKind = new Map();
    for (const item of items.filter((i) => i.published)) byKind.set(item.kind || "lesson", [...(byKind.get(item.kind || "lesson") || []), item]);
    for (const list of byKind.values()) {
      const step = Math.max(1, Math.floor(list.length / 4));
      for (let i = 0; i < list.length; i += step) pages.push(`${course.path}/${slugify(list[i].title)}`);
    }
  }
}
pages = [...new Set(pages)];

// ---- servers ----
const preview = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "render-check-"));
const chrome = spawn(process.env.CHROME || "google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const stop = async () => {
  preview.kill();
  chrome.kill();
  await new Promise((resolve) => setTimeout(resolve, 800)); // let Chrome release its profile folder
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch { /* a temp folder left behind is harmless */ }
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

try {
  let served = false;
  for (let i = 0; i < 60 && !served; i += 1) { served = await fetch(base).then((r) => r.ok).catch(() => false); if (!served) await sleep(500); }
  if (!served) throw new Error(`The preview server did not answer at ${base}.`);
  let targets;
  for (let i = 0; i < 240 && !targets; i += 1) { await sleep(250); targets = await fetch(`http://127.0.0.1:${DEBUG}/json`).then((r) => r.json()).catch(() => null); }
  if (!targets) throw new Error("Could not start Chrome. Set CHROME to its path.");
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve) => (ws.onopen = resolve));
  let counter = 0, errors = [];
  const waiting = new Map();
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && waiting.has(message.id)) { waiting.get(message.id)(message); waiting.delete(message.id); return; }
    if (message.method === "Runtime.exceptionThrown") errors.push((message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text).split("\n")[0].slice(0, 200));
  };
  const send = (method, params = {}) => new Promise((resolve) => { counter += 1; waiting.set(counter, resolve); ws.send(JSON.stringify({ id: counter, method, params })); });
  const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.result?.value;
  await send("Runtime.enable"); await send("Page.enable");

  console.log(`Render check: ${pages.length} pages${all ? " (every page in the sitemap)" : ""}`);
  const problems = [];
  for (const page of pages) {
    errors = [];
    await send("Page.navigate", { url: `${base}${page}` });
    let state;
    for (let i = 0; i < PATIENCE * 4; i += 1) { // wait for the page (and its lazy chunks) to draw; a busy CI runner is slow
      await sleep(250);
      state = await evaluate(`({ blank: document.getElementById("root").children.length === 0, h1: document.querySelector("h1")?.textContent || "", loading: /Getting your lesson ready/.test(document.body.textContent), failed: /We couldn.t load that lesson/.test(document.body.textContent) })`);
      if (state && !state.blank && state.h1 && !state.loading) break;
      if (errors.length) break;
    }
    const notFound = page.includes("this-page-does-not-exist");
    if (errors.length) problems.push(`${page}: ${errors[0]}`);
    else if (state?.failed) problems.push(`${page}: the lesson could not be loaded (see the console)`);
    else if (state?.blank) problems.push(`${page}: nothing was drawn`);
    else if (!state?.h1 && !notFound) problems.push(`${page}: no heading after ${PATIENCE} seconds`);
    else if (state?.loading) problems.push(`${page}: still loading after ${PATIENCE} seconds`);
  }
  console.log(`${pages.length} pages opened, ${problems.length} ${problems.length === 1 ? "problem" : "problems"}.`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  await stop();
  process.exit(problems.length ? 1 : 0);
} catch (error) {
  await stop();
  throw error;
}
