import { publicOrigin, error, redirect } from "./http.js";

const SESSION_COOKIE = "lwp_session";
const SESSION_DAYS = 30;
const STATE_COOKIE = "lwp_oauth_state";
const ORIGIN_COOKIE = "lwp_oauth_origin";
const NEXT_COOKIE = "lwp_oauth_next";

/** Same-origin relative path only (blocks //evil and /api loops). */
export function sanitizeNextPath(value) {
  if (!value || typeof value !== "string") return "/";
  let next = value.trim();
  try {
    next = decodeURIComponent(next);
  } catch {
    return "/";
  }
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  if (next.startsWith("/api")) return "/";
  if (next.length > 512) next = next.slice(0, 512);
  return next || "/";
}

function b64url(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export async function randomId(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return b64url(buf);
}

function cookie(name, value, { maxAge, httpOnly = true, path = "/", secure = true } = {}) {
  const parts = [`${name}=${encodeURIComponent(value)}`, `Path=${path}`, "SameSite=Lax"];
  if (secure) parts.push("Secure");
  if (httpOnly) parts.push("HttpOnly");
  if (maxAge != null) parts.push(`Max-Age=${maxAge}`);
  return parts.join("; ");
}

function clearCookie(name, secure = true) {
  return cookie(name, "", { maxAge: 0, secure });
}

function requestSecure(request) {
  // Behind Vite, the Worker sees http://8787 even when the browser used http://5173.
  // Prefer forwarded proto; never mark Secure on plain local HTTP or cookies are dropped.
  const xfProto = (request.headers.get("X-Forwarded-Proto") || "").split(",")[0].trim();
  if (xfProto) return xfProto === "https";
  return new URL(request.url).protocol === "https:";
}

function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i) === name) {
      try {
        return decodeURIComponent(part.slice(i + 1));
      } catch {
        return part.slice(i + 1);
      }
    }
  }
  return null;
}

export function requireSecrets(env) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.SESSION_SECRET) {
    return error(
      503,
      "AUTH_NOT_CONFIGURED",
      "Google login is not configured on this server yet.",
    );
  }
  return null;
}

function appendCookies(headers, ...cookieValues) {
  for (const value of cookieValues) headers.append("Set-Cookie", value);
}

export async function startGoogleAuth(request, env) {
  const blocked = requireSecrets(env);
  if (blocked) return blocked;

  const state = await randomId(24);
  // Capture the browser origin now (Vite :5173). Callback Referer is Google, so we cannot
  // recompute this later — store it in a short-lived cookie.
  const origin = publicOrigin(request, env);
  const next = sanitizeNextPath(new URL(request.url).searchParams.get("next"));
  const redirectUri = `${origin}/api/auth/callback`;
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });

  const secure = requestSecure(request);
  const headers = new Headers({
    Location: `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
  });
  appendCookies(
    headers,
    cookie(STATE_COOKIE, state, { maxAge: 600, secure }),
    cookie(ORIGIN_COOKIE, origin, { maxAge: 600, secure }),
    cookie(NEXT_COOKIE, next, { maxAge: 600, secure }),
  );
  return new Response(null, { status: 302, headers });
}

async function exchangeCode(env, code, redirectUri) {
  const body = new URLSearchParams({
    code,
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!tokenRes.ok) {
    const text = await tokenRes.text();
    console.error("Google token exchange failed", tokenRes.status, text);
    return null;
  }
  return tokenRes.json();
}

async function fetchGoogleProfile(accessToken) {
  const res = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return null;
  return res.json();
}

function finishAuthRedirect(origin, query, secure, extraCookies = [], nextPath = "/") {
  const path = sanitizeNextPath(nextPath);
  const target = new URL(path, `${origin}/`);
  for (const part of String(query || "").split("&")) {
    if (!part) continue;
    const i = part.indexOf("=");
    if (i < 0) target.searchParams.set(part, "");
    else target.searchParams.set(part.slice(0, i), part.slice(i + 1));
  }
  const headers = new Headers({ Location: target.toString() });
  appendCookies(
    headers,
    clearCookie(STATE_COOKIE, secure),
    clearCookie(ORIGIN_COOKIE, secure),
    clearCookie(NEXT_COOKIE, secure),
    ...extraCookies,
  );
  return new Response(null, { status: 302, headers });
}

export async function handleGoogleCallback(request, env) {
  const blocked = requireSecrets(env);
  if (blocked) return blocked;

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expected = readCookie(request, STATE_COOKIE);
  const origin = readCookie(request, ORIGIN_COOKIE) || publicOrigin(request, env);
  const next = sanitizeNextPath(readCookie(request, NEXT_COOKIE) || "/");
  const secure = requestSecure(request);
  const redirectUri = `${origin}/api/auth/callback`;

  if (!code || !state || !expected || state !== expected) {
    return finishAuthRedirect(origin, "auth=error", secure, [], next);
  }

  const tokens = await exchangeCode(env, code, redirectUri);
  if (!tokens?.access_token) {
    return finishAuthRedirect(origin, "auth=error", secure, [], next);
  }

  const profile = await fetchGoogleProfile(tokens.access_token);
  const googleSub = profile?.sub;
  const email = profile?.email;
  if (!googleSub || !email) {
    return finishAuthRedirect(origin, "auth=error", secure, [], next);
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO users (google_sub, email, name, picture, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(google_sub) DO UPDATE SET
       email = excluded.email,
       name = excluded.name,
       picture = excluded.picture,
       updated_at = excluded.updated_at`,
  )
    .bind(googleSub, email, profile.name || null, profile.picture || null, now, now)
    .run();

  const sessionId = await randomId(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  await env.DB.prepare(
    `INSERT INTO sessions (id, google_sub, expires_at, created_at) VALUES (?, ?, ?, ?)`,
  )
    .bind(sessionId, googleSub, expires, now)
    .run();

  return finishAuthRedirect(origin, "auth=ok", secure, [
    cookie(SESSION_COOKIE, sessionId, { maxAge: SESSION_DAYS * 86400, secure }),
  ], next);
}

export async function getSessionUser(request, env) {
  const sessionId = readCookie(request, SESSION_COOKIE);
  if (!sessionId || !env.DB) return null;

  const row = await env.DB.prepare(
    `SELECT u.google_sub, u.email, u.name, u.picture, s.expires_at
     FROM sessions s
     JOIN users u ON u.google_sub = s.google_sub
     WHERE s.id = ?`,
  )
    .bind(sessionId)
    .first();

  if (!row) return null;
  if (Date.parse(row.expires_at) < Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(sessionId).run();
    return null;
  }

  return {
    googleSub: row.google_sub,
    email: row.email,
    name: row.name,
    picture: row.picture,
    sessionId,
  };
}

export async function logout(request, env) {
  const sessionId = readCookie(request, SESSION_COOKIE);
  if (sessionId && env.DB) {
    await env.DB.prepare("DELETE FROM sessions WHERE id = ?").bind(sessionId).run();
  }
  const secure = requestSecure(request);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "Set-Cookie": clearCookie(SESSION_COOKIE, secure),
    },
  });
}

export function publicUser(user) {
  if (!user) return null;
  return {
    googleSub: user.googleSub,
    email: user.email,
    name: user.name,
    picture: user.picture,
  };
}
