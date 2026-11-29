// Exercises the accounts API against a running local Worker (npm run db:local, then wrangler dev with DEV_LOGIN=1 in .dev.vars).
//   node scripts/api-test.mjs [http://127.0.0.1:8787]
const base = process.argv[2] || "http://127.0.0.1:8787";
let problems = 0, checks = 0;
const ok = (cond, label) => { checks += 1; if (!cond) { problems += 1; console.log("FAIL", label); } };
const jar = {};
async function call(who, method, path, data, extra = {}) {
  const headers = { "content-type": "application/json", ...(jar[who] ? { cookie: jar[who] } : {}), ...extra };
  const res = await fetch(base + path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data), redirect: "manual" });
  const set = res.headers.get("set-cookie");
  if (set) jar[who] = set.split(";")[0].endsWith("=") ? "" : set.split(";")[0];
  let out = null; try { out = await res.json(); } catch {}
  return { status: res.status, data: out };
}
async function signIn(who, email) {
  const r = await call(who, "POST", "/api/auth/request", { email });
  const token = new URL(r.data.devLink).searchParams.get("token");
  return { token, res: await call(who, "POST", "/api/auth/verify", { token }) };
}
const stamp = Date.now();
const a = `a${stamp}@example.test`, b = `b${stamp}@example.test`;

ok((await call("anon", "GET", "/api/me")).data.user === null, "anonymous /api/me has no user");
ok((await call("anon", "POST", "/api/progress", { course: "python", lesson: "x", completed: true })).status === 401, "progress needs sign-in");
ok((await call("anon", "POST", "/api/auth/request", { email: "nope" })).status === 400, "bad email rejected");
ok((await call("anon", "POST", "/api/auth/verify", { token: "x".repeat(30) })).status === 400, "unknown token rejected");
ok((await call("anon", "POST", "/api/auth/request", { email: a }, { origin: "https://evil.example" })).status === 403, "cross-origin post rejected");

const first = await signIn("a", a);
ok(first.res.status === 200 && jar.a, "sign in sets a session");
ok((await call("a", "POST", "/api/auth/verify", { token: first.token })).status === 400, "a link works only once");
const me = await call("a", "GET", "/api/me");
ok(me.data.user?.email === a && me.data.user.admin === false, "me returns the user, not admin");

const sync = await call("a", "POST", "/api/progress/sync", { courses: { "software-architecture": { completed: ["1", "2", "3"], last: "3" }, "../bad": { completed: ["1"] } }, lastCourse: "software-architecture" });
ok(sync.data.progress.courses["software-architecture"].completed.length === 3, "sync stores finished lessons");
ok(!sync.data.progress.courses["../bad"], "sync ignores a bad course name");
ok((await call("a", "POST", "/api/progress/sync", { courses: { "software-architecture": { completed: ["3", "4"] } } })).data.progress.courses["software-architecture"].completed.length === 4, "sync only adds");

await call("a", "POST", "/api/progress", { course: "python", lesson: "m01-what-is-python", completed: true, visited: true });
const snap = (await call("a", "GET", "/api/me")).data;
ok(snap.progress.courses.python.completed.includes("m01-what-is-python") && snap.progress.courses.python.last === "m01-what-is-python", "an event records completion and the resume point");
ok(snap.progress.lastCourse === "python", "last course follows the latest visit");
ok(snap.streak.current === 1 && snap.streak.longest >= 1, "finishing a lesson starts a streak");
await call("a", "POST", "/api/progress", { course: "python", lesson: "m01-what-is-python", completed: false });
ok(!(await call("a", "GET", "/api/me")).data.progress.courses.python?.completed.includes("m01-what-is-python"), "a lesson can be unmarked");

await call("a", "POST", "/api/enrol", { path: "java-backend" });
await call("a", "POST", "/api/enrol", { path: "java-backend" });
ok((await call("a", "GET", "/api/me")).data.enrolments.length === 1, "enrolling twice keeps one row");
await call("a", "POST", "/api/unenrol", { path: "java-backend" });
ok((await call("a", "GET", "/api/me")).data.enrolments.length === 0, "unenrol removes it");

ok((await call("a", "POST", "/api/certificates", { course: "software-architecture" })).status === 400, "certificate needs a name");
await call("a", "POST", "/api/profile", { name: "  Test   Learner " });
const early = await call("a", "POST", "/api/certificates", { course: "software-architecture" });
ok(early.status === 409, "certificate refused while lessons remain");
const all = Array.from({ length: 38 }, (_, i) => String(i + 1));
await call("a", "POST", "/api/progress/sync", { courses: { "software-architecture": { completed: all } } });
const cert = await call("a", "POST", "/api/certificates", { course: "software-architecture" });
ok(cert.status === 200 && cert.data.id, "certificate issued once every lesson is finished");
ok((await call("a", "POST", "/api/certificates", { course: "software-architecture" })).data.id === cert.data.id, "asking again returns the same certificate");
const verify = await call("anon", "GET", `/api/certificates/${cert.data.id}`);
ok(verify.data.name === "Test Learner" && verify.data.course === "software-architecture", "anyone can verify a certificate");
ok((await call("anon", "GET", "/api/certificates/nothing-here")).status === 404, "unknown certificate is 404");
ok((await call("a", "GET", "/api/admin/stats")).status === 403, "a normal user cannot read admin stats");

await signIn("b", b);
const other = (await call("b", "GET", "/api/me")).data;
ok(Object.keys(other.progress.courses).length === 0, "another person sees none of that progress");

await call("a", "POST", "/api/auth/logout", {});
ok((await call("a", "GET", "/api/me")).data.user === null, "logout ends the session");
for (let i = 0; i < 5; i++) await call("anon", "POST", "/api/auth/request", { email: `limit${stamp}@example.test` });
ok((await call("anon", "POST", "/api/auth/request", { email: `limit${stamp}@example.test` })).status === 429, "sign-in links are rate limited");

await signIn("a2", a);
ok((await call("a2", "POST", "/api/account/delete", {})).status === 200, "an account can be deleted");
ok((await call("a2", "GET", "/api/me")).data.user === null, "deleted account has no session");
ok((await call("anon", "GET", `/api/certificates/${cert.data.id}`)).status === 404, "deleting the account removes its certificate");
console.log(`${checks} checks, ${problems} problems.`);
process.exit(problems ? 1 : 0);
