// Checks a running copy of the site over HTTP: the live site now, and a new host (for example AWS) during
// a move, so the same test shows both behave the same. It does not need a build folder.
//
//   node scripts/smoke-test.mjs [base-url] [--all]
//   npm run smoke -- https://learnwithpalla.in
//
// The base URL defaults to $SMOKE_URL, then https://learnwithpalla.in. By default it checks a spread of pages;
// --all fetches every address in sitemap.xml (about 600 requests). The exit code is 1 when something fails.
//
// What it checks:
//   - every Software Architecture address in scripts/architecture-urls.json answers 200 as HTML with a title
//     and a canonical link to the same path, and the old addresses redirect (301) to a page that exists
//   - course pages and a spread of lessons from sitemap.xml (all of them with --all)
//   - /about/ redirects to /about, and unknown addresses give a real 404 status with the 404 page
//   - the security headers equal the ones in public/_headers, and hashed files and images have the right cache rules
//   - sitemap.xml, robots.txt, the favicon and the web manifest are served

import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const all = args.includes("--all");
const base = (args.find((arg) => !arg.startsWith("--")) || process.env.SMOKE_URL || "https://learnwithpalla.in").replace(/\/+$/, "");
const manifest = JSON.parse(fs.readFileSync(path.resolve("scripts/architecture-urls.json"), "utf8"));
const problems = [];
let checks = 0;

const fail = (where, message) => problems.push(`${where}: ${message}`);
const check = (condition, where, message) => {
  checks += 1;
  if (!condition) fail(where, message);
  return condition;
};

async function get(pathname, { follow = false } = {}) {
  const response = await fetch(`${base}${pathname}`, { redirect: follow ? "follow" : "manual", signal: AbortSignal.timeout(30000), headers: { "user-agent": "learn-with-palla-smoke-test" } });
  return { response, status: response.status, headers: response.headers, text: async () => response.text() };
}

// Runs `task` over `items`, a few at a time.
async function inParallel(items, task, width = 8) {
  const queue = [...items];
  await Promise.all(Array.from({ length: width }, async () => {
    while (queue.length) {
      const item = queue.shift();
      try {
        await task(item);
      } catch (error) {
        fail(String(item), `request failed (${error.cause?.code || error.message})`);
      }
    }
  }));
}

// ---------- The headers the host must send, read from public/_headers ----------

function expectedHeaders() {
  const rules = new Map();
  let current = null;
  for (const raw of fs.readFileSync(path.resolve("public/_headers"), "utf8").split("\n")) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      current = raw.trim();
      rules.set(current, {});
    } else {
      const at = raw.indexOf(":");
      rules.get(current)[raw.slice(0, at).trim().toLowerCase()] = raw.slice(at + 1).trim();
    }
  }
  return rules;
}
const rules = expectedHeaders();

function checkHeaders(where, headers, expected) {
  for (const [name, value] of Object.entries(expected)) {
    const actual = headers.get(name);
    check(actual === value, where, `header ${name} is ${actual === null ? "missing" : `"${actual.slice(0, 80)}"`}, expected "${value.slice(0, 80)}"`);
  }
}

// ---------- Pages ----------

const canonicalPath = (html) => {
  const link = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/) || html.match(/<link[^>]*href="([^"]+)"[^>]*rel="canonical"/);
  return link ? new URL(link[1], base).pathname : null;
};

async function checkPage(pathname) {
  const { status, headers, text } = await get(pathname);
  if (!check(status === 200, pathname, `status ${status}, expected 200`)) return;
  check(/text\/html/.test(headers.get("content-type") || ""), pathname, `content type is ${headers.get("content-type")}, expected text/html`);
  const html = await text();
  check(/<title>[^<]+<\/title>/.test(html), pathname, "page has no title");
  const canonical = canonicalPath(html);
  check(canonical === pathname, pathname, `canonical link points to ${canonical}`);
}

