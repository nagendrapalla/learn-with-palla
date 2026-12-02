import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AccountControl } from "./Account.jsx";
import { Icon } from "./Icons.jsx";
import { CookieSettingsLink } from "./Consent.jsx";
import { toggleTheme, useTheme } from "../lib/theme.js";
import { COURSES_PATH } from "../lib/roles.js";

// Fixed on every page so the header does not change width or labels when the route changes.
const navigation = [
  { to: "/", label: "Home", end: true },
  { to: COURSES_PATH, label: "Courses" },
  { to: "/about", label: "About" },
];

export function Brand({ onLight = false }) {
  const theme = useTheme();
  const lightMark = onLight && theme !== "dark";
  return (
    <Link
      className={`brand${lightMark ? " brand--on-light" : ""}`}
      to="/"
      aria-label="Learn With Palla home"
    >
      <img
        src={lightMark ? "/brand/learn-with-palla-lockup-on-light.png" : "/brand/learn-with-palla-lockup-on-dark.png"}
        alt="Learn With Palla"
        width="1024"
        height="360"
      />
    </Link>
  );
}

export function ThemeToggle({ className = "" }) {
  const theme = useTheme();
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  return (
    <button
      className={`theme-toggle ${className}`.trim()}
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      <Icon name={theme === "dark" ? "sun" : "moon"} />
    </button>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const lightChrome = location.pathname === "/";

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
    <header className={`site-header${lightChrome ? " site-header--portal" : ""}`}>
      <div className="container header-inner">
        <Brand onLight={lightChrome} />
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
                end={Boolean(item.end)}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <AccountControl className="header-account" />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-ask">
        <div className="footer-pitch">
          <Brand />
          <p>
            <b>Free for life.</b> Every course stays free, with no fees, ever.
            If it helped you, please consider supporting the site.
          </p>
        </div>
        <Link className="btn btn-primary" to="/about#support">Support the site</Link>
      </div>
      <div className="container footer-base">
        <nav aria-label="Footer">
          <Link to={COURSES_PATH}>Courses</Link>
          <Link to="/about">About</Link>
          <Link to="/about#contact">Contact</Link>
          <Link to="/privacy">Privacy</Link>
          <CookieSettingsLink className="link-button footer-cookie" />
        </nav>
      </div>
    </footer>
  );
}
