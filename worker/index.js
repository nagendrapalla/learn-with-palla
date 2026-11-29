// The API behind accounts: sign-in by email link, progress that follows the learner across devices,
// role enrolment, streaks, certificates, and an admin summary. Everything else is the static site.
// Routes live under /api; the Worker runs first only for those (see wrangler.jsonc "run_worker_first").
import lessons from "./course-lessons.json";

const DAY = 86400;
const SESSION_DAYS = 30;
const LINK_MINUTES = 15;
const LINKS_PER_HOUR = 5;
const COOKIE = "lwp_session";
const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;
const LESSON = /^[A-Za-z0-9._-]{1,80}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const MAX_SYNC = 6000;

const now = () => Math.floor(Date.now() / 1000);
const dayOf = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
const fail = (status, error) => json({ error }, status);

const bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const b64url = (buf) => btoa(String.fromCharCode(...buf)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const newToken = () => b64url(bytes(32));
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

// ---------- Sessions ----------
async function currentUser(request, env) {
  const token = cookieOf(request, COOKIE);
  if (!token) return null;
  const row = await env.DB.prepare("SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?").bind(await sha256(token), now()).first();
  return row || null;
}
const isAdmin = (user, env) => Boolean(user && (env.ADMIN_EMAILS || "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean).includes(user.email));

// ---------- Email ----------
async function sendLink(env, email, link) {
  if (!env.RESEND_API_KEY) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: env.MAIL_FROM || "Learn With Palla <login@learnwithpalla.in>",
      to: [email],
      subject: "Your sign-in link for Learn With Palla",
      text: `Open this link to sign in. It works once and expires in ${LINK_MINUTES} minutes.\n\n${link}\n\nIf you did not ask for it, ignore this email.`,
    }),
  });
  return response.ok;
}

// ---------- Auth ----------
async function requestLink(request, env, url) {
  const data = await body(request);
  const email = String(data?.email || "").trim().toLowerCase();
  if (!EMAIL.test(email)) return fail(400, "Enter a valid email address.");
  const since = now() - 3600;
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_tokens WHERE email = ? AND created_at > ?").bind(email, since).first();
  if (recent.n >= LINKS_PER_HOUR) return fail(429, "Too many sign-in links requested. Try again in an hour.");
  const token = newToken();
  await env.DB.prepare("INSERT INTO login_tokens (token_hash, email, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(await sha256(token), email, now() + LINK_MINUTES * 60, now()).run();
  const link = `${url.origin}/sign-in?token=${token}`;
  const sent = await sendLink(env, email, link);
  // Local development only: with DEV_LOGIN set and no email service, hand the link back so you can sign in.
  if (!sent && env.DEV_LOGIN === "1") return json({ ok: true, devLink: link });
  if (!sent) return fail(503, "Sign-in email is not set up yet.");
  return json({ ok: true });
}

async function verifyLink(request, env, url) {
  const data = await body(request);
  const token = String(data?.token || "");
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(token)) return fail(400, "That link is not valid.");
  const hash = await sha256(token);
  // Delete first: a link works once, and only one request can win the race.
  const row = await env.DB.prepare("DELETE FROM login_tokens WHERE token_hash = ? AND expires_at > ? RETURNING email").bind(hash, now()).first();
  if (!row) return fail(400, "That link has expired or was already used. Ask for a new one.");
  let user = await env.DB.prepare("SELECT id, email, name FROM users WHERE email = ?").bind(row.email).first();
  if (!user) {
    user = { id: crypto.randomUUID(), email: row.email, name: "" };
    await env.DB.prepare("INSERT INTO users (id, email, name, created_at, last_seen_at) VALUES (?, ?, '', ?, ?)").bind(user.id, user.email, now(), now()).run();
  }
  await env.DB.prepare("UPDATE users SET last_seen_at = ? WHERE id = ?").bind(now(), user.id).run();
  const session = newToken();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)").bind(await sha256(session), user.id, now() + SESSION_DAYS * DAY, now()).run();
  return json({ ok: true }, 200, { "set-cookie": sessionCookie(session, SESSION_DAYS * DAY, url.protocol === "https:") });
}

