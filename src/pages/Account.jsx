import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { CourseArt } from "../components/CourseArt.jsx";
import { ProgressBar } from "../components/Course.jsx";
import { api, deleteAccount, enrol, issueCertificate, requestLink, saveName, signOut, useAccount, verifyLink } from "../lib/account.js";
import { LIVE_COURSES, PATHS, getCourseMeta } from "../lib/curriculum.js";
import { useProgress } from "../lib/progress.js";
import { useSeo } from "../lib/useSeo.js";

const seo = (title, path) => ({ title: `${title} | Learn With Palla`, description: `${title} on Learn With Palla.`, path, noindex: true });
const when = (seconds) => new Date(seconds * 1000).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

function Hero({ title, children }) {
  return (
    <section className="page-hero">
      <div className="container">
        <span className="kicker kicker-light">Your account</span>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}

export function SignIn() {
  useSeo(seo("Sign in", "/sign-in"));
  const account = useAccount();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token");
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ phase: "form", message: "", devLink: "" });

  useEffect(() => {
    if (!token) return;
    setState({ phase: "checking", message: "", devLink: "" });
    verifyLink(token).then(() => navigate("/me", { replace: true })).catch((error) => setState({ phase: "form", message: error.message, devLink: "" }));
  }, [token, navigate]);

  if (account.status === "user" && !token) return <Navigate to="/me" replace />;
  const submit = async (event) => {
    event.preventDefault();
    setState({ phase: "sending", message: "", devLink: "" });
    try {
      const out = await requestLink(email);
      setState({ phase: "sent", message: "", devLink: out.devLink || "" });
    } catch (error) {
      setState({ phase: "form", message: error.message, devLink: "" });
    }
  };

  return (
    <main>
      <Hero title="Sign in to keep your progress">
        <p>No password. We email you a link that works once. Your progress then follows you to any device.</p>
      </Hero>
      <section className="band">
        <div className="container narrow">
          {!account.available ? <p className="notice">Accounts are not available on this copy of the site. Your progress is still saved in this browser.</p> : null}
          {state.phase === "checking" ? <p>Signing you in…</p> : state.phase === "sent" ? (
            <div className="card-box">
              <h2>Check your email</h2>
              <p>We sent a sign-in link to <b>{email}</b>. It works once and expires in 15 minutes.</p>
              {state.devLink ? <p><a href={state.devLink}>Local development link</a></p> : null}
            </div>
          ) : (
            <form className="card-box form" onSubmit={submit}>
              <label>Email address
                <input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
              </label>
              {state.message ? <p className="form-error" role="alert">{state.message}</p> : null}
              <button className="btn btn-primary" type="submit" disabled={state.phase === "sending" || !account.available}>{state.phase === "sending" ? "Sending…" : "Email me a sign-in link"}</button>
              <small>We store your email and your progress, nothing else. See <Link to="/privacy">privacy</Link>.</small>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

function StepRow({ course, index }) {
  const progress = useProgress(course.slug);
  const live = course.status === "live";
  return (
    <li className="step-row">
      <span className="step-no">{index + 1}</span>
      <div>
        <Link to={live && progress.started ? progress.resumePath : course.path}>{course.title}</Link>
        {live ? <ProgressBar percent={progress.percent} label={`${progress.done} of ${progress.total} lessons`} /> : <small>Coming soon</small>}
      </div>
      <span className="step-state">{live ? `${progress.percent}%` : "Soon"}</span>
    </li>
  );
}

function Certificates({ account }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const have = new Map(account.certificates.map((c) => [c.course, c.id]));
  return (
    <div className="card-box">
      <h2>Certificates</h2>
      <ul className="cert-list">
        {LIVE_COURSES.map((course) => <CertRow key={course.slug} course={course} id={have.get(course.slug)} busy={busy === course.slug} onIssue={async () => { setError(""); setBusy(course.slug); try { await issueCertificate(course.slug); } catch (e) { setError(e.message); } setBusy(""); }} />)}
      </ul>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </div>
  );
}
function CertRow({ course, id, onIssue, busy }) {
  const progress = useProgress(course.slug);
  const done = progress.total > 0 && progress.done >= progress.total;
  return (
    <li>
      <span>{course.title} <small>{progress.done} of {progress.total}</small></span>
      {id ? <Link className="btn btn-outline" to={`/certificate?id=${id}`}>View certificate</Link> : <button className="btn btn-outline" type="button" disabled={!done || busy} onClick={onIssue}>{done ? "Get certificate" : "Finish the course first"}</button>}
    </li>
  );
}

export function MyLearning() {
  useSeo(seo("My learning", "/me"));
  const account = useAccount();
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  useEffect(() => { setName(account.user?.name || ""); }, [account.user?.name]);
  if (account.status === "loading") return <main className="band" aria-busy="true"><div className="container" /></main>;
  if (!account.user) return <Navigate to="/sign-in" replace />;
  const roles = PATHS.filter((path) => path.role);
  const mine = PATHS.filter((path) => account.enrolments.includes(path.id));

  return (
    <main>
      <Hero title={account.user.name ? `Welcome back, ${account.user.name.split(" ")[0]}` : "My learning"}>
        <p>{account.streak.current ? `${account.streak.current}-day streak. ` : ""}Longest streak {account.streak.longest} {account.streak.longest === 1 ? "day" : "days"} · {account.streak.total} {account.streak.total === 1 ? "day" : "days"} learning.</p>
      </Hero>
      <section className="band">
        <div className="container me-grid">
          <div className="me-main">
            <div className="card-box">
              <h2>My roles</h2>
              {mine.length ? mine.map((path) => (
                <div className="me-path" key={path.id}>
                  <div className="me-path-head"><h3>{path.role || path.title}</h3><button className="link-button" type="button" onClick={() => enrol(path.id, false)}>Leave</button></div>
                  <ol className="step-list">{path.steps.map((step, index) => <StepRow course={step.choose?.[0] || step} index={index} key={index} />)}</ol>
                </div>
              )) : <p>Pick the role you are working towards. We keep your route and show how far along you are.</p>}
              <div className="me-roles">
                {roles.filter((path) => !account.enrolments.includes(path.id)).map((path) => <button className="chip" type="button" key={path.id} onClick={() => enrol(path.id, true)}>+ {path.role}</button>)}
              </div>
            </div>
            <Certificates account={account} />
          </div>
          <aside className="me-side">
            <div className="card-box">
              <h2>Profile</h2>
              <form className="form" onSubmit={async (event) => { event.preventDefault(); await saveName(name); setSaved("Saved"); }}>
                <label>Name on certificates<input value={name} maxLength={80} onChange={(event) => { setName(event.target.value); setSaved(""); }} /></label>
                <button className="btn btn-outline" type="submit">Save name</button>
                {saved ? <small role="status">{saved}</small> : null}
              </form>
              <p><small>Signed in as {account.user.email}</small></p>
              {account.user.admin ? <p><Link to="/admin">Open the admin dashboard</Link></p> : null}
              <button className="btn btn-outline" type="button" onClick={signOut}>Sign out</button>
              <button className="link-button danger" type="button" onClick={async () => { if (window.confirm("Delete your account, progress and certificates? This cannot be undone.")) await deleteAccount(); }}>Delete my account</button>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

export function Admin() {
  useSeo(seo("Admin", "/admin"));
  const account = useAccount();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { if (account.user?.admin) api("/api/admin/stats").then(setStats).catch((e) => setError(e.message)); }, [account.user?.admin]);
  if (account.status === "loading") return <main className="band" aria-busy="true"><div className="container" /></main>;
  if (!account.user?.admin) return <Navigate to={account.user ? "/me" : "/sign-in"} replace />;
  const title = (slug) => getCourseMeta(slug)?.title || slug;
  const pathTitle = (id) => PATHS.find((p) => p.id === id)?.role || PATHS.find((p) => p.id === id)?.title || id;
  return (
    <main>
      <Hero title="Admin dashboard"><p>Sign-ups, activity and where learners stop.</p></Hero>
      <section className="band">
        <div className="container">
          {error ? <p className="form-error">{error}</p> : null}
          {stats ? (
            <>
              <div className="stat-row">
                {[["Learners", stats.totals.users], ["Active in 7 days", stats.active.d7], ["Active in 30 days", stats.active.d30], ["Learning in 7 days", stats.active.learners7], ["Lessons finished", stats.totals.completions], ["Role enrolments", stats.totals.enrolments], ["Certificates", stats.totals.certificates]].map(([label, value]) => <div className="stat" key={label}><b>{value}</b><span>{label}</span></div>)}
              </div>
              <div className="admin-grid">
                <div className="card-box"><h2>Sign-ups, last 30 days</h2><table className="table"><tbody>{stats.signups.length ? stats.signups.map((r) => <tr key={r.day}><td>{r.day}</td><td>{r.n}</td></tr>) : <tr><td>None yet</td></tr>}</tbody></table></div>
                <div className="card-box"><h2>Role enrolments</h2><table className="table"><tbody>{stats.byPath.length ? stats.byPath.map((r) => <tr key={r.path_id}><td>{pathTitle(r.path_id)}</td><td>{r.learners}</td></tr>) : <tr><td>None yet</td></tr>}</tbody></table></div>
                <div className="card-box"><h2>Courses</h2><table className="table"><thead><tr><th>Course</th><th>Learners</th><th>Lessons finished</th></tr></thead><tbody>{stats.byCourse.map((r) => <tr key={r.course}><td>{title(r.course)}</td><td>{r.learners}</td><td>{r.completions}</td></tr>)}</tbody></table></div>
                <div className="card-box"><h2>Where learners stop</h2>{Object.entries(stats.funnel).map(([slug, counts]) => { const max = Math.max(1, ...counts); return <div key={slug}><h3>{title(slug)}</h3><div className="funnel" aria-label={`Finished per lesson, ${title(slug)}`}>{counts.map((n, i) => <span key={i} style={{ height: `${Math.max(2, (n / max) * 100)}%` }} title={`Lesson ${i + 1}: ${n}`} />)}</div></div>; })}</div>
              </div>
            </>
          ) : !error ? <p>Loading…</p> : null}
        </div>
      </section>
    </main>
  );
}

export function Certificate() {
  useSeo(seo("Certificate", "/certificate"));
  const [params] = useSearchParams();
  const id = params.get("id") || "";
  const [cert, setCert] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => { api(`/api/certificates/${encodeURIComponent(id)}`).then(setCert).catch(() => setMissing(true)); }, [id]);
  return (
    <main className="band">
      <div className="container narrow">
        {missing ? <><h1>Certificate not found</h1><p>We could not find that certificate.</p></> : cert ? (
          <>
            <div className="certificate">
              <span className="kicker">Learn With Palla</span>
              <p>This certifies that</p>
              <h1>{cert.name}</h1>
              <p>has completed every lesson of</p>
              <h2>{getCourseMeta(cert.course)?.title || cert.course}</h2>
              <p>{when(cert.issuedAt)}</p>
              <small>Verify at {typeof window !== "undefined" ? window.location.origin : ""}/certificate?id={id}</small>
            </div>
            <button className="btn btn-primary no-print" type="button" onClick={() => window.print()}>Print or save as PDF</button>
          </>
        ) : <h1>Certificate</h1>}
      </div>
    </main>
  );
}
