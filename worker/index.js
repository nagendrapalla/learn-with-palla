// The API behind log-in and progress: Google sign-in checked on the server, a session cookie, and each learner's
// finished lessons kept in D1 so they follow the learner across devices. Everything else is the static site.
// Routes live under /api; the Worker runs first only for those (see wrangler.jsonc "run_worker_first").
//
// Settings (in the dashboard, or .dev.vars locally; see docs/BACKEND.md):
//   GOOGLE_CLIENT_ID  the same Web application client ID the site is built with (VITE_GOOGLE_CLIENT_ID)
//   DEV_LOGIN         "1" in .dev.vars only: lets a script sign in without Google (npm run api:test)

const DAY = 86400;
const SESSION_DAYS = 30;
const COOKIE = "lwp_session";
const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const LESSON = /^[A-Za-z0-9._-]{1,80}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const MAX_SYNC = 6000;
const CHUNK = 50;

const now = () => Math.floor(Date.now() / 1000);
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
const fail = (status, error) => json({ error }, status);

const b64urlBytes = (text) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (ch) => ch.charCodeAt(0));
const b64url = (buf) => btoa(String.fromCharCode(...buf)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const newToken = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
async function sha256(text) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function cookieOf(request, name) {
  for (const part of (request.headers.get("cookie") || "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}
const sessionCookie = (value, maxAge, secure) => `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
async function body(request) {
  if (!(request.headers.get("content-type") || "").includes("application/json")) return null;
  try { return await request.json(); } catch { return null; }
}

// ---------- Google ID token, checked here and not trusted from the browser ----------
let certs = { keys: [], until: 0 };
async function googleKeys() {
  if (certs.keys.length && certs.until > Date.now()) return certs.keys;
  const response = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!response.ok) throw new Error("Could not fetch Google's signing keys.");
  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("cache-control") || "")?.[1]) || 3600;
  certs = { keys: (await response.json()).keys || [], until: Date.now() + maxAge * 1000 };
  return certs.keys;
}
async function verifyGoogle(credential, clientId) {
  const parts = String(credential || "").split(".");
  if (parts.length !== 3) throw new Error("malformed");
  const decode = (part) => JSON.parse(new TextDecoder().decode(b64urlBytes(part)));
  const header = decode(parts[0]);
  const payload = decode(parts[1]);
  if (header.alg !== "RS256") throw new Error("algorithm");
  const jwk = (await googleKeys()).find((key) => key.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlBytes(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  if (!valid) throw new Error("signature");
  if (!["https://accounts.google.com", "accounts.google.com"].includes(payload.iss)) throw new Error("issuer");
  if (!clientId || payload.aud !== clientId) throw new Error("audience");
  if (!(payload.exp > now())) throw new Error("expired");
  if (!payload.email || payload.email_verified !== true) throw new Error("email not verified");
  return { email: String(payload.email).toLowerCase(), name: String(payload.name || payload.email).slice(0, 120), picture: String(payload.picture || "").slice(0, 500) };
}

// ---------- Sessions ----------
async function currentUser(request, env) {
  const token = cookieOf(request, COOKIE);
  if (!token) return null;
  return (await env.DB.prepare("SELECT u.id, u.email, u.name, u.picture FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?").bind(await sha256(token), now()).first()) || null;
}

async function startSession(env, url, profile) {
  const stamp = now();
  await env.DB.prepare("INSERT INTO users (id, email, name, picture, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (email) DO UPDATE SET name = excluded.name, picture = excluded.picture, last_seen_at = excluded.last_seen_at")
    .bind(crypto.randomUUID(), profile.email, profile.name, profile.picture, stamp, stamp).run();
  const user = await env.DB.prepare("SELECT id, email, name, picture FROM users WHERE email = ?").bind(profile.email).first();
  const token = newToken();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(await sha256(token), user.id, stamp + SESSION_DAYS * DAY, stamp).run();
  // Old sessions of this learner that have run out are cleared as they sign in again.
  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND expires_at < ?").bind(user.id, stamp).run();
  return { user, cookie: sessionCookie(token, SESSION_DAYS * DAY, url.protocol === "https:") };
}

async function googleLogin(request, env, url) {
  const data = await body(request);
  let profile;
  try {
    profile = await verifyGoogle(data?.credential, env.GOOGLE_CLIENT_ID);
  } catch {
    return fail(401, "That Google sign-in could not be verified.");
  }
  const { user, cookie } = await startSession(env, url, profile);
  return json({ user: publicUser(user), progress: await progressOf(env, user) }, 200, { "set-cookie": cookie });
}

// Local development only: DEV_LOGIN=1 in .dev.vars lets a script sign in as any email.
async function devLogin(request, env, url) {
  if (env.DEV_LOGIN !== "1") return fail(404, "Not found.");
  const data = await body(request);
  const email = String(data?.email || "").trim().toLowerCase();
  if (!EMAIL.test(email)) return fail(400, "Enter a valid email address.");
  const { user, cookie } = await startSession(env, url, { email, name: String(data?.name || email), picture: "" });
  return json({ user: publicUser(user), progress: await progressOf(env, user) }, 200, { "set-cookie": cookie });
}

async function logout(request, env, url) {
  const token = cookieOf(request, COOKIE);
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0, url.protocol === "https:") });
}

const publicUser = (user) => ({ name: user.name, email: user.email, picture: user.picture });

// ---------- Progress ----------
async function progressOf(env, user) {
  const [done, resume] = await env.DB.batch([
    env.DB.prepare("SELECT course, lesson FROM progress WHERE user_id = ?").bind(user.id),
    env.DB.prepare("SELECT course, lesson, updated_at FROM resume WHERE user_id = ? ORDER BY updated_at DESC").bind(user.id),
  ]);
  const courses = {};
  for (const row of done.results) (courses[row.course] ||= { completed: [], last: null }).completed.push(row.lesson);
  for (const row of resume.results) (courses[row.course] ||= { completed: [], last: null }).last = row.lesson;
  return { courses, lastCourse: resume.results[0]?.course || null };
}

const run = (env, statements) => (statements.length ? env.DB.batch(statements) : Promise.resolve());

async function recordEvent(request, env, user) {
  const data = await body(request);
  if (!data || !SLUG.test(String(data.course)) || !LESSON.test(String(data.lesson))) return fail(400, "That is not a lesson.");
  const stamp = now();
  const statements = [];
  if (data.completed === true) statements.push(env.DB.prepare("INSERT OR IGNORE INTO progress (user_id, course, lesson, completed_at) VALUES (?, ?, ?, ?)").bind(user.id, data.course, data.lesson, stamp));
  else if (data.completed === false) statements.push(env.DB.prepare("DELETE FROM progress WHERE user_id = ? AND course = ? AND lesson = ?").bind(user.id, data.course, data.lesson));
  if (data.visited === true) statements.push(env.DB.prepare("INSERT INTO resume (user_id, course, lesson, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, course) DO UPDATE SET lesson = excluded.lesson, updated_at = excluded.updated_at").bind(user.id, data.course, data.lesson, stamp));
  await run(env, statements);
  return json({ ok: true });
}

// The browser sends what it already has when someone signs in. Finished lessons are only ever added here.
async function syncProgress(request, env, user) {
  const data = await body(request);
  if (!data || typeof data.courses !== "object" || data.courses === null) return fail(400, "Nothing to sync.");
  const stamp = now();
  const statements = [];
  let count = 0;
  for (const [course, slot] of Object.entries(data.courses)) {
    if (!SLUG.test(course) || !slot) continue;
    for (const lesson of Array.isArray(slot.completed) ? slot.completed : []) {
      if (++count > MAX_SYNC) return fail(413, "Too much to sync at once.");
      if (LESSON.test(String(lesson))) statements.push(env.DB.prepare("INSERT OR IGNORE INTO progress (user_id, course, lesson, completed_at) VALUES (?, ?, ?, ?)").bind(user.id, course, String(lesson), stamp));
    }
    // A resume point from this browser is only used where the account has none yet.
    if (slot.last != null && LESSON.test(String(slot.last))) statements.push(env.DB.prepare("INSERT OR IGNORE INTO resume (user_id, course, lesson, updated_at) VALUES (?, ?, ?, ?)").bind(user.id, course, String(slot.last), stamp));
  }
  for (let i = 0; i < statements.length; i += CHUNK) await run(env, statements.slice(i, i + CHUNK));
  return json({ progress: await progressOf(env, user) });
}

// ---------- Routes ----------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    try {
      const route = `${request.method} ${url.pathname}`;
      if (route === "POST /api/auth/google") return await googleLogin(request, env, url);
      if (route === "POST /api/dev-login") return await devLogin(request, env, url);
      if (route === "POST /api/logout") return await logout(request, env, url);
      const user = await currentUser(request, env);
      if (!user) return fail(401, "Log in first.");
      switch (route) {
        case "GET /api/me": return json({ user: publicUser(user), progress: await progressOf(env, user) });
        case "POST /api/progress": return await recordEvent(request, env, user);
        case "POST /api/progress/sync": return await syncProgress(request, env, user);
        default: return fail(404, "Not found.");
      }
    } catch (error) {
      console.error(error);
      return fail(500, "Something went wrong. Please try again.");
    }
  },
};
