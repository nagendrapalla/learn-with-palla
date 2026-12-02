// Permanent redirects from addresses used before roles lived under /analyst/.
// Progress is keyed by course slug (python, …), not URL, so learners keep completions after the move.
// Keep COURSE_SLUGS in sync with visible analyst courses in src/data/catalogue.json.

const COURSE_SLUGS = new Set([
  "analytics-foundations",
  "sql-for-data-analysts",
  "python",
  "data-analysis-with-pandas",
  "power-bi-and-storytelling",
  "advanced-analytics",
  "domain-analytics",
  "generative-ai-for-analysts",
  "ai-powered-analytics",
  "ai-agents-for-analysts",
  "analyst-portfolio-and-job-prep",
]);

/**
 * @param {string} pathname
 * @returns {string | null} new path (no origin), or null if this is not a legacy address
 */
export function legacyLocation(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/learning-path") return "/analyst/python";

  const match = path.match(/^\/([^/]+)(\/.*)?$/);
  if (!match) return null;
  const [, slug, rest = ""] = match;
  if (!COURSE_SLUGS.has(slug)) return null;
  return `/analyst/${slug}${rest}`;
}
