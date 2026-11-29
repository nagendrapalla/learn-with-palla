// Sign in with Google (Google Identity Services), in the browser only.
//
// The site is static and has no server, so this is a gate on the interface, not protection for the content:
// the lesson files are still public files. Lessons need a signed-in learner; the curriculum does not.
//
// The gate is switched on by setting the build variable VITE_GOOGLE_CLIENT_ID (a Web application client ID from
// Google Cloud, with this site's address as an authorised JavaScript origin). Without it nothing is locked, so
// the site keeps working until the client ID exists. See docs/CLOUDFLARE_DEPLOYMENT.md.
//
// What is kept: the name, email address and photo Google returns, in this browser's localStorage ("lwp-user"),
// for 30 days. Nothing is sent to a server of ours.

import { useSyncExternalStore } from "react";

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
const KEY = "lwp-user";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
export const authConfigured = Boolean(CLIENT_ID);

const decode = (token) => {
  const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(part), (ch) => ch.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
};

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    return saved && saved.until > Date.now() ? saved : null;
  } catch {
    return null;
  }
};
let user = typeof window === "undefined" ? null : read();
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function save(next) {
  user = next;
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; the sign-in then lasts for this visit only.
  }
  notify();
}

export function signOut() {
  save(null);
  try {
    window.google?.accounts?.id?.disableAutoSelect();
  } catch {
    // Nothing to undo if Google's script never loaded.
  }
}

let loading = null;
const loadGoogle = () => {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => { loading = null; reject(new Error("Google sign-in could not be loaded. Check your connection and try again.")); };
      document.head.appendChild(script);
    });
  }
  return loading;
};

// Draws Google's own button into `element`. `onError` gets a message to show.
export async function renderGoogleButton(element, onError) {
  if (!authConfigured) return;
  try {
    await loadGoogle();
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: ({ credential }) => {
        try {
          const profile = decode(credential);
          if (!profile.email || profile.email_verified === false) throw new Error("not verified");
          save({ name: profile.name || profile.email, email: profile.email, picture: profile.picture || "", until: Date.now() + SESSION_MS });
        } catch {
          onError?.("That Google account could not be verified. Please try again.");
        }
      },
    });
    element.replaceChildren();
    window.google.accounts.id.renderButton(element, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: 280 });
  } catch (error) {
    onError?.(error.message);
  }
}

export function useAuth() {
  const current = useSyncExternalStore(subscribe, () => user, () => null);
  return { user: current, configured: authConfigured, required: authConfigured };
}

// Only paths inside this site may be used as a place to return to after signing in.
export const safeNext = (value) => (typeof value === "string" && /^\/(?!\/)/.test(value) ? value : "/courses");
