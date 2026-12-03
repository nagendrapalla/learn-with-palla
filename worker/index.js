import { getSessionUser, requireSecrets, sanitizeNextPath } from "./auth.js";
import { handleApi } from "./api.js";
import { redirect } from "./http.js";
import { legacyLocation } from "./legacy.js";

/** Landing and non-HTML static files stay public; everything else needs a Google session when auth is configured. */
function isPublicAssetPath(pathname) {
  if (pathname === "/" || pathname === "/index.html") return true;
  if (pathname.startsWith("/assets/")) return true;
  if (pathname.startsWith("/brand/")) return true;
  if (pathname.startsWith("/practice/")) return true;
  if (pathname.startsWith("/og/")) return true;
  if (pathname === "/robots.txt" || pathname === "/sitemap.xml" || pathname === "/favicon.ico") return true;
  if (pathname === "/theme-init.js" || pathname === "/_headers" || pathname === "/_redirects") return true;
  // Bundled files and images: allow by extension, but not HTML pages.
  if (/\.[a-z0-9]+$/i.test(pathname) && !/\.html?$/i.test(pathname)) return true;
  return false;
}

/**
 * Same Worker serves the API and the static site (assets binding).
 * /api/* → Worker code; legacy flat course URLs → /analyst/…; everything else → dist/.
 * When Google auth secrets are set, non-landing pages require a signed-in session.
 */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env, ctx);
      } catch (err) {
        console.error("API error", err);
        return new Response(
          JSON.stringify({
            error: { code: "INTERNAL", message: "Something went wrong." },
          }),
          { status: 500, headers: { "content-type": "application/json; charset=utf-8" } },
        );
      }
    }

    const migrated = legacyLocation(url.pathname);
    if (migrated) {
      return redirect(`${migrated}${url.search}${url.hash}`, 301);
    }

    const authConfigured = !requireSecrets(env);
    if (authConfigured && request.method === "GET" && !isPublicAssetPath(url.pathname)) {
      const user = await getSessionUser(request, env);
      if (!user) {
        const next = sanitizeNextPath(`${url.pathname}${url.search}`);
        const params = new URLSearchParams();
        if (next && next !== "/") params.set("next", next);
        const query = params.toString();
        return redirect(`/api/auth/google${query ? `?${query}` : ""}`, 302);
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
};