async function logout(request, env, url) {
  const token = cookieOf(request, COOKIE);
  if (token) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0, url.protocol === "https:") });
}

// ---------- Learner data ----------
async function snapshot(env, user) {
  const [done, resume, enrol, days, certs] = await env.DB.batch([
    env.DB.prepare("SELECT course, lesson FROM progress WHERE user_id = ?").bind(user.id),
    env.DB.prepare("SELECT course, lesson, updated_at FROM resume WHERE user_id = ? ORDER BY updated_at DESC").bind(user.id),
    env.DB.prepare("SELECT path_id, enrolled_at FROM enrolments WHERE user_id = ?").bind(user.id),
    env.DB.prepare("SELECT day, lessons FROM activity WHERE user_id = ? ORDER BY day DESC LIMIT 400").bind(user.id),
    env.DB.prepare("SELECT id, course, issued_at FROM certificates WHERE user_id = ? ORDER BY issued_at DESC").bind(user.id),
  ]);
  const courses = {};
  for (const row of done.results) (courses[row.course] ||= { completed: [], last: null }).completed.push(row.lesson);
  for (const row of resume.results) (courses[row.course] ||= { completed: [], last: null }).last = row.lesson;
  return {
    progress: { courses, lastCourse: resume.results[0]?.course || null },
    enrolments: enrol.results.map((r) => r.path_id),
    streak: streakOf(days.results),
    certificates: certs.results.map((r) => ({ id: r.id, course: r.course, issuedAt: r.issued_at })),
  };
}

// A streak counts consecutive days with at least one lesson finished. It stays alive through today.
function streakOf(rows) {
  const set = new Set(rows.map((r) => r.day));
  const today = dayOf(now());
  const yesterday = dayOf(now() - DAY);
  let cursor = set.has(today) ? now() : set.has(yesterday) ? now() - DAY : null;
  let current = 0;
  while (cursor !== null && set.has(dayOf(cursor))) { current += 1; cursor -= DAY; }
  const sorted = [...set].sort();
  let longest = 0, run = 0, prev = null;
  for (const day of sorted) {
    run = prev && Date.parse(day) - Date.parse(prev) === DAY * 1000 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = day;
  }
  return { current, longest, total: set.size, recent: rows.slice(0, 30).map((r) => r.day) };
}

const validCourse = (slug) => typeof slug === "string" && SLUG.test(slug);
const validLesson = (id) => typeof id === "string" && LESSON.test(id);

async function bump(env, user) {
  await env.DB.prepare("INSERT INTO activity (user_id, day, lessons) VALUES (?, ?, 1) ON CONFLICT (user_id, day) DO UPDATE SET lessons = lessons + 1").bind(user.id, dayOf(now())).run();
}

// Merge what this browser has (finished lessons are only ever added, never removed) into the account.
async function syncProgress(request, env, user) {
  const data = await body(request);
  if (!data || typeof data.courses !== "object" || data.courses === null) return fail(400, "Bad request.");
  const statements = [];
  let added = 0;
  for (const [course, slot] of Object.entries(data.courses)) {
    if (!validCourse(course)) continue;
    for (const lesson of (Array.isArray(slot?.completed) ? slot.completed : []).slice(0, MAX_SYNC)) {
      if (!validLesson(String(lesson))) continue;
      added += 1;
      statements.push(env.DB.prepare("INSERT OR IGNORE INTO progress (user_id, course, lesson, completed_at) VALUES (?, ?, ?, ?)").bind(user.id, course, String(lesson), now()));
    }
    if (slot?.last != null && validLesson(String(slot.last))) {
      statements.push(env.DB.prepare("INSERT INTO resume (user_id, course, lesson, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, course) DO NOTHING").bind(user.id, course, String(slot.last), now() - 1));
    }
  }
  if (added > MAX_SYNC) return fail(413, "Too much data.");
  for (let i = 0; i < statements.length; i += 90) await env.DB.batch(statements.slice(i, i + 90));
  return json(await snapshot(env, user));
}

