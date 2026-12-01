import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT = 4189;
const DEBUG = 9589;
const PATIENCE = 20;
const BASE = `http://127.0.0.1:${PORT}`;
const DIST = path.resolve("dist");
const CHROME = process.env.CHROME || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

if (!fs.existsSync(DIST)) throw new Error("dist/ is missing. Run npm run build first.");

const sitemap = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
const allUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const sqlRoutes = allUrls.filter((u) => u === "/sql-for-data-analysts" || u.startsWith("/sql-for-data-analysts/"));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "e2e-sql-"));
const preview = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"], { stdio: "ignore" });
const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

let ws;
const stop = async () => {
  try { ws?.close(); } catch {}
  try { preview.kill(); } catch {}
  try { chrome.kill(); } catch {}
  await sleep(900);
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch {}
};

const failures = [];
const warn = [];
const assert = (cond, msg) => { if (!cond) failures.push(msg); };
const assertWarn = (cond, msg) => { if (!cond) warn.push(`WARN: ${msg}`); };

try {
  let served = false;
  for (let i = 0; i < 80 && !served; i += 1) {
    served = await fetch(BASE).then((r) => r.ok).catch(() => false);
    if (!served) await sleep(250);
  }
  if (!served) throw new Error("vite preview failed to start");

  let targets;
  for (let i = 0; i < 100 && !targets; i += 1) {
    await sleep(250);
    targets = await fetch(`http://127.0.0.1:${DEBUG}/json`).then((r) => r.json()).catch(() => null);
  }
  if (!targets) throw new Error("Chrome CDP did not start");

  ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve) => (ws.onopen = resolve));

  let seq = 0;
  const pending = new Map();
  let pageErrors = [];
  let httpErrors = [];

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
      return;
    }
    if (msg.method === "Runtime.exceptionThrown") {
      const desc = (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text || "").split("\n")[0].slice(0, 180);
      if (!desc.includes("ResizeObserver") && !desc.includes("Non-Error")) pageErrors.push(desc);
    }
    if (msg.method === "Network.responseReceived") {
      const { status, url } = msg.params.response;
      if (status >= 400 && url.startsWith(BASE) && !url.includes("/og/")) {
        httpErrors.push(`${status} ${url.replace(BASE, "")}`);
      }
    }
  };

  const send = (method, params = {}) => new Promise((resolve) => {
    const id = ++seq;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evalJs = async (expression) => {
    const res = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    return res?.result?.result?.value;
  };

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Network.enable");

  async function goto(route, extraWait = 0) {
    pageErrors = [];
    httpErrors = [];
    await send("Page.navigate", { url: `${BASE}${route}` });
    let state;
    for (let i = 0; i < PATIENCE * 4; i += 1) {
      await sleep(200);
      state = await evalJs(`(() => ({
        blank: !document.getElementById("root") || document.getElementById("root").children.length === 0,
        h1: (document.querySelector("h1")?.textContent || "").trim(),
        loading: /Getting your lesson ready/.test(document.body.textContent || ""),
        failed: /We couldn.t load that lesson/.test(document.body.textContent || ""),
      }))()`);
      if (state && !state.blank && state.h1 && !state.loading) break;
      if (pageErrors.length) break;
    }
    if (extraWait > 0) await sleep(extraWait);
    assert(pageErrors.length === 0, `${route}: runtime error -> ${pageErrors[0]}`);
    assert(httpErrors.length === 0, `${route}: HTTP>=400 -> ${httpErrors.join(", ")}`);
    assert(state && !state.blank && state.h1 && !state.failed && !state.loading, `${route}: failed to render (${JSON.stringify(state)})`);
    return state;
  }

  console.log(`Discovered ${sqlRoutes.length} SQL routes in sitemap.xml.`);
  assert(sqlRoutes.length === 89, `Expected 89 SQL routes, got ${sqlRoutes.length}`);

  // 1. Static asset: datasets.zip
  // Path: /practice/sql-for-data-analysts/datasets.zip (see dist/practice/sql-for-data-analysts/datasets.zip)
  const zipRes = await fetch(`${BASE}/practice/sql-for-data-analysts/datasets.zip`);
  const zipBuf = Buffer.from(await zipRes.arrayBuffer());
  assert(zipRes.status === 200 && zipBuf.length > 1000 && zipBuf[0] === 0x50 && zipBuf[1] === 0x4b,
    `/practice/sql-for-data-analysts/datasets.zip check failed (status ${zipRes.status}, bytes ${zipBuf.length})`);
  console.log(`datasets.zip OK: ${zipBuf.length} bytes, valid ZIP header`);

  // 2. Social cards: 18 SQL OG images
  const ogFiles = fs.readdirSync(path.join("public", "og")).filter((f) => f.startsWith("sql-for-data-analysts"));
  assert(ogFiles.length === 18, `Expected 18 SQL OG images, found ${ogFiles.length}: ${ogFiles.join(", ")}`);
  for (const file of ogFiles) {
    const r = await fetch(`${BASE}/og/${file}`);
    assert(r.status === 200, `/og/${file} returned HTTP ${r.status}`);
  }
  console.log(`Social cards OK: ${ogFiles.length} SQL OG images served correctly`);

  // 3. Traverse ALL 89 SQL routes - check render, no console errors, no dead overview links
  let routesFailed = 0;
  for (const route of sqlRoutes) {
    pageErrors = [];
    httpErrors = [];
    await send("Page.navigate", { url: `${BASE}${route}` });
    let state;
    for (let i = 0; i < PATIENCE * 4; i += 1) {
      await sleep(200);
      state = await evalJs(`(() => ({
        blank: !document.getElementById("root") || document.getElementById("root").children.length === 0,
        h1: (document.querySelector("h1")?.textContent || "").trim(),
        loading: /Getting your lesson ready/.test(document.body.textContent || ""),
        failed: /We couldn.t load that lesson/.test(document.body.textContent || ""),
      }))()`);
      if (state && !state.blank && state.h1 && !state.loading) break;
      if (pageErrors.length) break;
    }
    if (!state || state.blank || !state.h1 || state.failed) { failures.push(`${route}: failed to render`); routesFailed++; continue; }
    if (pageErrors.length) { failures.push(`${route}: runtime error -> ${pageErrors[0]}`); routesFailed++; continue; }
    if (httpErrors.length) { failures.push(`${route}: HTTP>=400 -> ${httpErrors[0]}`); routesFailed++; }

    // Check for dead overview links (CourseBuilder excludes overviews from byId so they 404)
    const overviewLinks = await evalJs(`[...document.querySelectorAll('main a[href*="-overview"]')].map((a) => a.getAttribute("href"))`);
    if (overviewLinks && overviewLinks.length > 0) {
      failures.push(`${route}: dead link to overview page -> ${overviewLinks.join(", ")}`);
    }
  }
  console.log(`All ${sqlRoutes.length} routes navigated (${routesFailed} failures)`);

  // 4. Course index page (/sql-for-data-analysts)
  await goto("/sql-for-data-analysts", 300);
  const courseCheck = await evalJs(`(() => {
    const h1 = document.querySelector("h1")?.textContent?.trim();
    const svgCount = document.querySelectorAll("header svg, main header svg, .course-header svg, [class*='hero'] svg").length;
    const bodyText = document.body.textContent || "";
    const lessonsLinks = [...document.querySelectorAll('a[href^="/sql-for-data-analysts/"]')].length;
    const hasProjects = /Projects|Project \\d+/i.test(bodyText);
    const hasInterview = /Interview/i.test(bodyText);
    const hasPractice = /Practice/i.test(bodyText);
    return { h1, svgCount, lessonsLinks, hasProjects, hasInterview, hasPractice };
  })()`);
  assert(courseCheck.h1 === "SQL for Data Analysts", `Course page h1: "${courseCheck.h1}"`);
  assertWarn(courseCheck.svgCount > 0, `Course page hero animation SVG count: ${courseCheck.svgCount}`);
  assert(courseCheck.hasPractice, "Course page Practice section missing");
  assert(courseCheck.hasProjects, "Course page Projects section missing");
  assert(courseCheck.lessonsLinks >= 80, `Course page SQL links: ${courseCheck.lessonsLinks}`);

  // 5. Setup page: SQL highlighting tokens, dialect tabs, lwp-sql-dialect vs lwp-os isolation
  await goto("/sql-for-data-analysts/set-up-postgresql-mysql-or-oracle-and-load-the-datasets", 500);
  const setupCheck = await evalJs(`(() => {
    const tokCount = document.querySelectorAll('code span[class^="tok-"]').length;
    // Dialect tab group labeled "SQL dialect"
    const dialectGroup = [...document.querySelectorAll('[role="tablist"]')].find((el) => el.getAttribute("aria-label")?.includes("SQL") || el.getAttribute("aria-label")?.includes("dialect"));
    const dialectLabels = dialectGroup ? [...dialectGroup.querySelectorAll('button[role="tab"]')].map((b) => b.textContent.trim()) : [];
    // OS tab group labeled "Operating system"
    const osGroup = [...document.querySelectorAll('[role="tablist"]')].find((el) => el.getAttribute("aria-label")?.includes("Operating") || el.getAttribute("aria-label")?.includes("system"));
    const osLabels = osGroup ? [...osGroup.querySelectorAll('button[role="tab"]')].map((b) => b.textContent.trim()) : [];
    // Click second dialect tab (MySQL)
    const mysqlTab = dialectGroup ? dialectGroup.querySelector('button[role="tab"]:nth-child(2)') : null;
    if (mysqlTab) mysqlTab.click();
    // Check localStorage keys
    const storedDialect = localStorage.getItem("lwp-sql-dialect");
    const storedOs = localStorage.getItem("lwp-os");
    // Check tables
    const badTables = [...document.querySelectorAll("table")].filter((t) => {
      const heads = t.querySelectorAll("thead th").length;
      const bodyCols = t.querySelector("tbody tr")?.children.length || 0;
      return heads > 0 && bodyCols > 0 && heads !== bodyCols;
    }).length;
    // datasets zip download link
    const zipLink = [...document.querySelectorAll('a[href*="datasets.zip"]')].length;
    return { tokCount, dialectLabels, osLabels, storedDialect, storedOs, badTables, zipLink };
  })()`);
  assert(setupCheck.tokCount > 10, `Setup page syntax highlight tokens: ${setupCheck.tokCount}`);
  assert(setupCheck.dialectLabels.length >= 2, `Setup SQL dialect tabs missing: ${JSON.stringify(setupCheck.dialectLabels)}`);
  assert(setupCheck.dialectLabels.some((l) => l.includes("MySQL") || l.includes("PostgreSQL")), `No MySQL/PostgreSQL tab: ${JSON.stringify(setupCheck.dialectLabels)}`);
  assert(setupCheck.storedDialect !== null && setupCheck.storedDialect !== setupCheck.storedOs, `lwp-sql-dialect collision: dialect=${setupCheck.storedDialect}, os=${setupCheck.storedOs}`);
  assert(setupCheck.badTables === 0, `Setup page malformed table columns: ${setupCheck.badTables}`);
  assert(setupCheck.zipLink > 0, "Setup page has no datasets.zip download link");

  // 6. Lesson page: Practice popup has 6 tabs, no overlap, SQL highlighting
  await goto("/sql-for-data-analysts/select-where-and-order-by", 300);
  const practiceCheck = await evalJs(`(async () => {
    const tokCount = document.querySelectorAll('code span[class^="tok-"]').length;
    const btn = document.querySelector('.art-quiz.art-practice button.eng-btn');
    if (!btn) return { err: "No practice launcher button found" };
    btn.click();
    await new Promise((r) => setTimeout(r, 300));
    const dialog = document.querySelector('dialog.art-dialog.is-practice');
    if (!dialog || !dialog.open) return { err: "Practice dialog did not open", tokCount };
    const tabs = [...dialog.querySelectorAll('button[role="tab"]')].length;
    // Open first solution details to check overlap
    const sol = dialog.querySelector('details.py-solution');
    const summary = sol?.querySelector('summary');
    if (summary) summary.click();
    await new Promise((r) => setTimeout(r, 150));
    const warn = dialog.querySelector('.py-solution-warn');
    const codeOut = dialog.querySelector('.py-code-out');
    let overlaps = false;
    if (warn && codeOut) {
      const wr = warn.getBoundingClientRect();
      const cr = codeOut.getBoundingClientRect();
      overlaps = wr.bottom > cr.top + 2;
    }
    const hasSqlTok = dialog.querySelectorAll('.py-solution code span[class^="tok-"]').length > 0;
    dialog.querySelector('.art-dialog-x')?.click();
    return { tokCount, tabs, overlaps, hasSqlTok };
  })()`);
  assert(!practiceCheck.err, `Practice popup: ${practiceCheck.err}`);
  assert(practiceCheck.tabs === 6, `Practice popup tabs expected 6, got ${practiceCheck.tabs}`);
  assert(!practiceCheck.overlaps, "Practice popup: 'Try it yourself first' text overlaps Expected output");
  assert(practiceCheck.hasSqlTok, "Practice popup: no SQL syntax highlighting in solution");

  // 7. Review page: Quiz modal has correct section labels (A/B/C) + ProjectBlock
  await goto("/sql-for-data-analysts/module-1-review-first-queries-and-filtering", 300);
  const reviewCheck = await evalJs(`(async () => {
    const hasProjectBlock = Boolean(document.querySelector('.py-project, section.py-project'));
    const quizBtn = document.querySelector('.art-quiz:not(.art-practice) button.eng-btn');
    if (!quizBtn) return { err: "No quiz launcher button found" };
    quizBtn.click();
    await new Promise((r) => setTimeout(r, 400));
    const dialog = document.querySelector('dialog.art-dialog:not(.is-practice)');
    if (!dialog || !dialog.open) return { err: "Quiz dialog did not open" };
    const text = dialog?.textContent || "";
    // KnowledgeAssessment uses GROUPS: "A. Concept questions", "B. Scenario questions", "C. Advanced question"
    const hasSecA = text.includes("A.") && /concept/i.test(text);
    const hasSecB = text.includes("B.") && /scenario/i.test(text);
    const hasSecC = text.includes("C.") && /advanced/i.test(text);
    const radios = dialog.querySelectorAll('input[type="radio"]').length;
    dialog.querySelector('.art-dialog-x')?.click();
    return { hasProjectBlock, open: true, hasSecA, hasSecB, hasSecC, radios };
  })()`);
  assert(!reviewCheck.err, `Review Quiz: ${reviewCheck.err}`);
  assert(reviewCheck.hasSecA && reviewCheck.hasSecB && reviewCheck.hasSecC,
    `Review Quiz missing sections A/B/C: A=${reviewCheck.hasSecA}, B=${reviewCheck.hasSecB}, C=${reviewCheck.hasSecC}`);
  assert(reviewCheck.radios >= 45, `Review Quiz MCQ radios expected >=45, got ${reviewCheck.radios}`);
  assertWarn(reviewCheck.hasProjectBlock, "Review page: no .py-project block found");

  // 8. Interview terminal page (m14 = Execution Plans): 12 Q&As, Basic/Intermediate/Advanced, NO Next link
  await goto("/sql-for-data-analysts/interview-questions-execution-plans-and-tuning", 300);
  const interviewCheck = await evalJs(`(() => {
    // QaBlock renders as .py-qa > article.py-qa-item
    const qaItems = document.querySelectorAll('.py-qa-item, article.py-qa-item, .py-qa article').length;
    const bodyText = document.body.textContent || "";
    const hasBasic = /basic/i.test(bodyText);
    const hasInter = /intermediate/i.test(bodyText);
    const hasAdv = /advanced/i.test(bodyText);
    // "Next lesson" or "Next:" links — terminal page should have none
    const nextLinks = [...document.querySelectorAll('a')].filter((a) =>
      /Next lesson|Next:|Continue to Module/i.test(a.textContent || "")
    ).length;
    // SQL tokens in interview code blocks
    const tokCount = document.querySelectorAll('code span[class^="tok-"]').length;
    return { qaItems, hasBasic, hasInter, hasAdv, nextLinks, tokCount };
  })()`);
  assert(interviewCheck.qaItems === 12, `m14-interview expected 12 Q&A items, got ${interviewCheck.qaItems}`);
  assert(interviewCheck.hasBasic && interviewCheck.hasInter && interviewCheck.hasAdv,
    `m14-interview missing difficulty labels: Basic=${interviewCheck.hasBasic}, Intermediate=${interviewCheck.hasInter}, Advanced=${interviewCheck.hasAdv}`);
  assert(interviewCheck.nextLinks === 0, `m14-interview (terminal) has Next link: ${interviewCheck.nextLinks}`);
  assertWarn(interviewCheck.tokCount > 5, `m14-interview SQL token count: ${interviewCheck.tokCount}`);

  // 9. Project 1 page: plan links, ProjectBlock starter + solution
  await goto("/sql-for-data-analysts/project-1-regional-customer-mailing-list", 300);
  const projCheck = await evalJs(`(() => {
    const hasCodePre = document.querySelectorAll('pre code').length > 0;
    const hasSolDetails = Boolean(document.querySelector('details.py-solution'));
    const planLinks = [...document.querySelectorAll('a[href^="/sql-for-data-analysts/"]')].length;
    const h1 = document.querySelector("h1")?.textContent?.trim();
    const tokCount = document.querySelectorAll('code span[class^="tok-"]').length;
    return { hasCodePre, hasSolDetails, planLinks, h1, tokCount };
  })()`);
  assert(projCheck.h1 && /project/i.test(projCheck.h1), `Project 1 h1 unexpected: "${projCheck.h1}"`);
  assert(projCheck.hasCodePre, `Project 1: no code blocks found`);
  assert(projCheck.hasSolDetails, `Project 1: no solution details block`);
  assert(projCheck.planLinks >= 2, `Project 1: plan lesson links: ${projCheck.planLinks}`);

  // 10. Chain check: m07-interview links to m08-interview (not an overview)
  await goto("/sql-for-data-analysts/interview-questions-subqueries-and-set-operations", 200);
  const chainCheck = await evalJs(`(() => {
    const links = [...document.querySelectorAll('a[href^="/sql-for-data-analysts/"]')].map((a) => ({
      href: a.getAttribute("href"),
      text: a.textContent.trim().slice(0, 60),
    }));
    const nextLink = links.find((l) => l.href.includes("ctes") || l.href.includes("m08"));
    const badOverview = links.find((l) => l.href.includes("-overview"));
    return { nextLink, badOverview };
  })()`);
  assertWarn(chainCheck.nextLink, "m07-interview: no link to CTEs interview page found in page");
  assert(!chainCheck.badOverview, `m07-interview: dead overview link: ${chainCheck.badOverview?.href}`);

  console.log("\n=== E2E Interactive Checks Summary ===");
  console.log("courseCheck:", JSON.stringify(courseCheck));
  console.log("setupCheck:", JSON.stringify(setupCheck));
  console.log("practiceCheck:", JSON.stringify(practiceCheck));
  console.log("reviewCheck:", JSON.stringify(reviewCheck));
  console.log("interviewCheck:", JSON.stringify(interviewCheck));
  console.log("projCheck:", JSON.stringify(projCheck));
  console.log("chainCheck:", JSON.stringify(chainCheck));

  if (warn.length) { console.log("\nWarnings:"); warn.forEach((w) => console.warn(" ", w)); }
  console.log(`\nE2E result: ${sqlRoutes.length} routes + 10 interactive checks — ${failures.length} failure(s), ${warn.length} warning(s)`);
  for (const f of failures) console.error("  FAIL:", f);
  if (failures.length) process.exitCode = 1;
} finally {
  await stop();
}
