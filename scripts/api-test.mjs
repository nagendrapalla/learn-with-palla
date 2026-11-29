// Exercises the API against a running local Worker (npm run db:local, then npm run api with DEV_LOGIN=1 in .dev.vars).
//   node scripts/api-test.mjs [http://127.0.0.1:8787]
const base = process.argv[2] || "http://127.0.0.1:8787";
let problems = 0, checks = 0;
const ok = (cond, label) => { checks += 1; if (!cond) { problems += 1; console.log("FAIL", label); } };

const jars = {};
async function call(who, method, path, data) {
  const headers = { "content-type": "application/json" };
  if (jars[who]) headers.cookie = jars[who];
  const response = await fetch(base + path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data) });
  const cookie = response.headers.get("set-cookie");
  if (cookie) jars[who] = cookie.split(";")[0];
  let out = null;
  try { out = await response.json(); } catch { /* not JSON */ }
  return { status: response.status, data: out };
}

ok((await call("anon", "GET", "/api/me")).status === 401, "me needs log-in");
ok((await call("anon", "POST", "/api/progress", { course: "python", lesson: "x", completed: true })).status === 401, "progress needs log-in");
ok((await call("anon", "POST", "/api/auth/google", { credential: "not.a.token" })).status === 401, "a forged Google token is refused");
ok((await call("anon", "POST", "/api/auth/google", {})).status === 401, "a missing Google token is refused");
ok((await call("anon", "POST", "/api/dev-login", { email: "bad" })).status === 400, "dev log-in checks the email");

const login = await call("a", "POST", "/api/dev-login", { email: "Test@Example.com", name: "Test Learner" });
ok(login.status === 200 && login.data.user.email === "test@example.com", "dev log-in works and lowercases the email");
const me = await call("a", "GET", "/api/me");
ok(me.status === 200 && me.data.user.name === "Test Learner", "me returns the learner");

await call("a", "POST", "/api/progress", { course: "python", lesson: "m01-what-is-python", completed: true, visited: true });
const snap = (await call("a", "GET", "/api/me")).data;
ok(snap.progress.courses.python.completed.includes("m01-what-is-python") && snap.progress.courses.python.last === "m01-what-is-python", "an event records completion and the resume point");
ok(snap.progress.lastCourse === "python", "last course follows the latest visit");
await call("a", "POST", "/api/progress", { course: "python", lesson: "m01-what-is-python", completed: false });
ok(!(await call("a", "GET", "/api/me")).data.progress.courses.python?.completed.includes("m01-what-is-python"), "a lesson can be unmarked");
ok((await call("a", "POST", "/api/progress", { course: "../bad", lesson: "x", completed: true })).status === 400, "a bad course is refused");

const sync = await call("a", "POST", "/api/progress/sync", { courses: { python: { completed: ["l1", "l2", "l3"], last: "l3" }, "../bad": { completed: ["x"] } } });
ok(sync.data.progress.courses.python.completed.length === 3 && !sync.data.progress.courses["../bad"], "sync stores finished lessons and skips bad courses");
ok((await call("a", "POST", "/api/progress/sync", { courses: { python: { completed: ["l3", "l4"] } } })).data.progress.courses.python.completed.length === 4, "sync only adds");

await call("b", "POST", "/api/dev-login", { email: "other@example.com" });
ok(Object.keys((await call("b", "GET", "/api/me")).data.progress.courses).length === 0, "another learner starts empty");

await call("a", "POST", "/api/logout");
ok((await call("a", "GET", "/api/me")).status === 401, "log-out ends the session");

console.log(`${checks} checks, ${problems} problems.`);
process.exit(problems ? 1 : 0);