async function progressEvent(request, env, user) {
  const data = await body(request);
  if (!data || !validCourse(data.course) || !validLesson(String(data.lesson ?? ""))) return fail(400, "Bad request.");
  const lesson = String(data.lesson);
  if (data.completed === true) {
    const result = await env.DB.prepare("INSERT OR IGNORE INTO progress (user_id, course, lesson, completed_at) VALUES (?, ?, ?, ?)").bind(user.id, data.course, lesson, now()).run();
    if (result.meta.changes) await bump(env, user);
  } else if (data.completed === false) {
    await env.DB.prepare("DELETE FROM progress WHERE user_id = ? AND course = ? AND lesson = ?").bind(user.id, data.course, lesson).run();
  }
  if (data.visited === true) {
    await env.DB.prepare("INSERT INTO resume (user_id, course, lesson, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, course) DO UPDATE SET lesson = excluded.lesson, updated_at = excluded.updated_at").bind(user.id, data.course, lesson, now()).run();
  }
  return json({ ok: true });
}

async function profile(request, env, user) {
  const data = await body(request);
  const name = String(data?.name ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  await env.DB.prepare("UPDATE users SET name = ? WHERE id = ?").bind(name, user.id).run();
  return json({ ok: true, name });
}

async function enrol(request, env, user, remove) {
  const data = await body(request);
  if (!validCourse(data?.path)) return fail(400, "Bad request.");
  if (remove) await env.DB.prepare("DELETE FROM enrolments WHERE user_id = ? AND path_id = ?").bind(user.id, data.path).run();
  else await env.DB.prepare("INSERT OR IGNORE INTO enrolments (user_id, path_id, enrolled_at) VALUES (?, ?, ?)").bind(user.id, data.path, now()).run();
  return json({ ok: true });
}

// A certificate is issued only when the server sees every lesson of an open course finished.
async function issueCertificate(request, env, user) {
  const data = await body(request);
  const all = lessons[data?.course];
  if (!all) return fail(400, "This course does not issue certificates yet.");
  const name = (user.name || "").trim();
  if (!name) return fail(400, "Add your name to your profile first. It is printed on the certificate.");
  const done = await env.DB.prepare("SELECT lesson FROM progress WHERE user_id = ? AND course = ?").bind(user.id, data.course).all();
  const have = new Set(done.results.map((r) => r.lesson));
  const missing = all.filter((id) => !have.has(id)).length;
  if (missing) return fail(409, `${missing} lesson${missing === 1 ? " is" : "s are"} still to finish.`);
  const existing = await env.DB.prepare("SELECT id FROM certificates WHERE user_id = ? AND course = ?").bind(user.id, data.course).first();
  if (existing) return json({ id: existing.id });
  const id = b64url(bytes(9));
  await env.DB.prepare("INSERT INTO certificates (id, user_id, course, name, issued_at) VALUES (?, ?, ?, ?, ?)").bind(id, user.id, data.course, name, now()).run();
  return json({ id });
}

async function certificate(env, id) {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(id)) return fail(404, "Not found.");
  const row = await env.DB.prepare("SELECT name, course, issued_at FROM certificates WHERE id = ?").bind(id).first();
  return row ? json({ name: row.name, course: row.course, issuedAt: row.issued_at }) : fail(404, "Not found.");
}

async function deleteAccount(env, user, url) {
  await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(user.id).run();
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0, url.protocol === "https:") });
}

