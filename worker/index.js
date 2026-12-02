import { handleApi } from "./api.js";
import { redirect } from "./http.js";
import { legacyLocation } from "./legacy.js";

/**
 * Same Worker serves the API and the static site (assets binding).
 * /api/* → Worker code; legacy flat course URLs → /analyst/…; everything else → dist/.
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

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
};
