// After `vite build`: writes a static HTML file for every public URL, with its own title,
// description, canonical URL, social tags and structured data, plus sitemap.xml, robots.txt,
// a 404 page and small redirect pages for the old /day-NN.html and /learning-path addresses.
// It works on any static host, because each URL is a real file (dist/<path>/index.html).
//
// Set VITE_SITE_URL (for example https://example.com) so canonical links and the sitemap use
// the real domain.

import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";

const dist = path.resolve("dist");
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const siteUrl = (process.env.VITE_SITE_URL || "").trim().replace(/\/+$/, "");

const server = await createServer({
  mode: "production",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
  logLevel: "error",
});

try {
  const { indexableRoutes, legacyRedirects, duplicateSlugs, utilityRoutes } = await server.ssrLoadModule("/src/lib/seoRoutes.js");
  const { headTags, notFoundSeo } = await server.ssrLoadModule("/src/lib/seo.js");

  const dupes = duplicateSlugs();
  if (dupes.length) throw new Error(`Two lessons share the URL slug: ${dupes.join(", ")}`);

  const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const serialize = ({ tag, attrs, text }) => {
    const attributes = Object.entries(attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join("");
    return tag === "script" ? `<${tag}${attributes} data-seo>${text}</${tag}>` : `<${tag}${attributes} data-seo />`;
  };

  // The built index.html with this page's head tags and a plain-HTML summary.
  const page = (seo, body = "") => {
    const head = headTags(seo).map(serialize).join("\n    ");
    let html = template
      .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(seo.title).replace(/&quot;/g, '"')}</title>`)
      .replace(/\s*<meta[^>]*data-seo[^>]*>/g, "")
      .replace("</head>", `    ${head}\n  </head>`);
    if (body) html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    <noscript>${body}</noscript>`);
    return html;
  };

  const write = (file, text) => {
    const target = path.join(dist, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
  };

  const routes = indexableRoutes();
  routes.forEach(({ path: route, seo, body }) => write(route === "/" ? "index.html" : `${route.slice(1)}/index.html`, page(seo, body)));
  // Real pages that must not be indexed (their noindex is in the HTML, so crawlers see it without JavaScript).
  utilityRoutes().forEach(({ path: route, seo, body }) => write(`${route.slice(1)}/index.html`, page(seo, body)));

  // SEO audit: every indexable page needs its own title and description, within search-result lengths.
  const problems = [];
  const seen = { title: new Map(), description: new Map() };
  routes.forEach(({ path: route, seo }) => {
    if (seo.title.length > 65) problems.push(`${route}: title is ${seo.title.length} characters (aim for 60 or fewer)`);
    if (seo.description.length < 70 || seo.description.length > 160) problems.push(`${route}: description is ${seo.description.length} characters (aim for 70 to 160)`);
    for (const field of ["title", "description"]) {
      if (seen[field].has(seo[field])) problems.push(`${route}: same ${field} as ${seen[field].get(seo[field])}`);
      seen[field].set(seo[field], route);
    }
    if (siteUrl && !fs.existsSync(path.join("public", seo.image))) problems.push(`${route}: social image ${seo.image} is missing (run npm run seo:assets)`);
  });

  // Old addresses: a real page that redirects, with the new address as its canonical link.
  // Bare paths (for example /analyst) must land as <path>/index.html — writing a file named
  // "analyst" fails once nested routes have already created dist/analyst/ as a directory.
  legacyRedirects().forEach(({ from, to }) => {
    const relative = from.slice(1);
    const file = /\.html?$/i.test(relative) ? relative : `${relative.replace(/\/$/, "")}/index.html`;
    const canonical = siteUrl ? `\n    <link rel="canonical" href="${siteUrl}${to}" />` : "";
    write(file, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Redirecting…</title>${canonical}
    <meta http-equiv="refresh" content="0; url=${to}" />
    <script>location.replace(${JSON.stringify(to)} + location.search + location.hash);</script>
  </head>
  <body><p>This page has moved to <a href="${to}">${to}</a>.</p></body>
</html>
`);
  });

  // Cloudflare Pages (and Netlify) read this file: permanent redirects from the old addresses.
  // Unknown addresses are NOT rewritten to index.html on purpose: every real page is its own file and
  // 404.html is served with a 404 status, so search engines do not index "soft 404" pages.
  // Deduplicate: Cloudflare rejects _redirects with two rules for the same path (code 100324).
  const redirectRules = [];
  const seenRedirects = new Set();
  for (const { from, to } of legacyRedirects()) {
    const pathname = from.replace(/\/index\.html$/, "") || "/";
    const lines = pathname.startsWith("/day-")
      ? [`${from.replace(/\/index\.html$/, "")} ${to} 301`, `${pathname.replace(/\.html$/, "")} ${to} 301`]
      : [`${pathname} ${to} 301`, `${pathname}/ ${to} 301`];
    for (const line of lines) {
      const key = line.split(/\s+/)[0];
      if (seenRedirects.has(key)) continue;
      seenRedirects.add(key);
      redirectRules.push(line);
    }
  }
  write("_redirects", `${["# Generated by scripts/prerender.mjs. Do not edit by hand.", ...redirectRules].join("\n")}\n`);

  // The page a static host shows for an unknown address: the app, marked noindex.
  write("404.html", page(notFoundSeo()));

  if (siteUrl) {
    const entry = ({ path: route, seo }) =>
      `  <url>\n    <loc>${siteUrl}${route}</loc>\n    <image:image><image:loc>${siteUrl}${seo.image}</image:loc><image:title>${esc(seo.title)}</image:title></image:image>\n  </url>`;
    write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${routes.map(entry).join("\n")}
</urlset>
`);
  }
  // /search is not blocked: it is marked noindex, which crawlers can only see if they may fetch the page.
  write("robots.txt", `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ""}`);

  console.log(`Prerendered ${routes.length} pages, ${legacyRedirects().length} redirects, 404.html, robots.txt${siteUrl ? ", sitemap.xml" : ""}.`);
  problems.forEach((problem) => console.warn(`SEO: ${problem}`));
  console.log(`SEO audit: ${routes.length} pages checked, ${problems.length} ${problems.length === 1 ? "problem" : "problems"}.`);
  if (!siteUrl) console.warn("VITE_SITE_URL is not set: canonical links, social URLs, structured data and sitemap.xml were skipped.");
} finally {
  await server.close();
}
