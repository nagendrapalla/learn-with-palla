import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { signOut, useAuth } from "../lib/auth.js";
import { toggleTheme, useTheme } from "../lib/theme.js";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
  { to: "/roles", label: "Roles" },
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
  const { user } = useAuth();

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
          {user ? (
            <div className="user-chip header-cta">
              {user.picture ? <img src={user.picture} alt="" width="32" height="32" referrerPolicy="no-referrer" /> : <span className="user-initial" aria-hidden="true">{user.name.slice(0, 1)}</span>}
              <span>{user.name.split(" ")[0]}</span>
              <button type="button" onClick={signOut}>Log out</button>
            </div>
          ) : (
            <Link className="btn btn-primary header-cta" to="/login">Log in</Link>
          )}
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
          <Link to="/courses">Courses</Link>
          <Link to="/roles">Roles</Link>
          <Link to="/about">About</Link>
          <Link to="/about#contact">Contact</Link>
          <Link to="/privacy">Privacy</Link>
        </nav>
        <p>Made by Nagendra Palla</p>
      </div>
    </footer>
  );
}
