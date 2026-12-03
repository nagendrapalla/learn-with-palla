import { Link, useLocation } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { isPublicPath, useAuth } from "../lib/auth.js";

/**
 * Landing (`/`) stays open. Every other route requires Google sign-in when auth is enabled.
 */
export function RequireAuth({ children }) {
  const { pathname, search, hash } = useLocation();
  const { enabled, ready, user, signIn } = useAuth();
  const returnTo = `${pathname}${search}${hash}`;

  if (isPublicPath(pathname)) return children;
  if (!enabled) return children;

  if (!ready) {
    return (
      <main className="auth-gate" aria-busy="true">
        <div className="auth-gate-card">
          <p className="auth-gate-kicker">Learn With Palla</p>
          <h1>Checking your sign-in…</h1>
          <p>One moment while we confirm your Google session.</p>
        </div>
      </main>
    );
  }

  if (user) return children;

  return (
    <main className="auth-gate">
      <div className="auth-gate-card">
        <p className="auth-gate-kicker">Sign in required</p>
        <h1>Continue with your Google account</h1>
        <p>
          Courses, lessons, and the rest of the site are for signed-in learners. Use Gmail (or any Google
          account) — it is free, and your progress can sync across devices.
        </p>
        <div className="auth-gate-actions">
          <button className="btn btn-primary" type="button" onClick={() => signIn(returnTo)}>
            Sign in with Google <Icon name="external" />
          </button>
          <Link className="btn btn-outline" to="/">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
