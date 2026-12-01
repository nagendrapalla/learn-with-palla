const jsonHeaders = { "content-type": "application/json; charset=utf-8" };

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...jsonHeaders, ...headers },
  });
}

export function error(status, code, message) {
  return json({ error: { code, message } }, status);
}

export function redirect(location, status = 302, headers = {}) {
  return new Response(null, {
    status,
    headers: { Location: location, ...headers },
  });
}

function originFromUrl(value) {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/**
 * Browser-facing origin for starting OAuth (Vite :5173 locally).
 * Do not use this alone on the Google callback — Referer is accounts.google.com.
 * The auth handler stores the origin in a cookie at start time.
 */
export function publicOrigin(request, env) {
  const xfHost = request.headers.get("X-Forwarded-Host");
  if (xfHost) {
    const host = xfHost.split(",")[0].trim();
    const proto = (request.headers.get("X-Forwarded-Proto") || "http").split(",")[0].trim();
    return `${proto}://${host}`;
  }

  const origin = request.headers.get("Origin");
  if (origin) return origin;

  const referer = request.headers.get("Referer");
  if (referer) {
    const fromReferer = originFromUrl(referer);
    // Ignore Google (and other IdP) referers on the callback path.
    if (fromReferer && !/\.google\.com$/i.test(new URL(fromReferer).hostname) && new URL(fromReferer).hostname !== "google.com") {
      return fromReferer;
    }
  }

  if (env.APP_ORIGIN) return String(env.APP_ORIGIN).replace(/\/$/, "");

  return new URL(request.url).origin;
}

/** Reject cross-site state-changing calls when an Origin header is present. */
export function assertSameOrigin(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin) return null;
  const allowed = new Set([publicOrigin(request, env), new URL(request.url).origin]);
  if (env.APP_ORIGIN) allowed.add(String(env.APP_ORIGIN).replace(/\/$/, ""));
  if (!allowed.has(origin)) {
    return error(403, "FORBIDDEN", "Cross-origin request blocked.");
  }
  return null;
}
