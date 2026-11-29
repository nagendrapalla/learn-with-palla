import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { renderGoogleButton, safeNext, useAuth } from "../lib/auth.js";
import { loginSeo } from "../lib/seo.js";
import { useSeo } from "../lib/useSeo.js";

export default function Login() {
  useSeo(loginSeo());
  const { user, configured } = useAuth();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const navigate = useNavigate();
  const slot = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (slot.current && !user) renderGoogleButton(slot.current, setError);
  }, [user]);
  useEffect(() => {
    if (user) navigate(next, { replace: true });
  }, [user, next, navigate]);

  if (user) return <Navigate to={next} replace />;

  return (
    <main className="login">
      <div className="container login-inner">
        <h1>Log in to start practising</h1>
        <p className="login-lede">
          You can read every course curriculum without an account. To open a lesson and practise, sign in with your Google account.
        </p>
        {configured ? (
          <>
            <div className="login-button" ref={slot} />
            {error ? <p className="form-error" role="alert">{error}</p> : null}
            <p className="login-note">We keep your name, email and photo in this browser only. Nothing is sent to our servers.</p>
          </>
        ) : (
          <p className="login-note">
            Google sign-in is not switched on for this site yet, so lessons are open to everyone for now.
          </p>
        )}
      </div>
    </main>
  );
}