// ---------- Admin ----------
async function adminStats(env) {
  const t = now();
  const [totals, signups, active, byCourse, byPath, certs] = await env.DB.batch([
    env.DB.prepare("SELECT (SELECT COUNT(*) FROM users) AS users, (SELECT COUNT(*) FROM progress) AS completions, (SELECT COUNT(*) FROM certificates) AS certificates, (SELECT COUNT(*) FROM enrolments) AS enrolments"),
    env.DB.prepare("SELECT strftime('%Y-%m-%d', created_at, 'unixepoch') AS day, COUNT(*) AS n FROM users WHERE created_at > ? GROUP BY day ORDER BY day").bind(t - 30 * DAY),
    env.DB.prepare("SELECT (SELECT COUNT(*) FROM users WHERE last_seen_at > ?) AS d7, (SELECT COUNT(*) FROM users WHERE last_seen_at > ?) AS d30, (SELECT COUNT(DISTINCT user_id) FROM activity WHERE day >= ?) AS learners7").bind(t - 7 * DAY, t - 30 * DAY, dayOf(t - 7 * DAY)),
    env.DB.prepare("SELECT course, COUNT(DISTINCT user_id) AS learners, COUNT(*) AS completions FROM progress GROUP BY course ORDER BY completions DESC LIMIT 50"),
    env.DB.prepare("SELECT path_id, COUNT(*) AS learners FROM enrolments GROUP BY path_id ORDER BY learners DESC"),
    env.DB.prepare("SELECT course, COUNT(*) AS n FROM certificates GROUP BY course ORDER BY n DESC"),
  ]);
  // Where learners stop: for each open course, how many finished each lesson, in lesson order.
  const funnel = {};
  for (const [course, ids] of Object.entries(lessons)) {
    const rows = await env.DB.prepare("SELECT lesson, COUNT(*) AS n FROM progress WHERE course = ? GROUP BY lesson").bind(course).all();
    const count = new Map(rows.results.map((r) => [r.lesson, r.n]));
    funnel[course] = ids.map((id) => count.get(id) || 0);
  }
  return json({ totals: totals.results[0], signups: signups.results, active: active.results[0], byCourse: byCourse.results, byPath: byPath.results, certificates: certs.results, funnel });
}

// ---------- Router ----------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (!env.DB) return fail(503, "Accounts are not set up yet.");
    const route = `${request.method} ${url.pathname}`;
    try {
      if (request.method !== "GET" && request.method !== "HEAD") {
        // Only this site may send changes. SameSite=Lax cookies plus this check close cross-site posts.
        const origin = request.headers.get("origin");
        if (origin && origin !== url.origin) return fail(403, "Forbidden.");
      }
      if (route === "POST /api/auth/request") return await requestLink(request, env, url);
      if (route === "POST /api/auth/verify") return await verifyLink(request, env, url);
      if (route === "POST /api/auth/logout") return await logout(request, env, url);
      const cert = url.pathname.match(/^\/api\/certificates\/([^/]+)$/);
      if (cert && request.method === "GET") return await certificate(env, cert[1]);

      const user = await currentUser(request, env);
      if (route === "GET /api/me") return user ? json({ user: { email: user.email, name: user.name, admin: isAdmin(user, env) }, ...(await snapshot(env, user)) }) : json({ user: null });
      if (!user) return fail(401, "Sign in first.");
      switch (route) {
        case "POST /api/progress/sync": return await syncProgress(request, env, user);
        case "POST /api/progress": return await progressEvent(request, env, user);
        case "POST /api/profile": return await profile(request, env, user);
        case "POST /api/enrol": return await enrol(request, env, user, false);
        case "POST /api/unenrol": return await enrol(request, env, user, true);
        case "POST /api/certificates": return await issueCertificate(request, env, user);
        case "POST /api/account/delete": return await deleteAccount(env, user, url);
        case "GET /api/admin/stats": return isAdmin(user, env) ? await adminStats(env) : fail(403, "Forbidden.");
        default: return fail(404, "Not found.");
      }
    } catch (error) {
      console.error(error);
      return fail(500, "Something went wrong.");
    }
  },
};
