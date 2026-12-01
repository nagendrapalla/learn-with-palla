import { useAuth } from "../lib/auth.js";

export function AccountControl({ className = "" }) {
  const { enabled, ready, user, signIn, signOut } = useAuth();
  if (!enabled) return null;
  if (!ready) {
    return <span className={`account-control is-loading ${className}`.trim()} aria-hidden="true" />;
  }
  if (!user) {
    return (
      <button className={`btn btn-ghost account-control ${className}`.trim()} type="button" onClick={signIn}>
        Sign in with Google
      </button>
    );
  }
  return (
    <div className={`account-control is-signed-in ${className}`.trim()}>
      {user.picture ? (
        <img className="account-avatar" src={user.picture} alt="" width="28" height="28" referrerPolicy="no-referrer" />
      ) : null}
      <span className="account-email" title={user.email}>
        {user.name || user.email}
      </span>
      <button className="btn btn-ghost account-signout" type="button" onClick={() => signOut()}>
        Sign out
      </button>
    </div>
  );
}
