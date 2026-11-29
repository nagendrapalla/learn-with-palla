import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { CookieSettingsLink } from "./Consent.jsx";
import { Icon } from "./Icons.jsx";
import { LIVE_COURSES, newsletterUrl, upcomingCourses } from "../lib/curriculum.js";
import { TOPICS } from "../lib/topics.js";
import { useProgress } from "../lib/progress.js";
import { toggleTheme, useTheme } from "../lib/theme.js";
import { useAccount } from "../lib/account.js";

// The footer names only the first few upcoming courses. The Courses page lists them all.
const FOOTER_SOON = 5;

const navigation = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
  { to: "/about", label: "About me" },
];

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Learn With Palla home">
      <img
        src="/brand/learn-with-palla-wordmark-480.png"
        alt="Learn With Palla"
        width="480"
        height="168"
      />
    </Link>
  );
}

export function ThemeToggle() {
  const theme = useTheme();
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={label} title={label}>
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </button>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const progress = useProgress();
  const account = useAccount();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event) => event.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <ThemeToggle />
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <div className={`site-menu${menuOpen ? " open" : ""}`} id="site-menu">
          <nav className="main-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          {account.available ? <Link className="nav-link account-link" to={account.user ? "/me" : "/sign-in"}>{account.user ? "My learning" : "Sign in"}</Link> : null}
          <Link className="btn btn-primary header-cta" to={progress.started ? progress.resumePath : "/courses"}>
            {progress.started ? "Continue learning" : "Start learning"}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <Brand />
          <p>
            Free courses in programming, software architecture and AI engineering. Short lessons,
            hands-on practice and no account needed, from your first program to production systems.
          </p>
        </div>
        <nav aria-label="Explore">
          <h2>Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/courses">All courses</Link>
          {TOPICS.map((topic) => (
            <Link to={`/courses?topic=${topic.key}`} key={topic.key}>{topic.label}</Link>
          ))}
          <Link to="/about">About me</Link>
          <Link to="/about#contact">Chat on WhatsApp</Link>
          <Link to="/about#support">Support this site</Link>
          <Link to="/privacy">Privacy</Link>
          <CookieSettingsLink className="link-button footer-cookie" />
        </nav>
        <nav aria-label="Courses">
          <h2>Courses</h2>
          {LIVE_COURSES.map((course) => (
            <Link to={course.path} key={course.slug}>{course.title}</Link>
          ))}
          {upcomingCourses.slice(0, FOOTER_SOON).map((course) =>
            course.href ? (
              <Link className="footer-soon" to={course.href} key={course.slug}>
                {course.title} <em>Soon</em>
              </Link>
            ) : (
              <span className="footer-soon" key={course.slug}>
                {course.title} <em>Soon</em>
              </span>
            ),
          )}
          {upcomingCourses.length > FOOTER_SOON ? <Link className="footer-soon" to="/courses">{upcomingCourses.length - FOOTER_SOON} more coming soon</Link> : null}
          <Link to="/search">Search lessons</Link>
        </nav>
        <div>
          <h2>Stay in the loop</h2>
          <p className="footer-note">
            A weekly newsletter on software architecture.
          </p>
          <a className="footer-link-strong" href={newsletterUrl} target="_blank" rel="noopener noreferrer">
            Architect's Notebook <Icon name="external" />
          </a>
        </div>
      </div>
      <div className="container footer-base">
        <p>Made by Nagendra Palla for people who like to build</p>
        <p>Free to learn, with no account needed.</p>
      </div>
    </footer>
  );
}
