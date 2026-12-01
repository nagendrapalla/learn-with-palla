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

function isLoopbackOrigin(origin) {
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

/**
 * Browser-facing origin for starting OAuth (Vite :5173 locally).
 * Do not use this alone on the Google callback — Referer is accounts.google.com.
 * The auth handler stores the origin in a cookie at start time.
 *
 * Locally, prefer APP_ORIGIN when the request is on loopback so `localhost` and
 * `127.0.0.1` do not mint different Google redirect_uri values (and split cookies).
 */
export function publicOrigin(request, env) {
  let origin = null;

  const xfHost = request.headers.get("X-Forwarded-Host");
  if (xfHost) {
    const host = xfHost.split(",")[0].trim();
    const proto = (request.headers.get("X-Forwarded-Proto") || "http").split(",")[0].trim();
    origin = `${proto}://${host}`;
  }

  if (!origin) {
    const headerOrigin = request.headers.get("Origin");
    if (headerOrigin) origin = headerOrigin;
  }

  if (!origin) {
    const referer = request.headers.get("Referer");
    if (referer) {
      const fromReferer = originFromUrl(referer);
      // Ignore Google (and other IdP) referers on the callback path.
      if (
        fromReferer &&
        !/\.google\.com$/i.test(new URL(fromReferer).hostname) &&
        new URL(fromReferer).hostname !== "google.com"
      ) {
        origin = fromReferer;
      }
    }
  }

  const preferred = env.APP_ORIGIN ? String(env.APP_ORIGIN).replace(/\/$/, "") : null;
  if (preferred && (!origin || (isLoopbackOrigin(origin) && isLoopbackOrigin(preferred)))) {
    return preferred;
  }

  return origin || new URL(request.url).origin;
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
