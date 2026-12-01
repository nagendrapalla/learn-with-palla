import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { useAuth } from "../lib/auth.js";

export function AccountControl({ className = "" }) {
  const { enabled, ready, user, signIn, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuId = useId();
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!enabled) return null;
  if (!ready) {
    return <span className={`account-control is-loading ${className}`.trim()} aria-hidden="true" />;
  }
  if (!user) {
    const signInLabel = className.includes("sidebar-account") ? "Sign in" : "Sign in with Google";
    return (
      <button className={`btn btn-ghost account-control ${className}`.trim()} type="button" onClick={signIn}>
        {signInLabel}
      </button>
    );
  }

  const label = user.name || user.email || "Account";

  return (
    <div className={`account-control is-signed-in ${className}`.trim()} ref={rootRef}>
      <button
        className="account-menu-trigger"
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        title={label}
        onClick={() => setOpen((value) => !value)}
      >
        {user.picture ? (
          <img className="account-avatar" src={user.picture} alt="" width="32" height="32" referrerPolicy="no-referrer" />
        ) : (
          <span className="account-avatar is-fallback" aria-hidden="true">
            <Icon name="user" />
          </span>
        )}
      </button>
      {open ? (
        <div className="account-menu" id={menuId} role="menu" aria-label="Account">
          <Link className="account-menu-item" role="menuitem" to="/profile" onClick={() => setOpen(false)}>
            Profile
          </Link>
          <Link className="account-menu-item" role="menuitem" to="/settings" onClick={() => setOpen(false)}>
            Settings
          </Link>
          <button
            className="account-menu-item"
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
          >
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}