async function loadSitemap() {
  const { status, headers, text } = await get("/sitemap.xml");
  if (!check(status === 200, "/sitemap.xml", `status ${status}, expected 200`)) return [];
  check(/xml/.test(headers.get("content-type") || ""), "/sitemap.xml", `content type is ${headers.get("content-type")}`);
  const urls = [...(await text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  check(urls.length >= 500, "/sitemap.xml", `lists ${urls.length} addresses, expected at least 500`);
  return urls;
}

// A spread of pages: every course page, and about five evenly spaced lessons from each course.
function sample(urls) {
  if (all) return urls;
  const byCourse = new Map();
  for (const url of urls) {
    const [, course] = url.split("/");
    if (!course || ["courses", "about"].includes(course)) continue;
    byCourse.set(course, [...(byCourse.get(course) || []), url]);
  }
  const picked = ["/", "/courses", "/about"];
  for (const pages of byCourse.values()) {
    picked.push(pages[0]);
    const lessons = pages.slice(1);
    const step = Math.max(1, Math.floor(lessons.length / 5));
    for (let i = 0; i < lessons.length; i += step) picked.push(lessons[i]);
  }
  return picked;
}

// ---------- Run ----------

console.log(`Smoke test of ${base}${all ? " (every address in the sitemap)" : ""}`);

const sitemapUrls = await loadSitemap();
const pages = [...new Set([...manifest.pages, ...sample(sitemapUrls)])];
await inParallel(pages, checkPage);

// Old addresses redirect permanently to a page that exists.
const known = new Set(sitemapUrls);
await inParallel(manifest.redirects, async (from) => {
  const { status, headers } = await get(from);
  if (!check(status === 301, from, `status ${status}, expected a 301 redirect`)) return;
  const target = new URL(headers.get("location") || "", base).pathname;
  check(known.has(target), from, `redirects to ${target}, which is not in the sitemap`);
});

// The trailing-slash rule: the address without a slash is the canonical one.
{
  const { status, headers } = await get("/about/");
  check([301, 302, 307, 308].includes(status), "/about/", `status ${status}, expected a redirect to /about`);
  check(new URL(headers.get("location") || "/", base).pathname === "/about", "/about/", `redirects to ${headers.get("location")}, expected /about`);
}

// Unknown addresses are a real 404, not the home page with a 200 (a soft 404).
for (const missing of ["/this-page-does-not-exist", "/python/this-lesson-does-not-exist", "/day-999.html"]) {
  const { status, text } = await get(missing);
  if (check(status === 404, missing, `status ${status}, expected 404`)) check(/Page not found/.test(await text()), missing, "the 404 page is not shown");
}

// Headers on a page, and cache rules for hashed files and images.
{
  const { headers, text } = await get("/");
  checkHeaders("/ headers", headers, rules.get("/*") || {});
  const asset = (await text()).match(/\/assets\/[A-Za-z0-9_.-]+\.js/)?.[0];
  if (check(asset, "/", "the home page does not load a script from /assets/")) {
    const file = await get(asset);
    check(file.status === 200, asset, `status ${file.status}, expected 200`);
    checkHeaders(asset, file.headers, rules.get("/assets/*") || {});
    check(/javascript/.test(file.headers.get("content-type") || ""), asset, `content type is ${file.headers.get("content-type")}`);
  }
  const card = await get("/og/home.jpg");
  check(card.status === 200 && card.headers.get("content-type") === "image/jpeg", "/og/home.jpg", `status ${card.status}, type ${card.headers.get("content-type")}`);
  checkHeaders("/og/home.jpg", card.headers, rules.get("/og/*") || {});
}

// Files crawlers and browsers ask for.
{
  const robots = await get("/robots.txt");
  check(robots.status === 200 && /Sitemap:/i.test(await robots.text()), "/robots.txt", "missing, or has no Sitemap line");
  for (const file of ["/favicon.ico", "/site.webmanifest", "/apple-touch-icon.png"]) {
    const { status } = await get(file);
    check(status === 200, file, `status ${status}, expected 200`);
  }
}

console.log(`${checks} checks, ${problems.length} ${problems.length === 1 ? "problem" : "problems"}.`);
problems.forEach((problem) => console.error(`  - ${problem}`));
process.exit(problems.length ? 1 : 0);
