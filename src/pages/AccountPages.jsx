import { Link } from "react-router-dom";
import { CookieSettingsLink } from "../components/Consent.jsx";
import { ThemeToggle } from "../components/Chrome.jsx";
import { useAuth } from "../lib/auth.js";
import { COURSES_PATH } from "../lib/roles.js";
import { profileSeo, settingsSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";
import { useTheme } from "../lib/theme.js";

function AccountGate({ children, title, blurb }) {
  const { enabled, ready, user, signIn } = useAuth();

  if (!enabled) {
    return (
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="kicker kicker-light">Account</span>
            <h1>{title}</h1>
            <p>Sign in is not turned on for this site yet.</p>
          </div>
        </section>
      </main>
    );
  }

  if (!ready) {
    return (
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="kicker kicker-light">Account</span>
            <h1>{title}</h1>
            <p>Loading your account…</p>
          </div>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main>
        <section className="page-hero">
          <div className="container">
            <span className="kicker kicker-light">Account</span>
            <h1>{title}</h1>
            <p>{blurb}</p>
            <div className="hero-actions">
              <button className="btn btn-primary" type="button" onClick={signIn}>
                Sign in with Google
              </button>
              <Link className="btn btn-outline-light" to={COURSES_PATH}>
                Browse courses
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return children(user);
}

export function ProfilePage() {
  useSeo(profileSeo());
  const { signOut } = useAuth();

  return (
    <AccountGate title="Profile" blurb="Sign in to see your profile and synced progress.">
      {(user) => (
        <main>
          <section className="page-hero">
            <div className="container">
              <span className="kicker kicker-light">Account</span>
              <h1>Profile</h1>
              <p>Your Google account details used for sign-in and progress sync.</p>
            </div>
          </section>
          <section className="band">
            <div className="container account-panel">
              <div className="account-card">
                {user.picture ? (
                  <img
                    className="account-card-avatar"
                    src={user.picture}
                    alt=""
                    width="72"
                    height="72"
                    referrerPolicy="no-referrer"
                  />
                ) : null}
                <div className="account-card-copy">
                  <h2>{user.name || "Signed in"}</h2>
                  <p>{user.email}</p>
                </div>
              </div>
              <div className="account-actions">
                <Link className="btn btn-outline" to="/settings">
                  Settings
                </Link>
                <button className="btn btn-outline" type="button" onClick={() => signOut()}>
                  Log out
                </button>
              </div>
            </div>
          </section>
        </main>
      )}
    </AccountGate>
  );
}

export function SettingsPage() {
  useSeo(settingsSeo());
  const theme = useTheme();
  const { enabled, ready, user, signIn, signOut } = useAuth();

  return (
    <main>
      <section className="page-hero">
        <div className="container">
          <span className="kicker kicker-light">Account</span>
          <h1>Settings</h1>
          <p>Appearance and privacy choices for this browser.</p>
        </div>
      </section>
      <section className="band">
        <div className="container account-panel">
          <div className="settings-row">
            <div>
              <h2>Theme</h2>
              <p>Switch between light and dark. Your choice stays in this browser.</p>
            </div>
            <div className="settings-control">
              <span className="settings-theme-label">{theme === "dark" ? "Dark" : "Light"}</span>
              <ThemeToggle className="theme-toggle--panel" />
            </div>
          </div>
          <div className="settings-row">
            <div>
              <h2>Cookies</h2>
              <p>Change whether analytics cookies are allowed on this device.</p>
            </div>
            <CookieSettingsLink className="btn btn-outline" />
          </div>
          {enabled && ready && user ? (
            <div className="settings-row">
              <div>
                <h2>Account</h2>
                <p>Sign out of Google on this device. Local progress stays until you clear site data.</p>
              </div>
              <button className="btn btn-outline" type="button" onClick={() => signOut()}>
                Log out
              </button>
            </div>
          ) : null}
          {enabled && ready && !user ? (
            <div className="settings-row">
              <div>
                <h2>Account</h2>
                <p>Sign in to sync lesson progress across devices.</p>
              </div>
              <button className="btn btn-outline" type="button" onClick={signIn}>
                Sign in with Google
              </button>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
