// After `npm run build`: checks that the addresses that already exist still work, so adding a course
// (or changing shared code) cannot silently break the Software Architecture course.
//   - every address in scripts/architecture-urls.json is a real page in dist/ and listed in sitemap.xml
//   - every old redirect is still in dist/_redirects
//   - the Python course, which is open, is in the sitemap
// Run with: node scripts/check-site.mjs   (exit code 1 when something is wrong)

import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const manifest = JSON.parse(fs.readFileSync(path.resolve("scripts/architecture-urls.json"), "utf8"));
const problems = [];

const sitemap = fs.existsSync(path.join(dist, "sitemap.xml")) ? fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8") : "";
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));

for (const page of manifest.pages) {
  const file = path.join(dist, page === "/" ? "index.html" : `${page.slice(1)}/index.html`);
  if (!fs.existsSync(file)) problems.push(`${page}: page is missing from the build`);
  else if (!/<title>[^<]+<\/title>/.test(fs.readFileSync(file, "utf8"))) problems.push(`${page}: page has no title`);
  if (sitemap && !listed.has(page)) problems.push(`${page}: not in sitemap.xml`);
}

const redirects = fs.existsSync(path.join(dist, "_redirects")) ? fs.readFileSync(path.join(dist, "_redirects"), "utf8") : "";
for (const from of manifest.redirects) {
  if (!redirects.split("\n").some((line) => line.split(" ")[0] === from)) problems.push(`${from}: redirect is missing from _redirects`);
}

// The Python course is open, so its pages must be listed.
if (sitemap) {
  const python = [...listed].filter((page) => page === "/python" || page.startsWith("/python/"));
  if (!listed.has("/python")) problems.push("/python: the open Python course is not in sitemap.xml");
  if (python.length < 200) problems.push(`/python: only ${python.length} Python pages are in sitemap.xml`);
}

console.log(`Site check: ${manifest.pages.length} pages and ${manifest.redirects.length} redirects checked, ${problems.length} ${problems.length === 1 ? "problem" : "problems"}.`);
problems.forEach((problem) => console.error(`  - ${problem}`));
process.exit(problems.length ? 1 : 0);
