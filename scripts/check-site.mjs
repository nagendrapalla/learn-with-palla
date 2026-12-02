// After `npm run build`: checks that the addresses that already exist still work, so adding a course
// (or changing shared code) cannot silently break the Software Architecture course.
//   - every address in scripts/architecture-urls.json is a real page in dist/ and listed in sitemap.xml
//   - every old redirect is still in dist/_redirects
//   - the Python course, which is open, is in the sitemap
//   - the size of dist/ against the budget in docs/archive/PLATFORM_PLAN.md section 5: the number of files, and the largest file
// Run with: node scripts/check-site.mjs   (exit code 1 when something is wrong)

import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const manifest = JSON.parse(fs.readFileSync(path.resolve("scripts/architecture-urls.json"), "utf8"));
const problems = [];

const sitemap = fs.existsSync(path.join(dist, "sitemap.xml")) ? fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8") : "";
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));

// The Software Architecture course is hidden (catalogue.json "hidden": true), so its addresses and the
// old /day-NN.html redirects are no longer expected. The list stays in the manifest in case the course comes back.
const HIDDEN = /^\/software-architecture(\/|$)/;
manifest.pages = manifest.pages.filter((page) => !HIDDEN.test(page));
manifest.redirects = manifest.redirects.filter((from) => !/^\/day-\d+/.test(from));
for (const page of manifest.pages) {
  const file = path.join(dist, page === "/" ? "index.html" : `${page.slice(1)}/index.html`);
  if (!fs.existsSync(file)) problems.push(`${page}: page is missing from the build`);
  else if (!/<title>[^<]+<\/title>/.test(fs.readFileSync(file, "utf8"))) problems.push(`${page}: page has no title`);
  if (sitemap && !listed.has(page)) problems.push(`${page}: not in sitemap.xml`);
}

// The host rules reach the build output: dist/_headers is written from hosting/rules.mjs.
const headersFile = fs.existsSync(path.join(dist, "_headers")) ? fs.readFileSync(path.join(dist, "_headers"), "utf8") : "";
if (!headersFile.includes("Content-Security-Policy:")) problems.push("dist/_headers is missing or has no Content-Security-Policy (it is written by scripts/hosting.mjs at the end of the build)");

const redirects = fs.existsSync(path.join(dist, "_redirects")) ? fs.readFileSync(path.join(dist, "_redirects"), "utf8") : "";
for (const from of manifest.redirects) {
  if (!redirects.split("\n").some((line) => line.split(" ")[0] === from)) problems.push(`${from}: redirect is missing from _redirects`);
}

// The Python course is open under /analyst/, so its pages must be listed.
if (sitemap) {
  const python = [...listed].filter((page) => page === "/analyst/python" || page.startsWith("/analyst/python/"));
  if (!listed.has("/analyst/python")) problems.push("/analyst/python: the open Python course is not in sitemap.xml");
  if (python.length < 60) problems.push(`/analyst/python: only ${python.length} Python pages are in sitemap.xml`);
  if (!listed.has("/courses")) problems.push("/courses: the roles courses page is not in sitemap.xml");
  if (!listed.has("/analyst")) problems.push("/analyst: the data analyst role home is not in sitemap.xml");
  if (!listed.has("/analyst/courses")) problems.push("/analyst/courses: the analyst courses page is not in sitemap.xml");
}

// Size budget (Cloudflare's free plan allows 20,000 files per version and 25 MiB per file).
const FILE_WARN = 12000; // start the move to AWS (docs/archive/PLATFORM_PLAN.md, W10)
const FILE_FAIL = 18000;
const BIGGEST_FAIL = 20 * 1024 * 1024;
let fileCount = 0;
let biggest = { size: 0, file: "" };
(function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else {
      fileCount += 1;
      const { size } = fs.statSync(full);
      if (size > biggest.size) biggest = { size, file: path.relative(dist, full) };
    }
  }
})(dist);
console.log(`Build size: ${fileCount} files (warn at ${FILE_WARN}, fail at ${FILE_FAIL}); largest is ${biggest.file}, ${(biggest.size / 1048576).toFixed(1)} MiB.`);
if (fileCount >= FILE_FAIL) problems.push(`dist/ has ${fileCount} files, over the budget of ${FILE_FAIL}. The Cloudflare free plan stops at 20,000. Finish the move to AWS (W10) or cut files.`);
else if (fileCount >= FILE_WARN) console.warn(`Warning: dist/ has ${fileCount} files. At ${FILE_WARN} the plan says to start the move to AWS (docs/archive/PLATFORM_PLAN.md, W10).`);
if (biggest.size >= BIGGEST_FAIL) problems.push(`${biggest.file} is ${(biggest.size / 1048576).toFixed(1)} MiB, over the budget of 20 MiB (the host allows 25 MiB).`);

console.log(`Site check: ${manifest.pages.length} pages and ${manifest.redirects.length} redirects checked, ${problems.length} ${problems.length === 1 ? "problem" : "problems"}.`);
problems.forEach((problem) => console.error(`  - ${problem}`));
process.exit(problems.length ? 1 : 0);
